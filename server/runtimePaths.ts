import fs from 'fs';
import os from 'os';
import path from 'path';

export function getWritableDataFile(filename: string): string {
  const isServerless = Boolean(
    process.env.VERCEL ||
      process.env.NETLIFY ||
      process.env.AWS_LAMBDA_FUNCTION_NAME,
  );

  if (!isServerless) {
    const localDir = path.resolve(process.cwd(), 'server');
    try {
      fs.accessSync(localDir, fs.constants.W_OK);
      return path.join(localDir, filename);
    } catch {
      // Fall back to OS temp directory if project directory is read-only
    }
  }

  const tmpDir = path.join(os.tmpdir(), 'claimcheck-data');
  try {
    fs.mkdirSync(tmpDir, { recursive: true });
  } catch {
    // Ignore if already exists
  }
  return path.join(tmpDir, filename);
}
