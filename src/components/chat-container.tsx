'use client';

import { useState } from 'react';
import { useChat } from 'ai/react';
import { DEFAULT_MODEL } from '@/lib/constants';
import ChatMessages from './chat-messages';
import ChatInput from './chat-input';
import ModelSelector from './model-selector';

export default function ChatContainer() {
  const [model, setModel] = useState(DEFAULT_MODEL);

  const { messages, input, isLoading, error, handleInputChange, handleSubmit, setMessages } =
    useChat({
      api: '/api/chat',
      body: { model },
    });

  const handleNewChat = () => {
    setMessages([]);
  };

  return (
    <div className="flex h-full flex-col">
      {/* 헤더 */}
      <header className="flex items-center justify-between border-b border-gray-200 bg-white px-4 py-3 dark:border-gray-700 dark:bg-gray-900">
        <h1 className="text-base font-semibold text-gray-900 dark:text-gray-100">
          VibeChatbot
        </h1>
        <div className="flex items-center gap-3">
          <ModelSelector value={model} onChange={setModel} />
          <button
            onClick={handleNewChat}
            className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-50 dark:border-gray-600 dark:text-gray-400 dark:hover:bg-gray-800"
          >
            새 대화
          </button>
        </div>
      </header>

      {/* 에러 배너 */}
      {error && (
        <div className="flex items-center gap-2 bg-red-50 px-4 py-2 text-sm text-red-700 dark:bg-red-900/20 dark:text-red-400">
          <svg className="h-4 w-4 shrink-0" viewBox="0 0 20 20" fill="currentColor">
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM8.28 7.22a.75.75 0 0 0-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 1 0 1.06 1.06L10 11.06l1.72 1.72a.75.75 0 1 0 1.06-1.06L11.06 10l1.72-1.72a.75.75 0 0 0-1.06-1.06L10 8.94 8.28 7.22z"
              clipRule="evenodd"
            />
          </svg>
          {error.message ?? '응답을 불러오는 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.'}
        </div>
      )}

      {/* 메시지 영역 */}
      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col overflow-hidden">
        <ChatMessages messages={messages} isLoading={isLoading} />
        <ChatInput
          input={input}
          isLoading={isLoading}
          onInputChange={handleInputChange}
          onSubmit={handleSubmit}
        />
      </div>
    </div>
  );
}
