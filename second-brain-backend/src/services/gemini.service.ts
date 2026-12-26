import { GoogleGenAI } from '@google/genai';
import { env } from '../config/env.js';

const ai = new GoogleGenAI({ apiKey: env.geminiApiKey });

export interface ContextChunk {
  sourceType: string;
  content: string;
}

export async function generateEmbedding(text: string): Promise<number[]> {
  const response = await ai.models.embedContent({
    model: 'gemini-embedding-001',
    contents: text,
    config: {
      outputDimensionality: 768,
    },
  });

  const values = response.embeddings?.[0]?.values;
  if (!values || values.length === 0) {
    throw new Error('Gemini returned an empty embedding vector.');
  }

  return values;
}

export async function generateAnswer(
  query: string,
  chunks: ContextChunk[]
): Promise<string> {
  const contextText = chunks
    .map((c, i) => `[Source ${i + 1}] (${c.sourceType}): ${c.content}`)
    .join('\n\n');

  const prompt = `
You are a helpful assistant for a personal "Second Brain" app.
Answer the user's question using ONLY the context provided below.
- Do not use outside knowledge.
- Cite sources like [Source 1] when you use them.
- If the context does not directly answer the question, reply with: "I don't have enough information in your saved notes to answer that."

Context:
${contextText}

Question: ${query}
`;

  const response = await ai.models.generateContent({
    model: 'gemini-3.5-flash-lite',
    contents: prompt,
  });


  return (
    response.text?.trim() ||
    "I don't have enough information in your saved notes to answer that."
  );
}
