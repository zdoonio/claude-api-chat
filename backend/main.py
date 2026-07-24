import os
import json
import asyncio
from contextlib import asynccontextmanager
from typing import Any, List, Optional

import anthropic
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sse_starlette import EventSourceResponse


# --- Models ---

class ChatRequest(BaseModel):
    messages: List[dict[str, str]]
    model: str = "claude-4-5-haiku-latest"
    system: Optional[str] = None
    max_tokens: int = 4096
    temperature: float = 0.7
    stream: bool = True


class ChatResponse(BaseModel):
    content: str
    model: str
    stop_reason: Optional[str] = None


# --- Anthropic client ---

def get_client() -> anthropic.AsyncAnthropic:
    api_key = os.getenv("ANTHROPIC_API_KEY")
    if not api_key:
        raise RuntimeError("ANTHROPIC_API_KEY environment variable is not set")
    return anthropic.AsyncAnthropic(api_key=api_key)


# --- App ---

@asynccontextmanager
async def lifespan(app: FastAPI):
    yield


app = FastAPI(title="Claude API Proxy", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


async def event_generator(req: ChatRequest):
    """Generate SSE events from a Claude stream."""
    client = get_client()

    formatted_messages = []
    for msg in req.messages:
        role = msg.get("role", "user")
        content = msg.get("content", "")
        formatted_messages.append({"role": role, "content": content})

    stream_kwargs = dict(
        model=req.model,
        max_tokens=req.max_tokens,
        temperature=req.temperature,
        messages=formatted_messages,
    )
    if req.system is not None:
        stream_kwargs["system"] = req.system

    async with client.messages.stream(**stream_kwargs) as stream:
        async for event in stream:
            if event.type == "content_block_delta":
                text = event.delta.text
                if text:
                    yield {"type": "delta", "text": text}
            elif event.type == "message_stop":
                yield {"type": "stop", "stop_reason": stream.stop_reason}
                break
            elif event.type == "text":
                yield {"type": "text", "text": event.text}


@app.post("/api/chat/stream")
async def chat_stream(req: ChatRequest):
    """Stream a chat response from Claude via SSE."""
    try:
        return EventSourceResponse(event_generator(req))
    except anthropic.AuthenticationError:
        raise HTTPException(status_code=401, detail="Invalid API key")
    except anthropic.NotFoundError:
        raise HTTPException(status_code=404, detail="Model not found")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/chat", response_model=ChatResponse)
async def chat(req: ChatRequest):
    """Non-streaming chat endpoint."""
    client = get_client()

    formatted_messages = []
    for msg in req.messages:
        role = msg.get("role", "user")
        content = msg.get("content", "")
        formatted_messages.append({"role": role, "content": content})

    try:
        create_kwargs = dict(
            model=req.model,
            max_tokens=req.max_tokens,
            temperature=req.temperature,
            messages=formatted_messages,
            stream=False,
        )
        if req.system is not None:
            create_kwargs["system"] = req.system

        message = await client.messages.create(**create_kwargs)
        content = message.content[0].text if message.content else ""
        return ChatResponse(
            content=content,
            model=req.model,
            stop_reason=message.stop_reason,
        )
    except anthropic.AuthenticationError:
        raise HTTPException(status_code=401, detail="Invalid API key")
    except anthropic.NotFoundError:
        raise HTTPException(status_code=404, detail="Model not found")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/health")
async def health():
    return {"status": "ok"}
