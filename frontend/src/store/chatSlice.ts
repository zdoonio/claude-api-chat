import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  image?: {
    dataUrl: string;
    mimeType: string;
    width: number;
    height: number;
  };
  timestamp: number;
}

interface ChatState {
  messages: Message[];
  isLoading: boolean;
  error: string | null;
  model: string;
  systemPrompt: string;
  temperature: number;
  pendingImage: Message["image"] | null;
}

const MODELS = [
  { id: "claude-sonnet-4-20250514", label: "Claude Sonnet 4 (2025-05-14)" },
  { id: "claude-3-5-sonnet-latest", label: "Claude 3.5 Sonnet" },
  { id: "claude-3-5-haiku-latest", label: "Claude 3.5 Haiku" },
  { id: "claude-3-5-haiku-20241022", label: "Claude 3.5 Haiku (2024-10-22)" },
];

const initialState: ChatState = {
  messages: [],
  isLoading: false,
  error: null,
  model: MODELS[0].id,
  systemPrompt: "",
  temperature: 0.7,
  pendingImage: null,
};

function buildApiMessage(msg: Message): Record<string, unknown> {
  if (msg.image) {
    const commaIndex = msg.image.dataUrl.indexOf(",");
    if (commaIndex === -1) {
      throw new Error("Invalid image data URL format");
    }
    const base64Data = msg.image.dataUrl.slice(commaIndex + 1);

    const content: unknown[] = [
      { type: "text", text: msg.content },
      {
        type: "image",
        source: {
          type: "base64",
          media_type: msg.image.mimeType,
          data: base64Data,
        },
      },
    ];
    return { role: msg.role, content };
  }
  return { role: msg.role, content: msg.content };
}

export const sendMessage = createAsyncThunk(
  "chat/sendMessage",
  async (content: string, { getState }) => {
    const state = getState() as { chat: ChatState };

    const userMsg: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content,
      timestamp: Date.now(),
    };

    if (state.chat.pendingImage) {
      userMsg.image = state.chat.pendingImage;
    }

    const apiMessages = state.chat.messages.map((m) => buildApiMessage(m));
    apiMessages.push(buildApiMessage(userMsg));

    const response = await fetch("/api/chat/stream", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: apiMessages,
        model: state.chat.model,
        system: state.chat.systemPrompt || undefined,
        max_tokens: 4096,
        temperature: state.chat.temperature,
        stream: true,
      }),
    });

    if (!response.ok) {
      throw new Error(await response.text());
    }

    const assistantMsg: Message = {
      id: crypto.randomUUID(),
      role: "assistant",
      content: "",
      timestamp: Date.now(),
    };

    const reader = response.body?.getReader();
    if (!reader) {
      return { userMsg, assistantMsg };
    }

    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() || "";

      for (const line of lines) {
        if (!line.trim()) continue;
        if (!line.startsWith("data: ")) continue;

        const data = line.slice(6);
        if (data === "[DONE]") continue;

        try {
          const parsed = JSON.parse(data);
          if (parsed.type === "delta" && parsed.text) {
            assistantMsg.content += parsed.text;
          }
        } catch {
          // Skip malformed JSON
        }
      }
    }

    return { userMsg, assistantMsg };
  }
);

const chatSlice = createSlice({
  name: "chat",
  initialState,
  reducers: {
    setModel: (state, action: PayloadAction<string>) => {
      state.model = action.payload;
    },
    setSystemPrompt: (state, action: PayloadAction<string>) => {
      state.systemPrompt = action.payload;
    },
    setTemperature: (state, action: PayloadAction<number>) => {
      state.temperature = action.payload;
    },
    clearMessages: (state) => {
      state.messages = [];
      state.error = null;
      state.pendingImage = null;
    },
    setImage: (state, action: PayloadAction<Message["image"] | null>) => {
      state.pendingImage = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(sendMessage.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(sendMessage.fulfilled, (state, action) => {
        state.isLoading = false;
        if (action.payload) {
          state.messages.push(action.payload.userMsg);
          state.messages.push(action.payload.assistantMsg);
        }
      })
      .addCase(sendMessage.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message ?? "Unknown error";
      });
  },
});

export const { setModel, setSystemPrompt, setTemperature, clearMessages, setImage } =
  chatSlice.actions;
export default chatSlice.reducer;
