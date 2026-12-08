export async function fetchJson<T>(
  input: string,
  init?: RequestInit,
  retriesLeft = 2,
): Promise<T> {
  const response = await fetch(input, init);
  const rawText = await response.text();

  if (!rawText || !rawText.trim()) {
    if (!response.ok) {
      throw new Error(
        `Server returned HTTP ${response.status} with an empty response. Make sure GEMINI_API_KEY is set in your hosting Environment Variables.`,
      );
    }
    throw new Error('Server returned an empty response. Please try again.');
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    if (rawText.trim().startsWith('<')) {
      const titleMatch = rawText.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
      const pageTitle = titleMatch ? titleMatch[1].replace(/\s+/g, ' ').trim() : '';

      // AI Studio / cloud cold-start proxies briefly return a "Starting Server..." HTML splash page
      if (
        pageTitle.toLowerCase().includes('starting server') ||
        rawText.includes('Starting Server')
      ) {
        if (retriesLeft > 0) {
          await new Promise((r) => setTimeout(r, 1500));
          return fetchJson<T>(input, init, retriesLeft - 1);
        }
        throw new Error(
          'The server is finishing startup. Please wait a couple of seconds and try again.',
        );
      }

      const isSpaIndex = rawText.includes('ClaimCheck');
      if (isSpaIndex) {
        throw new Error(
          `The request to ${input} loaded the frontend page instead of the backend API (HTTP ${response.status}). Make sure you pushed the api/ and vercel.json (or netlify/) folders via Git rather than uploading only dist/.`,
        );
      }

      throw new Error(
        `Backend API returned an HTML error page (HTTP ${response.status}${pageTitle ? `: ${pageTitle}` : ''}). Check your deployment logs and GEMINI_API_KEY environment variable.`,
      );
    }
    throw new Error(
      `Unexpected server response (HTTP ${response.status}). Please try again.`,
    );
  }

  if (!response.ok) {
    const errPayload = parsed as { error?: string; message?: string };
    throw new Error(
      errPayload?.error ||
        errPayload?.message ||
        `Request failed with status ${response.status}.`,
    );
  }

  return parsed as T;
}
