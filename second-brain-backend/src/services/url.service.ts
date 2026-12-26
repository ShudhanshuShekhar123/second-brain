import { Readability } from '@mozilla/readability';
import { JSDOM } from 'jsdom';

export interface ExtractedArticle {
  title: string;
  content: string;
}

export async function extractArticleFromUrl(url: string): Promise<ExtractedArticle> {
  // 1. Fetch the raw HTML with a basic User-Agent header
  const response = await fetch(url, {
    headers: {
      'User-Agent':
        'Mozilla/5.0 (compatible; SecondBrainBot/1.0; +http://localhost)',
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch URL: ${response.status} ${response.statusText}`);
  }

  const html = await response.text();

  // 2. Load the HTML string into a DOM and run Mozilla Readability
  const dom = new JSDOM(html, { url });
  const reader = new Readability(dom.window.document);
  const article = reader.parse();

  if (!article || !article.textContent?.trim()) {
    throw new Error('Could not extract readable text content from this URL.');
  }

  // 3. Clean up extra whitespace/newlines so chunks stay neat
  const cleanedText = article.textContent
    .replace(/\s+/g, ' ')
    .trim();

  return {
    title: article.title?.trim() || url,
    content: cleanedText,
  };
}
