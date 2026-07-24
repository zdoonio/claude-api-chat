import os
import json
import asyncio
from contextlib import asynccontextmanager

import anthropic
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sse_starlette.sse import ServerSentEventStreamResponse


# --- Models ---

class ChatRequest(BaseModel):
    messages: list[dict[str, str]]
    model: str = "claude-sonnet-4-20250514"
    system: str | None = None
    max_tokens: int = 4096
    temperature: float = 0.7
    stream: bool = True


class ChatResponse(BaseModel):
    content: str
    model: str
    stop_reason: str | None = None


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


@app.post("/api/chat/stream")
async def chat_stream(req: ChatRequest):
    """Stream a chat response from Claude via SSE."""
    client = get_client()

    # Build messages in the format Claude expects
    # Convert our simple {role, content} format to Claude's format
    formatted_messages = []
    for msg in req.messages:
        role = msg.get("role", "user")
        content = msg.get("content", "")
        formatted_messages.append({"role": role, "content": content})

    try:
        async with client.messages.stream(
            model=req.model,
            max_tokens=req.max_tokens,
            temperature=req.temperature,
            system=req.system,
            messages=formatted_messages,
        ) as stream:
            async for event in stream:
                if event.type == "content_block_delta":
                    text = event.delta.text
                    if text:
                        yield ServerSentEventStreamResponse(
                            data=json.dumps({"type": "delta", "text": text}),
                            event="message",
                        )
                    continue
                elif event.type == "message_stop":
                    yield ServerSentEventStreamResponse(
                        data=json.dumps({"type": "stop", "stop_reason": stream.stop_reason}),
                        event="message",
                    )
                    break
                elif event.type == "text":
                    yield ServerSentEventStreamResponse(
                        data=json.dumps({"type": "text", "text": event.text}),
                        event="message",
                    )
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
        message = await client.messages.create(
            model=req.model,
            max_tokens=req.max_tokens,
            temperature=req.temperature,
            system=req.system,
            messages=formatted_messages,
            stream=False,
        )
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
