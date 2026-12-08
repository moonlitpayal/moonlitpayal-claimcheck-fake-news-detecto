export async function fetchJson<T>(
  input: string,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(input, init);
  const rawText = await response.text();

  if (!rawText || !rawText.trim()) {
    if (!response.ok) {
      throw new Error(
        `Server returned status ${response.status} with an empty response. If deployed on Vercel/Netlify, make sure GEMINI_API_KEY is set in your Environment Variables.`,
      );
    }
    throw new Error('Server returned an empty response. Please try again.');
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    if (rawText.trim().startsWith('<')) {
      throw new Error(
        'The backend API route returned a web page instead of JSON. Check your deployment routing and GEMINI_API_KEY configuration.',
      );
    }
    throw new Error(
      `Unexpected server response (${response.status}). Please try again.`,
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
