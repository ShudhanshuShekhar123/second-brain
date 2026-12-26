const API_BASE = import.meta.env.VITE_API_URL?.replace(/\/$/, '') || '/api';


export interface SourceItem {
  _id: string;
  type: 'note' | 'url' | 'chat' | 'pdf';
  title: string;
  url?: string | null;
  sender?: string | null;
  createdAt: string;
}

export interface SearchResultChunk {
  _id: string;
  sourceId: string;
  content: string;
  sourceType: 'note' | 'url' | 'chat' | 'pdf';
  sender?: string | null;
  url?: string | null;
  eventDate?: string;
  score: number;
}

export interface SearchResponse {
  query: string;
  answer: string;
  count: number;
  results: SearchResultChunk[];
}

export async function getSources(): Promise<SourceItem[]> {
  const res = await fetch(`${API_BASE}/sources`);
  if (!res.ok) {
    throw new Error('Failed to fetch sources.');
  }
  const data = await res.json();
  return data.sources;
}

export async function deleteSource(id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/sources/${id}`, {
    method: 'DELETE',
  });
  if (!res.ok) {
    throw new Error('Failed to delete source.');
  }
}

export async function uploadPdf(file: File): Promise<{
  sourceId: string;
  filename: string;
  pages: number;
  chunksCreated: number;
}> {
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch(`${API_BASE}/ingest/pdf`, {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to upload PDF.');
  }

  return res.json();
}

export async function searchBrain(
  query: string,
  sourceId?: string
): Promise<SearchResponse> {
  const res = await fetch(`${API_BASE}/search`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      query,
      ...(sourceId ? { sourceId } : {}),
    }),
  });

  if (!res.ok) {
    throw new Error('Search failed.');
  }

  return res.json();
}


export async function ingestNote(title: string, content: string): Promise<void> {
  const res = await fetch(`${API_BASE}/ingest/note`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, content }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to save note.');
  }
}

export async function ingestUrl(url: string, title?: string): Promise<void> {
  const res = await fetch(`${API_BASE}/ingest/url`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url, ...(title ? { title } : {}) }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to index link.');
  }
}
