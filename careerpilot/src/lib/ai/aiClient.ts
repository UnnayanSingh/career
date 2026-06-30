const RETRYABLE_STATUS_CODES = new Set([429, 502, 503, 504]);
const MAX_RETRIES = 4;
const BASE_DELAY_MS = 2000;

async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getRetryDelay(statusCode: number, attempt: number): number {
  if (statusCode === 429) {
    // Rate limit: use 2s base with exponential backoff
    return 2000 * Math.pow(1.5, attempt);
  }
  return BASE_DELAY_MS * Math.pow(2, attempt);
}

function isQuotaExceededError(errorMsg: string): boolean {
  return (
    errorMsg.toLowerCase().includes('quota') ||
    errorMsg.toLowerCase().includes('exceeded your current quota') ||
    errorMsg.toLowerCase().includes('billing')
  );
}

export async function callAIEndpoint(endpoint: string, payload: object) {
  let attempt = 0;

  while (attempt <= MAX_RETRIES) {
    let response: Response;
    let data: any;

    try {
      response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      data = await response.json();
    } catch (networkError) {
      // Network-level failure (no response)
      if (attempt < MAX_RETRIES) {
        const delay = BASE_DELAY_MS * Math.pow(2, attempt);
        console.warn(`Network error, retrying after ${delay}ms (attempt ${attempt + 1}/${MAX_RETRIES})`);
        await sleep(delay);
        attempt++;
        continue;
      }
      console.error('API request network error:', networkError);
      throw networkError;
    }

    if (!response.ok || data.error) {
      const statusCode = response.status || data.statusCode || 500;
      const errorMsg = data.error || `Request failed: ${statusCode}`;
      const details = data.details || '';

      console.error('API Route Error:', {
        status: statusCode,
        error: data.error,
        details: data.details,
      });

      // Quota exceeded is non-retryable — fail immediately with clear message
      if (isQuotaExceededError(errorMsg) || isQuotaExceededError(details)) {
        throw new Error('OpenAI quota exceeded. Please check your billing details at platform.openai.com.');
      }

      if (RETRYABLE_STATUS_CODES.has(statusCode) && attempt < MAX_RETRIES) {
        const delay = getRetryDelay(statusCode, attempt);
        console.warn(
          `Retrying after ${Math.round(delay / 1000)}s (attempt ${attempt + 1}/${MAX_RETRIES}) due to HTTP ${statusCode}`
        );
        await sleep(delay);
        attempt++;
        continue;
      }

      throw new Error(errorMsg);
    }

    return data;
  }

  throw new Error('Request failed after maximum retries');
}
