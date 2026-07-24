import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface ChatMessageProps {
  role: "user" | "assistant";
  content: string;
  image?: {
    dataUrl: string;
    mimeType: string;
    width: number;
    height: number;
  };
}

export function ChatMessage({ role, content, image }: ChatMessageProps) {
  const isUser = role === "user";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"} mb-4`}>
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-3 ${
          isUser
            ? "bg-blue-600 text-white"
            : "bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100"
        }`}
      >
        {image && (
          <img
            key={image.dataUrl}
            src={image.dataUrl}
            alt="Attached image"
            className="max-h-64 max-w-full rounded-lg mb-2 object-contain bg-white dark:bg-gray-900"
          />
        )}
        <div className="text-sm prose prose-sm max-w-none prose-p:my-1 prose-pre:bg-gray-950 prose-pre:text-gray-50 prose-code:bg-gray-200 dark:prose-code:bg-gray-700 prose-code:px-1 prose-code:py-0.5 prose-code:rounded prose-code:text-xs">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
        </div>
      </div>
    </div>
  );
}
