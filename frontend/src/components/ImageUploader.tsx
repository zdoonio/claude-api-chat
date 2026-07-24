import { useRef, useState } from "react";
import { convertToWebP, formatFileSize } from "../hooks/useImageToWebP";
import type { ConvertedImage } from "../hooks/useImageToWebP";

interface ImageUploaderProps {
  onImageReady: (image: ConvertedImage) => void;
  onRemove: () => void;
}

export function ImageUploader({ onImageReady, onRemove }: ImageUploaderProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [originalSize, setOriginalSize] = useState(0);
  const [webpSize, setWebpSize] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    const allowedTypes = [
      "image/png",
      "image/jpeg",
      "image/gif",
      "image/bmp",
      "image/tiff",
    ];
    if (!allowedTypes.includes(file.type)) {
      setError("Unsupported format. Use PNG, JPEG, GIF, BMP, or TIFF.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("File too large. Maximum size is 10 MB.");
      return;
    }

    setError(null);
    setLoading(true);
    setOriginalSize(file.size);

    try {
      const converted = await convertToWebP(file);
      setWebpSize(converted.blob.size);
      setPreview(converted.dataUrl);
      onImageReady(converted);
    } catch {
      setError("Failed to convert image.");
    } finally {
      setLoading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  return (
    <div className="relative">
      {!preview ? (
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onClick={() => inputRef.current?.click()}
          className="flex flex-col items-center gap-1 px-3 py-2 border border-dashed border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer transition-colors text-xs text-gray-500 dark:text-gray-400"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
          <span>Attach image</span>
          <span className="text-[10px] text-gray-400 dark:text-gray-500">
            PNG, JPEG, GIF, BMP, TIFF
          </span>
        </div>
      ) : (
        <div className="relative rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700">
          <img
            src={preview}
            alt="Preview"
            className="max-h-32 max-w-full object-contain bg-white dark:bg-gray-900"
          />
          <button
            onClick={onRemove}
            className="absolute top-1 right-1 p-1 bg-red-500 hover:bg-red-600 text-white rounded-full shadow"
            aria-label="Remove image"
          >
            <svg
              className="w-3 h-3"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
          <div className="px-2 py-1 bg-gray-100 dark:bg-gray-800 text-[10px] text-gray-500 dark:text-gray-400 flex items-center gap-2">
            <span>
              {formatFileSize(originalSize)} → {formatFileSize(webpSize)}
            </span>
            <span className="text-green-500 dark:text-green-400">
              ↓{" "}
              {originalSize > 0
                ? (1 - webpSize / originalSize * 100).toFixed(0)
                : 0}
              %
            </span>
          </div>
        </div>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
          e.target.value = "";
        }}
      />
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/80 dark:bg-gray-900/80 rounded-lg">
          <span className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
        </div>
      )}
      {error && <div className="mt-1 text-xs text-red-500">{error}</div>}
    </div>
  );
}
