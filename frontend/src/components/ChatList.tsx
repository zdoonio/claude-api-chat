import { useRef, useEffect } from "react";
import { ChatMessage } from "./ChatMessage";
import { useSelector } from "react-redux";
import type { RootState } from "../store";

export function ChatList() {
  const messages = useSelector((state: RootState) => state.chat.messages);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center text-gray-400 dark:text-gray-500">
        <div className="text-center">
          <p className="text-lg font-medium">No messages yet</p>
          <p className="text-sm mt-1">Send a message to start the conversation</p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={scrollRef}
      className="flex-1 overflow-y-auto px-4 py-6"
    >
      {messages.map((msg) => (
        <ChatMessage key={msg.id} role={msg.role} content={msg.content} image={msg.image} />
      ))}
    </div>
  );
}
