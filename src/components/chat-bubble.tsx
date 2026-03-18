import { cn } from '@/lib/utils';
import MarkdownRenderer from './markdown-renderer';
import type { Message } from 'ai';

interface ChatBubbleProps {
  message: Message;
}

export default function ChatBubble({ message }: ChatBubbleProps) {
  const isUser = message.role === 'user';

  if (isUser) {
    return (
      <div className="flex w-full justify-end">
        <div className="max-w-[80%] rounded-2xl rounded-tr-sm bg-blue-600 px-4 py-3 text-sm text-white shadow-sm">
          <p className="whitespace-pre-wrap break-words leading-relaxed">{message.content}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex w-full items-start gap-3">
      {/* AI 아이콘 */}
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-blue-500 text-base shadow-sm">
        🤖
      </div>
      {/* 말풍선 */}
      <div className={cn(
        'max-w-[85%] rounded-2xl rounded-tl-sm px-4 py-3 text-sm shadow-sm',
        'bg-white text-gray-900 ring-1 ring-gray-200',
        'dark:bg-gray-800 dark:text-gray-100 dark:ring-gray-700'
      )}>
        <MarkdownRenderer content={message.content} />
      </div>
    </div>
  );
}
