import { useDispatch, useSelector } from "react-redux";
import { setModel, setSystemPrompt, setTemperature } from "../store/chatSlice";
import type { RootState } from "../store";

const MODELS = [
  { id: "claude-sonnet-4-20250514", label: "Claude Sonnet 4" },
  { id: "claude-3-5-sonnet-latest", label: "Claude 3.5 Sonnet" },
  { id: "claude-3-5-haiku-latest", label: "Claude 3.5 Haiku" },
    { id: "claude-3-5-haiku-20241022", label: "Claude 3.5 Haiku" },
    { id: "qwen/qwen3.6-35b-a3b", label: "Qwen 3.6" },
  { id: "google/gemma-4-26b-a4b-qat", label: "Gemma 4" },
  {id: "openai/gpt-oss-20b", label: "GPT OSS 20B"},
];

export function ModelSelector() {
  const dispatch = useDispatch();
  const { model, systemPrompt, temperature } = useSelector(
    (state: RootState) => state.chat
  );

  return (
    <div className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-4 py-3 flex flex-wrap items-center gap-4 text-sm">
      <div className="flex items-center gap-2">
        <label className="text-gray-500 dark:text-gray-400 font-medium">
          Model:
        </label>
        <select
          value={model}
          onChange={(e) => dispatch(setModel(e.target.value))}
          className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {MODELS.map((m) => (
            <option key={m.id} value={m.id}>
              {m.label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-center gap-2">
        <label className="text-gray-500 dark:text-gray-400 font-medium">
          Temp:
        </label>
        <input
          type="range"
          min="0"
          max="1"
          step="0.1"
          value={temperature}
          onChange={(e) => dispatch(setTemperature(parseFloat(e.target.value)))}
          className="w-24 accent-blue-600"
        />
        <span className="text-gray-600 dark:text-gray-300 w-8 text-right">
          {temperature.toFixed(1)}
        </span>
      </div>

      <div className="flex-1 min-w-[200px]">
        <div className="flex items-center gap-2">
          <label className="text-gray-500 dark:text-gray-400 font-medium whitespace-nowrap">
            System prompt:
          </label>
          <input
            type="text"
            value={systemPrompt}
            onChange={(e) => dispatch(setSystemPrompt(e.target.value))}
            placeholder="Optional system prompt..."
            className="flex-1 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>
    </div>
  );
}
