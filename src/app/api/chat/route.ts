import { createOpenAI } from '@ai-sdk/openai';
import { streamText } from 'ai';
import type { ChatRequest } from '@/types/chat';

export async function POST(request: Request) {
  let body: ChatRequest;

  try {
    body = await request.json() as ChatRequest;
  } catch {
    return new Response(JSON.stringify({ error: '잘못된 요청 형식입니다.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const { messages, model = process.env.DEFAULT_MODEL ?? 'gpt-5.4' } = body;

  if (!messages || messages.length === 0) {
    return new Response(JSON.stringify({ error: '메시지가 필요합니다.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const proxyBaseUrl = process.env.PROXY_BASE_URL ?? 'http://localhost:8317/v1';
  const proxyApiKey = process.env.PROXY_API_KEY ?? 'sk-local-test-key';

  console.log(`[chat] model=${model} proxy=${proxyBaseUrl}`);

  const proxy = createOpenAI({
    baseURL: proxyBaseUrl,
    apiKey: proxyApiKey,
  });

  try {
    const result = streamText({
      model: proxy(model),
      messages,
    });

    return result.toDataStreamResponse();
  } catch (error) {
    console.error('[chat] error:', error);
    const message =
      error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.';

    return new Response(JSON.stringify({ error: `프록시 연결 오류: ${message}` }), {
      status: 502,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
