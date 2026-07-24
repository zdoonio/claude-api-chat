import { useState } from "react";
import type { FormEvent } from "react";
import { ImageUploader } from "./ImageUploader";
import { useDispatch } from "react-redux";
import { setImage } from "../store/chatSlice";

interface ChatInputProps {
  onSend: (message: string) => void;
  isLoading: boolean;
}

export function ChatInput({ onSend, isLoading }: ChatInputProps) {
  const [input, setInput] = useState("");
  const dispatch = useDispatch();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;
    onSend(trimmed);
    setInput("");
    dispatch(setImage(null));
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-950">
      <div className="px-3 pt-2">
        <ImageUploader
          onImageReady={(img) => dispatch(setImage(img))}
          onRemove={() => dispatch(setImage(null))}
        />
      </div>
      <div className="flex gap-2 p-3">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSubmit(e);
            }
          }}
          placeholder="Type a message... (Enter to send, Shift+Enter for new line)"
          className="flex-1 resize-none rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-50 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          rows={2}
          disabled={isLoading}
        />
        <button
          type="submit"
          disabled={isLoading || !input.trim()}
          className="self-end px-5 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium rounded-xl transition-colors"
        >
          {isLoading ? (
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            </span>
          ) : (
            "Send"
          )}
        </button>
      </div>
    </form>
  );
}
