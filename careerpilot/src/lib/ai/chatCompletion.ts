import { callAIEndpoint } from './aiClient';

const ENDPOINT = '/api/ai/chat-completion';
const RETRYABLE_STATUS_CODES = new Set([429, 502, 503, 504]);
const MAX_RETRIES = 3;
const BASE_DELAY_MS = 2000;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getFriendlyError(errorMsg: string): string {
  if (
    errorMsg.toLowerCase().includes('quota') ||
    errorMsg.toLowerCase().includes('exceeded your current quota') ||
    errorMsg.toLowerCase().includes('billing')
  ) {
    return 'OpenAI quota exceeded. Please check your billing details at platform.openai.com.';
  }
  if (
    errorMsg.includes('429') ||
    errorMsg.toLowerCase().includes('rate limit') ||
    errorMsg.toLowerCase().includes('too many requests')
  ) {
    return 'Rate limit reached. Please wait a moment and try again.';
  }
  if (errorMsg.includes('401') || errorMsg.toLowerCase().includes('unauthorized')) {
    return 'API key is invalid or expired. Please check your configuration.';
  }
  if (errorMsg.includes('500') || errorMsg.includes('502') || errorMsg.includes('503')) {
    return 'The AI service is temporarily unavailable. Please try again shortly.';
  }
  return errorMsg;
}

function isRetryableError(errorMsg: string): boolean {
  // Quota exceeded is NOT retryable — it requires billing action
  if (
    errorMsg.toLowerCase().includes('quota') ||
    errorMsg.toLowerCase().includes('exceeded your current quota') ||
    errorMsg.toLowerCase().includes('billing')
  ) {
    return false;
  }
  return (
    errorMsg.includes('429') ||
    errorMsg.toLowerCase().includes('rate limit') ||
    errorMsg.toLowerCase().includes('too many requests') ||
    errorMsg.includes('502') ||
    errorMsg.includes('503') ||
    errorMsg.includes('504')
  );
}

export async function getChatCompletion(
  provider: string,
  model: string,
  messages: object[],
  parameters: object = {}
) {
  return callAIEndpoint(ENDPOINT, {
    provider,
    model,
    messages,
    stream: false,
    parameters,
  });
}

export async function getStreamingChatCompletion(
  provider: string,
  model: string,
  messages: object[],
  onChunk: (chunk: any) => void,
  onComplete: () => void,
  onError: (error: Error) => void,
  parameters: object = {}
): Promise<void> {
  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const response = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider, model, messages, stream: true, parameters }),
      });

      if (!response.ok) {
        const statusCode = response.status;
        let errorMsg = `HTTP error: ${statusCode}`;
        try {
          const data = await response.json();
          errorMsg = data.error || errorMsg;
        } catch {
          // ignore JSON parse error
        }

        const friendlyMsg = getFriendlyError(errorMsg);
        lastError = new Error(friendlyMsg);

        if (RETRYABLE_STATUS_CODES.has(statusCode) && attempt < MAX_RETRIES) {
          const delay = BASE_DELAY_MS * Math.pow(2, attempt);
          console.warn(
            `Streaming: retrying after ${delay}ms (attempt ${attempt + 1}/${MAX_RETRIES}) due to ${statusCode}`
          );
          await sleep(delay);
          continue;
        }

        // Non-retryable HTTP error — route through onError, do not throw
        onError(lastError);
        return;
      }

      const reader = response.body?.getReader();
      if (!reader) {
        onError(new Error('Response body is not readable'));
        return;
      }

      const decoder = new TextDecoder();
      let buffer = '';
      let streamError: Error | null = null;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.type === 'chunk' && data.chunk) {
                onChunk(data.chunk);
              } else if (data.type === 'done') {
                onComplete();
              } else if (data.type === 'error') {
                console.error('API Route Error:', {
                  error: data.error,
                  details: data.details,
                });
                // Combine error + details so quota messages in details are detected
                const combinedMsg = `${data.error || ''} ${data.details || ''}`.trim();
                streamError = new Error(combinedMsg || 'Stream error');
              }
            } catch {
              // Skip invalid JSON
            }
          }
        }
      }

      // If we got a stream-level error, check if it's retryable
      if (streamError) {
        const friendlyMsg = getFriendlyError(streamError.message);
        lastError = new Error(friendlyMsg);

        if (isRetryableError(streamError.message) && attempt < MAX_RETRIES) {
          const delay = BASE_DELAY_MS * Math.pow(2, attempt);
          console.warn(
            `Stream error: retrying after ${delay}ms (attempt ${attempt + 1}/${MAX_RETRIES}) due to: ${streamError.message}`
          );
          await sleep(delay);
          continue;
        }

        onError(lastError);
        return;
      }

      // Successful — exit
      return;
    } catch (error) {
      console.error('Streaming error:', error);
      const errMsg = error instanceof Error ? error.message : 'Streaming error';
      const friendlyMsg = getFriendlyError(errMsg);
      lastError = new Error(friendlyMsg);

      if ((isRetryableError(errMsg) || true) && attempt < MAX_RETRIES) {
        const delay = BASE_DELAY_MS * Math.pow(2, attempt);
        console.warn(`Retrying after ${delay}ms (attempt ${attempt + 1}/${MAX_RETRIES})`);
        await sleep(delay);
        continue;
      }
    }
  }

  // All retries exhausted — route through onError, never throw
  onError(lastError || new Error('Streaming failed after maximum retries'));
}
