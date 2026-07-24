import { useDispatch, useSelector } from "react-redux";
import { sendMessage, clearMessages } from "./store/chatSlice";
import type { RootState, AppDispatch } from "./store";
import { ModelSelector } from "./components/ModelSelector";
import { ChatList } from "./components/ChatList";
import { ChatInput } from "./components/ChatInput";
import { DarkModeToggle } from "./components/DarkModeToggle";
import { useDarkMode } from "./hooks/useDarkMode";

function App() {
  const dispatch = useDispatch<AppDispatch>();
  const { isLoading, error } = useSelector((state: RootState) => state.chat);
  const [dark, toggleDark] = useDarkMode();

  const handleSend = (message: string) => {
    dispatch(sendMessage(message));
  };

  return (
    <div className="h-screen flex flex-col bg-white dark:bg-gray-950 transition-colors">
      <header className="px-4 py-3 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
        <h1 className="text-lg font-bold text-gray-900 dark:text-gray-50">
          Claude Chat
        </h1>
        <DarkModeToggle dark={dark} onToggle={toggleDark} />
      </header>

      <ModelSelector />

      {error && (
        <div className="mx-4 mt-3 px-4 py-3 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-xl text-red-700 dark:text-red-300 text-sm">
          {error}
        </div>
      )}

      <ChatList />

      <ChatInput onSend={handleSend} isLoading={isLoading} />

      <div className="px-4 py-2 text-center text-xs text-gray-400 dark:text-gray-500 border-t border-gray-100 dark:border-gray-800">
        <button
          onClick={() => dispatch(clearMessages())}
          className="hover:text-gray-600 dark:hover:text-gray-300 transition-colors text-gray-400 dark:text-gray-500"
        >
          Clear conversation
        </button>
      </div>
    </div>
  );
}

export default App;
