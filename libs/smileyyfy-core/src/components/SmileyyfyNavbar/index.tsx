import React, { useState } from 'react';
import styles from './styles.module.scss';

interface SmileyyfyNavbarProps {
  /** @select|light|dark */
  themeMode?: 'light' | 'dark';
  /** @translate */
  brandName?: string;
  /** @translate */
  tagline?: string;
  /** @select|hub|invites|proposal|occasions */
  activeTab?: 'hub' | 'invites' | 'proposal' | 'occasions';
  /** @type|function */
  onNavigate?: (tab: string) => void;
  /** @type|function */
  onToggleTheme?: (nextTheme: 'light' | 'dark') => void;
}

const NAV_ITEMS = [
  { id: 'hub', label: '✨ Studio Hub' },
  { id: 'invites', label: '💌 Event Invites' },
  { id: 'proposal', label: '💖 Love Proposal' },
  { id: 'occasions', label: '🎉 Occasions' },
];

function SmileyyfyNavbar({
  themeMode = 'light',
  brandName = 'Smileyyfy',
  tagline = 'Invites, Proposals & Joyful Moments',
  activeTab = 'hub',
  onNavigate,
  onToggleTheme,
}: SmileyyfyNavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const nextTheme: 'light' | 'dark' = themeMode === 'dark' ? 'light' : 'dark';

  return (
    <header className={`${styles.nav} ${styles[`mode_${themeMode}`] || styles.mode_light}`}>
      <div className={styles.topRow}>
        <div className={styles.brand}>
          <span className={styles.logoMark} aria-hidden="true">
            😊
          </span>
          <div>
            <div className={styles.brandName}>{brandName}</div>
            <div className={styles.tagline}>{tagline}</div>
          </div>
        </div>

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.themeBtn}
            aria-label={`Switch to ${nextTheme} mode`}
            onClick={() => onToggleTheme?.(nextTheme)}
          >
            {themeMode === 'dark' ? '☀️ Light' : '🌙 Dark'}
          </button>

          <button
            type="button"
            className={styles.menuBtn}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="smileyyfy-mobile-nav"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? '✕' : '☰'}
          </button>
        </div>
      </div>

      <nav
        id="smileyyfy-mobile-nav"
        className={`${styles.links} ${menuOpen ? styles.linksOpen : ''}`}
        aria-label="Smileyyfy navigation"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              className={`${styles.navBtn} ${isActive ? styles.activeBtn : ''}`}
              onClick={() => {
                setMenuOpen(false);
                onNavigate?.(item.id);
              }}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}

export default SmileyyfyNavbar;
