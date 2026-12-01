import React, { useMemo, useState } from 'react';
import type OccasionTemplateItem from '../../utils/OccasionTemplateItem';
import styles from './styles.module.scss';

interface OccasionTemplateGalleryProps {
  /** @select|light|dark */
  themeMode?: 'light' | 'dark';
  /** @translate */
  heading?: string;
  /** @translate */
  subheading?: string;
  /** @type|json */
  templates?: OccasionTemplateItem[];
  /** @schema {"type":"boolean"} */
  loading?: boolean;
  /** @translate */
  emptyMessage?: string;
  /** @type|function */
  onSelectTemplate?: (template: OccasionTemplateItem) => void;
}

const DEFAULT_TEMPLATES: OccasionTemplateItem[] = [
  {
    id: 'wedding-suite',
    templateKey: 'wedding-suite',
    title: 'Royal Wedding Invite & RSVP',
    category: 'Weddings & Events',
    emoji: '💍',
    description: 'Elegant wedding invitation card with live countdown, venue details, and optional guest RSVP tracker.',
    tags: ['Optional RSVP', 'Countdown', 'Share Link'],
    routeHint: '/invites',
    starterPreset: 'invitation',
  },
  {
    id: 'love-proposal',
    templateKey: 'love-proposal',
    title: 'Playful Love Proposal Website',
    category: 'Romance',
    emoji: '💘',
    description: 'Custom love letter, Polaroid photo gallery, floating hearts, and the viral flying runaway “No” button.',
    tags: ['Flying Button', 'Floating Hearts', 'Photo Polaroids'],
    routeHint: '/proposal',
    starterPreset: 'proposal',
  },
  {
    id: 'birthday-bash',
    templateKey: 'birthday-bash',
    title: 'Birthday Surprise Countdown',
    category: 'Milestones',
    emoji: '🎂',
    description: 'Confetti-filled birthday celebration page with custom wishes, party schedule, and optional headcount.',
    tags: ['Confetti Burst', 'Custom Theme', 'RSVP'],
    routeHint: '/invites',
    starterPreset: 'birthday',
  },
];

function normalizeTemplate(raw: OccasionTemplateItem, index: number): OccasionTemplateItem {
  const key = String(raw.templateKey || raw.template_key || raw.id || `tpl_${index}`);
  const parsedTags = Array.isArray(raw.tags)
    ? raw.tags.map((t) => String(t))
    : typeof raw.tags === 'string'
    ? (() => {
        try {
          const parsed = JSON.parse(raw.tags);
          return Array.isArray(parsed) ? parsed.map((t) => String(t)) : [];
        } catch {
          return [];
        }
      })()
    : [];
  return {
    ...raw,
    id: key,
    templateKey: key,
    title: raw.title || 'Untitled Template',
    category: raw.category || 'General',
    emoji: raw.emoji || '✨',
    description: raw.description || '',
    tags: parsedTags,
    routeHint: raw.routeHint || raw.route_hint || '/invites',
    starterPreset: raw.starterPreset || raw.starter_preset || 'invitation',
  };
}

function OccasionTemplateGallery({
  themeMode = 'light',
  heading = 'Celebration Templates — Invites, Proposals & Many More',
  subheading = 'Pick a reusable Smileyyfy experience to customize with your own text, photos, and animations.',
  templates,
  loading = false,
  emptyMessage = 'No celebration templates available yet.',
  onSelectTemplate,
}: OccasionTemplateGalleryProps) {
  const [category, setCategory] = useState<string>('All');
  const [selectedId, setSelectedId] = useState<string>('');

  const items = useMemo(() => {
    const source = Array.isArray(templates) ? templates : DEFAULT_TEMPLATES;
    return source.map((item, idx) => normalizeTemplate(item, idx));
  }, [templates]);

  const categories = useMemo(() => {
    const seen = new Set<string>();
    items.forEach((item) => {
      if (item.category) seen.add(item.category);
    });
    return ['All', ...Array.from(seen)];
  }, [items]);

  const activeCategory = categories.includes(category) ? category : 'All';
  const filtered =
    activeCategory === 'All' ? items : items.filter((t) => t.category === activeCategory);

  return (
    <section className={`${styles.wrap} ${styles[`mode_${themeMode}`] || styles.mode_light}`}>
      <div className={styles.header}>
        <div>
          <h2 className={styles.heading}>{heading}</h2>
          <p className={styles.sub}>{subheading}</p>
        </div>

        <div className={styles.filters}>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`${styles.filterBtn} ${activeCategory === cat ? styles.activeFilter : ''}`}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading && items.length === 0 ? (
        <div className={styles.emptyState} role="status">
          Loading templates from database...
        </div>
      ) : filtered.length === 0 ? (
        <div className={styles.emptyState} role="status">
          {emptyMessage}
        </div>
      ) : (
        <div className={styles.grid}>
          {filtered.map((item) => {
            const itemId = String(item.id);
            const isPicked = selectedId === itemId;
            return (
              <article key={itemId} className={`${styles.card} ${isPicked ? styles.pickedCard : ''}`}>
                <div className={styles.cardTop}>
                  <span className={styles.emoji} aria-hidden="true">
                    {item.emoji}
                  </span>
                  <span className={styles.catBadge}>{item.category}</span>
                </div>
                <h3 className={styles.cardTitle}>{item.title}</h3>
                <p className={styles.cardDesc}>{item.description}</p>
                <div className={styles.tagRow}>
                  {(item.tags || []).map((tag) => (
                    <span key={tag} className={styles.tag}>
                      {tag}
                    </span>
                  ))}
                </div>
                <button
                  type="button"
                  className={styles.launchBtn}
                  onClick={() => {
                    setSelectedId(itemId);
                    onSelectTemplate?.(item);
                  }}
                >
                  {isPicked ? '✓ Selected — Open Studio' : 'Use Template →'}
                </button>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default OccasionTemplateGallery;
