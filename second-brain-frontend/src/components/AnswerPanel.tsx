import { FileText, MessageSquare } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import type { SearchResponse, SearchResultChunk } from '../lib/api';

interface AnswerPanelProps {
  result: SearchResponse;
  onSelectCitation: (chunk: SearchResultChunk, index: number) => void;
}

export function AnswerPanel({ result, onSelectCitation }: AnswerPanelProps) {
  return (
    <section>
      <div className="answer-card">
        <div
          className="answer-query"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
        >
          <MessageSquare size={14} />
          Query: {result.query}
        </div>

        <div className="answer-body markdown-body">
          <ReactMarkdown>{result.answer}</ReactMarkdown>
        </div>

        {result.results.length > 0 && (
          <div style={{ marginTop: 18, paddingTop: 14, borderTop: '1px solid var(--border)' }}>
            <div className="sidebar-section-label" style={{ marginLeft: 0, marginBottom: 8 }}>
              Sources ({result.count}) — click to view in sidebar
            </div>
            <div className="prompt-chips">
              {result.results.map((chunk, index) => (
                <button
                  key={chunk._id}
                  type="button"
                  className="prompt-chip"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
                  onClick={() => onSelectCitation(chunk, index)}
                >
                  <FileText size={13} />
                  Source {index + 1} · {(chunk.score * 100).toFixed(0)}%
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
