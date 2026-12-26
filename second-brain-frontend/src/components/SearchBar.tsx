import { Loader2, Search, Send } from 'lucide-react';

interface SearchBarProps {
  query: string;
  loading: boolean;
  scoped: boolean;
  onChange: (value: string) => void;
  onSubmit: () => void;
}

export function SearchBar({ query, loading, scoped, onChange, onSubmit }: SearchBarProps) {
  return (
    <div className="search-dock">
      <form
        className="search-form"
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', paddingLeft: 10, color: 'var(--text-muted)' }}>
          <Search size={16} />
        </div>
        <input
          className="search-input"
          type="text"
          value={query}
          onChange={(e) => onChange(e.target.value)}
          placeholder={
            scoped ? 'Ask a question about the selected source...' : 'Ask anything from your Second Brain...'
          }
        />
        <button
          className="search-submit"
          type="submit"
          disabled={loading || !query.trim()}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
        >
          {loading ? <Loader2 size={14} className="spin" /> : <Send size={14} />}
          {loading ? 'Searching...' : 'Ask'}
        </button>
      </form>
    </div>
  );
}
