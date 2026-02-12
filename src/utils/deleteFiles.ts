import fs from 'fs/promises';
import path from 'path';

export async function deleteFiles(urls: string[]) {
  const results = await Promise.allSettled(
    urls.map(async (url) => {
      const filePath = path.resolve(process.cwd(), url);
      await fs.unlink(filePath);
      return url;
    }),
  );

  const deleted: string[] = [];
  const failed: string[] = [];

  results.forEach((result, index) => {
    if (result.status === 'fulfilled') deleted.push(urls[index]);
    else failed.push(urls[index]);
  });

  return { deleted, failed };
}
