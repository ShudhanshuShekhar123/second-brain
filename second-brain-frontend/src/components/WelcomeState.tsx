import { ArrowUpRight, FolderKanban, Search, ShieldCheck } from 'lucide-react';

interface WelcomeStateProps {
  sourceCount: number;
  selectedTitle?: string;
  onPickPrompt: (prompt: string) => void;
}

const ALL_SOURCE_PROMPTS = [
  'Summarize the key points from my saved sources',

];

const SCOPED_PROMPTS = (title: string) => [
  `Summarize "${title}" in 5 bullet points`,
  `What are the most important details in "${title}"?`,
  `List any names, dates, or numbers in "${title}"`,
];

export function WelcomeState({
  sourceCount,
  selectedTitle,
  onPickPrompt,
}: WelcomeStateProps) {
  const prompts = selectedTitle
    ? SCOPED_PROMPTS(selectedTitle)
    : sourceCount > 0
      ? ALL_SOURCE_PROMPTS
      : [];

  return (
    <section className="hero-card">
      <span className="hero-eyebrow">Your AI Knowledge Assistant</span>
      <h1 className="hero-title">Ask anything. Get answers strictly from your own sources.</h1>
      <p className="hero-desc">
        Second Brain turns your PDFs, notes, and web links into a searchable personal library.
        Ask questions in plain English and get concise answers backed by exact quotes from the
        sources you saved—no guesswork, no hunting through files.
      </p>

      <div className="feature-grid">
        <div className="feature-item">
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 6 }}>
            <Search size={16} color="var(--primary)" />
            <h4 style={{ margin: 0 }}>Ask in Plain English</h4>
          </div>
          <p>Search across everything you saved at once, or focus on a single source from the sidebar.</p>
        </div>

        <div className="feature-item">
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 6 }}>
            <ShieldCheck size={16} color="var(--primary)" />
            <h4 style={{ margin: 0 }}>Verify Every Answer</h4>
          </div>
          <p>Click any source chip under an answer to inspect the exact passage and match score.</p>
        </div>

        <div className="feature-item">
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 6 }}>
            <FolderKanban size={16} color="var(--primary)" />
            <h4 style={{ margin: 0 }}>PDFs, Notes & Links</h4>
          </div>
          <p>Add new documents, paste quick notes, or save articles—and remove them anytime.</p>
        </div>
      </div>

      {prompts.length > 0 ? (
        <>
          <p className="sidebar-section-label" style={{ marginLeft: 0 }}>
            {selectedTitle ? `Ask about ${selectedTitle}` : 'Try asking'}
          </p>
          <div className="prompt-chips">
            {prompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                className="prompt-chip"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
                onClick={() => onPickPrompt(prompt)}
              >
                {prompt}
                <ArrowUpRight size={13} />
              </button>
            ))}
          </div>
        </>
      ) : (
        <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-muted)' }}>
          Upload a PDF, add a note, or paste a link in the sidebar to start asking questions.
        </p>
      )}
    </section>
  );
}
