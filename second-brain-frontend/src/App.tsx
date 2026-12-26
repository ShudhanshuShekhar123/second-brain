import { useEffect, useState } from 'react';
import { AnswerPanel } from './components/AnswerPanel';
import { Header } from './components/Header';
import { SearchBar } from './components/SearchBar';
import { Sidebar } from './components/Sidebar';
import { WelcomeState } from './components/WelcomeState';
import {
  deleteSource,
  getSources,
  ingestNote,
  ingestUrl,
  searchBrain,
  uploadPdf,
  type SearchResponse,
  type SearchResultChunk,
  type SourceItem,
} from './lib/api';

type Theme = 'light' | 'dark';

export default function App() {
  const [sources, setSources] = useState<SourceItem[]>([]);
  const [selectedSourceId, setSelectedSourceId] = useState<string | undefined>();
  const [activeCitation, setActiveCitation] = useState<{
    chunk: SearchResultChunk;
    index: number;
  } | null>(null);
  const [query, setQuery] = useState('');
  const [searchResult, setSearchResult] = useState<SearchResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem('second-brain-theme');
    return saved === 'dark' ? 'dark' : 'light';
  });

  const selectedSource = sources.find((s) => s._id === selectedSourceId);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('second-brain-theme', theme);
  }, [theme]);

  async function loadSources() {
    try {
      const list = await getSources();
      setSources(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load sources.');
    }
  }

  useEffect(() => {
    loadSources();
  }, []);

  async function handleUpload(file: File) {
    setUploading(true);
    setError(null);
    try {
      await uploadPdf(file);
      await loadSources();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'PDF upload failed.');
    } finally {
      setUploading(false);
    }
  }

  async function handleAddNote(title: string, content: string) {
    setUploading(true);
    setError(null);
    try {
      await ingestNote(title, content);
      await loadSources();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save note.');
    } finally {
      setUploading(false);
    }
  }

  async function handleAddUrl(url: string, title?: string) {
    setUploading(true);
    setError(null);
    try {
      await ingestUrl(url, title);
      await loadSources();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add link.');
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(id: string) {
    setError(null);
    try {
      await deleteSource(id);
      if (selectedSourceId === id) setSelectedSourceId(undefined);
      if (activeCitation?.chunk.sourceId === id) setActiveCitation(null);
      await loadSources();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete source.');
    }
  }

  async function runSearch(customQuery?: string) {
    const text = (customQuery ?? query).trim();
    if (!text) return;

    setQuery(text);
    setLoading(true);
    setError(null);
    setActiveCitation(null);
    try {
      const data = await searchBrain(text, selectedSourceId);
      setSearchResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search request failed.');
    } finally {
      setLoading(false);
    }
  }

  function toggleTheme() {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }

  return (
    <div className="app-shell">
      <Sidebar
        sources={sources}
        selectedSourceId={selectedSourceId}
        activeCitation={activeCitation}
        uploading={uploading}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onClearCitation={() => setActiveCitation(null)}
        onSelectSource={setSelectedSourceId}
        onUpload={handleUpload}
        onAddNote={handleAddNote}
        onAddUrl={handleAddUrl}
        onDelete={handleDelete}
      />

      <div className="main-area">
        <Header
          selectedTitle={selectedSource?.title}
          theme={theme}
          onToggleTheme={toggleTheme}
          onToggleSidebar={() => setSidebarOpen((open) => !open)}
        />

        <main className="content-container">
          {error && <div className="error-banner">{error}</div>}

          {!searchResult ? (
            <WelcomeState
              sourceCount={sources.length}
              selectedTitle={selectedSource?.title}
              onPickPrompt={(prompt) => runSearch(prompt)}
            />

          ) : (
            <AnswerPanel
              result={searchResult}
              onSelectCitation={(chunk, index) => {
                setActiveCitation({ chunk, index });
                setSidebarOpen(true);
              }}
            />
          )}
        </main>

        <SearchBar
          query={query}
          loading={loading}
          scoped={Boolean(selectedSourceId)}
          onChange={setQuery}
          onSubmit={() => runSearch()}
        />
      </div>
    </div>
  );
}
