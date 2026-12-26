import { Menu, Moon, Sparkles, Sun } from 'lucide-react';

interface HeaderProps {
  selectedTitle?: string;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onToggleSidebar: () => void;
}

export function Header({
  selectedTitle,
  theme,
  onToggleTheme,
  onToggleSidebar,
}: HeaderProps) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onToggleSidebar}
          aria-label="Open sources"
        >
          <Menu size={18} />
          <span className="hide-mobile">Sources</span>
        </button>

        <span className="topbar-title">
          <Sparkles size={16} color="var(--primary)" />
          <span>Knowledge Workspace</span>
        </span>
      </div>

      <div className="topbar-right">
        <span className="scope-badge" title={selectedTitle || 'Searching all sources'}>
          <span className="hide-mobile">Scope: </span>
          {selectedTitle || 'All sources'}
        </span>

        <button
          type="button"
          className="theme-toggle-btn"
          onClick={onToggleTheme}
          aria-label="Toggle light and dark mode"
        >
          {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
          <span className="hide-mobile">{theme === 'light' ? 'Dark' : 'Light'}</span>
        </button>
      </div>
    </header>
  );
}
