import React, { useEffect, useMemo, useState } from 'react';
import type SmileyyfyWidgetCategory from '../../utils/SmileyyfyWidgetCategory';
import type StorySpriteScene from '../../utils/StorySpriteScene';
import type FloatingStyleType from '../../utils/FloatingStyleType';
import type StarterPresetType from '../../utils/StarterPresetType';
import type TemplateCategoryType from '../../utils/TemplateCategoryType';
import type SmileyyfyThemeStyle from '../../utils/SmileyyfyThemeStyle';
import type SmileyyfyLanguageOption from '../../utils/SmileyyfyLanguageOption';
import type SmileyyfyBaseTemplate from '../../utils/SmileyyfyBaseTemplate';
import type SmileyyfyWidgetField from '../../utils/SmileyyfyWidgetField';
import type SmileyyfyWidgetDefinition from '../../utils/SmileyyfyWidgetDefinition';
import type SmileyyfyCanvasBlock from '../../utils/SmileyyfyCanvasBlock';
import type SmileyyfyPageSnapshot from '../../utils/SmileyyfyPageSnapshot';
import defaultBaseTemplates from '../../utils/defaultBaseTemplates';
import defaultLanguages from '../../utils/defaultLanguages';
import defaultWidgetRegistry from '../../utils/defaultWidgetRegistry';
import buildStarterBlocks from '../../utils/buildStarterBlocks';
import getPresetTemplateId from '../../utils/getPresetTemplateId';
import suggestedLanguages from '../../utils/suggestedLanguages';
import extractYouTubeId from '../../utils/extractYouTubeId';
import styles from './styles.module.scss';

interface PageCanvasBuilderProps {
  /** @select|light|dark */
  themeMode?: 'light' | 'dark';
  /** @select|proposal|invitation|birthday|anniversary|baby_shower|engagement|housewarming */
  starterPreset?: StarterPresetType;
  /** @type|json */
  initialLanguages?: SmileyyfyLanguageOption[];
  /** @type|json */
  customWidgets?: SmileyyfyWidgetDefinition[];
  /** @type|json */
  customTemplates?: SmileyyfyBaseTemplate[];
  /** @type|function */
  onSavePage?: (pageSnapshot: SmileyyfyPageSnapshot) => void;
}

const FLOATING_GLYPHS: Record<FloatingStyleType, string[]> = {
  hearts: ['💖', '💕', '💗', '💘'],
  sparkles: ['✨', '⭐', '💫', '🌟'],
  petals: ['🌸', '🌹', '🌺', '🌷'],
  confetti: ['🎉', '🎊', '✨', '🎈'],
  butterflies: ['🦋', '💜', '✨', '🌸'],
  baby: ['🍼', '👣', '⭐', '☁️'],
  lanterns: ['🏮', '✨', '💛', '🌟'],
  diyas: ['🪔', '✨', '🌺', '💛'],
  ocean: ['🐚', '🌴', '✨', '🌊'],
  leaves: ['🌿', '🍃', '🌸', '✨'],
  party: ['🪩', '🎉', '✨', '🎈'],
  festive: ['🌼', '🦚', '✨', '💛'],
};

const NO_PROMPTS = ['No 🙈', 'Are you sure? 🥺', 'Think again! 💭', 'Can’t catch me! 💨', 'Pretty please? 💖'];

const PRESET_OPTIONS: { id: StarterPresetType; label: string }[] = [
  { id: 'invitation', label: '👑 Wedding' },
  { id: 'proposal', label: '💖 Proposal' },
  { id: 'birthday', label: '🎂 Birthday' },
  { id: 'engagement', label: '💍 Engagement' },
  { id: 'anniversary', label: '🥂 Anniversary' },
  { id: 'baby_shower', label: '🍼 Baby Shower' },
  { id: 'housewarming', label: '🏡 Housewarming' },
];

const TEMPLATE_CATEGORIES: { id: 'all' | TemplateCategoryType; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'wedding', label: '💍 Wedding' },
  { id: 'proposal', label: '💖 Proposal' },
  { id: 'birthday', label: '🎂 Birthday' },
  { id: 'baby', label: '🍼 Baby' },
  { id: 'festive', label: '🪔 Festive' },
  { id: 'modern', label: '✨ Modern' },
];

const ACCENT_SWATCHES = [
  { hex: '#ec4899', label: 'Rose Pink' },
  { hex: '#d97706', label: 'Royal Gold' },
  { hex: '#10b981', label: 'Emerald' },
  { hex: '#8b5cf6', label: 'Violet' },
  { hex: '#f43f5e', label: 'Crimson' },
  { hex: '#0ea5e9', label: 'Ocean Sky' },
  { hex: '#ea580c', label: 'Marigold' },
  { hex: '#111827', label: 'Obsidian' },
];

const DEFAULT_THEME_STYLE: SmileyyfyThemeStyle = {
  fontStyle: 'classic',
  accentColor: '#ec4899',
  cardStyle: 'glass',
  motionIntensity: 'festive',
  patternOverlay: 'none',
  viewStyle: 'scroll',
};

function isFieldTranslatable(field: SmileyyfyWidgetField): boolean {
  if (typeof field.translatable === 'boolean') return field.translatable;
  return field.type === 'text' || field.type === 'textarea';
}

function CountdownBlockView({ label, targetDate }: { label: string; targetDate: string }) {
  const [nowTs, setNowTs] = useState(() => Date.now());
  useEffect(() => {
    const t = window.setInterval(() => setNowTs(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);

  const parsed = Date.parse(targetDate);
  const diffMs = Number.isNaN(parsed) ? 0 : Math.max(0, parsed - nowTs);
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diffMs / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diffMs / (1000 * 60)) % 60);
  const secs = Math.floor((diffMs / 1000) % 60);

  return (
    <div className={styles.countdownWrap}>
      <div className={styles.countdownTitle}>⏳ {label || 'Countdown'}</div>
      <div className={styles.countdownGrid}>
        <div className={styles.cdCell}>
          <strong>{days}</strong>
          <span>Days</span>
        </div>
        <div className={styles.cdCell}>
          <strong>{String(hours).padStart(2, '0')}</strong>
          <span>Hours</span>
        </div>
        <div className={styles.cdCell}>
          <strong>{String(mins).padStart(2, '0')}</strong>
          <span>Mins</span>
        </div>
        <div className={`${styles.cdCell} ${styles.cdSec}`}>
          <strong>{String(secs).padStart(2, '0')}</strong>
          <span>Secs</span>
        </div>
      </div>
    </div>
  );
}

function InlineCartoonSvg({ scene }: { scene: StorySpriteScene }) {
  if (scene === 'cartoon_couple') {
    return (
      <svg viewBox="0 0 280 116" className={styles.cartoonSvg} aria-hidden="true">
        <ellipse cx="90" cy="102" rx="24" ry="5" fill="rgba(15,23,42,0.16)" />
        <ellipse cx="190" cy="102" rx="24" ry="5" fill="rgba(15,23,42,0.16)" />
        <g className={styles.chibiLeft}>
          <rect x="74" y="66" width="32" height="30" rx="14" fill="#3b82f6" />
          <circle cx="90" cy="46" r="21" fill="#fed7aa" stroke="#fff" strokeWidth="2" />
          <path d="M71 42 C75 24, 105 24, 109 42 Z" fill="#1e293b" />
          <circle cx="83" cy="47" r="2.6" fill="#1e293b" />
          <circle cx="97" cy="47" r="2.6" fill="#1e293b" />
          <ellipse cx="77" cy="52" rx="3.8" ry="2.2" fill="#fb7185" opacity="0.6" />
          <ellipse cx="103" cy="52" rx="3.8" ry="2.2" fill="#fb7185" opacity="0.6" />
          <path d="M85 55 Q90 60 95 55" stroke="#7c2d12" strokeWidth="2" strokeLinecap="round" fill="none" />
        </g>
        <g className={styles.chibiRight}>
          <path d="M174 66 L206 66 L212 96 L168 96 Z" fill="#ec4899" />
          <circle cx="190" cy="46" r="21" fill="#fed7aa" stroke="#fff" strokeWidth="2" />
          <path d="M168 45 C170 22, 210 22, 212 45 Z" fill="#312e81" />
          <circle cx="183" cy="47" r="2.6" fill="#1e293b" />
          <circle cx="197" cy="47" r="2.6" fill="#1e293b" />
          <ellipse cx="177" cy="52" rx="3.8" ry="2.2" fill="#fb7185" opacity="0.65" />
          <ellipse cx="203" cy="52" rx="3.8" ry="2.2" fill="#fb7185" opacity="0.65" />
          <path d="M185 55 Q190 60 195 55" stroke="#7c2d12" strokeWidth="2" strokeLinecap="round" fill="none" />
        </g>
        <g className={styles.cartoonHeartPulse}>
          <path d="M140 50 C140 42, 128 38, 125 47 C122 55, 140 67, 140 67 C140 67, 158 55, 155 47 C152 38, 140 42, 140 50 Z" fill="#f43f5e" />
          <circle cx="140" cy="24" r="3" fill="#f59e0b" />
        </g>
      </svg>
    );
  }

  if (scene === 'cartoon_proposal') {
    return (
      <svg viewBox="0 0 280 116" className={styles.cartoonSvg} aria-hidden="true">
        <ellipse cx="88" cy="104" rx="26" ry="5" fill="rgba(15,23,42,0.16)" />
        <ellipse cx="192" cy="104" rx="24" ry="5" fill="rgba(15,23,42,0.16)" />
        <g className={styles.chibiKneel}>
          <rect x="74" y="74" width="28" height="24" rx="10" fill="#6366f1" />
          <circle cx="88" cy="54" r="19" fill="#fed7aa" stroke="#fff" strokeWidth="2" />
          <path d="M71 49 C75 33, 101 33, 105 49 Z" fill="#1e293b" />
          <circle cx="83" cy="54" r="2.4" fill="#1e293b" />
          <circle cx="95" cy="54" r="2.4" fill="#1e293b" />
          <path d="M84 62 Q89 66 94 62" stroke="#7c2d12" strokeWidth="2" strokeLinecap="round" fill="none" />
          <circle cx="124" cy="62" r="7.5" fill="none" stroke="#f59e0b" strokeWidth="3.2" />
          <polygon points="124,48 130,54 124,59 118,54" fill="#38bdf8" stroke="#fff" strokeWidth="1" />
        </g>
        <g className={styles.chibiJump}>
          <path d="M176 66 L208 66 L214 96 L170 96 Z" fill="#f43f5e" />
          <circle cx="192" cy="46" r="20" fill="#fed7aa" stroke="#fff" strokeWidth="2" />
          <path d="M171 44 C173 21, 211 21, 213 44 Z" fill="#4c1d95" />
          <text x="180" y="50" fontSize="9">💖</text>
          <text x="193" y="50" fontSize="9">💖</text>
          <path d="M187 56 Q192 62 197 56" stroke="#7c2d12" strokeWidth="2" strokeLinecap="round" fill="none" />
        </g>
        <g className={styles.cartoonSparkle}>
          <text x="134" y="32" fontSize="15">✨</text>
          <text x="150" y="25" fontSize="13">💘</text>
        </g>
      </svg>
    );
  }

  if (scene === 'cartoon_mandap') {
    return (
      <svg viewBox="0 0 280 116" className={styles.cartoonSvg} aria-hidden="true">
        <path d="M36 102 L36 30 Q140 4 244 30 L244 102" fill="none" stroke="#f59e0b" strokeWidth="5.5" strokeLinecap="round" />
        <path d="M46 32 Q92 46 140 28 Q188 46 234 32" fill="none" stroke="#f97316" strokeWidth="4.5" strokeDasharray="8 6" />
        <circle cx="70" cy="34" r="5.5" fill="#fbbf24" />
        <circle cx="140" cy="23" r="6.5" fill="#ec4899" />
        <circle cx="210" cy="34" r="5.5" fill="#fbbf24" />
        <g className={styles.chibiSwayA}>
          <rect x="92" y="68" width="30" height="30" rx="10" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
          <circle cx="107" cy="50" r="18" fill="#fed7aa" stroke="#fff" strokeWidth="2" />
          <path d="M91 46 C95 31, 119 31, 123 46 Z" fill="#1e293b" />
          <circle cx="101" cy="51" r="2.3" fill="#1e293b" />
          <circle cx="113" cy="51" r="2.3" fill="#1e293b" />
          <path d="M102 58 Q107 62 112 58" stroke="#7c2d12" strokeWidth="2" strokeLinecap="round" fill="none" />
        </g>
        <g className={styles.chibiSwayB}>
          <path d="M156 68 L188 68 L194 98 L150 98 Z" fill="#be123c" stroke="#fbbf24" strokeWidth="2" />
          <circle cx="172" cy="50" r="18" fill="#fed7aa" stroke="#fff" strokeWidth="2" />
          <path d="M154 48 C156 29, 188 29, 190 48 Z" fill="#1e1b4b" />
          <circle cx="172" cy="43" r="2.1" fill="#e11d48" />
          <circle cx="166" cy="51" r="2.3" fill="#1e293b" />
          <circle cx="178" cy="51" r="2.3" fill="#1e293b" />
          <path d="M167 58 Q172 62 177 58" stroke="#7c2d12" strokeWidth="2" strokeLinecap="round" fill="none" />
        </g>
        <text x="132" y="64" fontSize="14" className={styles.cartoonHeartPulse}>🌺</text>
      </svg>
    );
  }

  if (scene === 'cartoon_birthday') {
    return (
      <svg viewBox="0 0 280 116" className={styles.cartoonSvg} aria-hidden="true">
        <ellipse cx="102" cy="104" rx="26" ry="5" fill="rgba(15,23,42,0.16)" />
        <g className={styles.chibiJump}>
          <polygon points="102,12 88,34 116,34" fill="#8b5cf6" stroke="#fbbf24" strokeWidth="2" />
          <circle cx="102" cy="12" r="4" fill="#fbbf24" />
          <rect x="86" y="70" width="32" height="28" rx="12" fill="#0ea5e9" />
          <circle cx="102" cy="50" r="20" fill="#ffedd5" stroke="#fff" strokeWidth="2" />
          <circle cx="95" cy="49" r="2.6" fill="#1e293b" />
          <circle cx="109" cy="49" r="2.6" fill="#1e293b" />
          <ellipse cx="88" cy="54" rx="3.8" ry="2.2" fill="#fb7185" opacity="0.65" />
          <ellipse cx="116" cy="54" rx="3.8" ry="2.2" fill="#fb7185" opacity="0.65" />
          <path d="M95 57 Q102 65 109 57" stroke="#7c2d12" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        </g>
        <g className={styles.cartoonSparkle}>
          <rect x="164" y="64" width="52" height="34" rx="8" fill="#f472b6" />
          <rect x="164" y="64" width="52" height="11" rx="5" fill="#fef3c7" />
          <rect x="187" y="46" width="6" height="18" rx="2" fill="#38bdf8" />
          <ellipse cx="190" cy="41" rx="4.5" ry="6.5" fill="#fbbf24" className={styles.flameFlicker} />
          <text x="140" y="34" fontSize="14">🎉</text>
          <text x="218" y="42" fontSize="14">🎈</text>
        </g>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 280 116" className={styles.cartoonSvg} aria-hidden="true">
      <line x1="28" y1="100" x2="252" y2="100" stroke="rgba(148,163,184,0.35)" strokeWidth="2" strokeDasharray="6 6" />
      <g className={styles.chibiBabyWalk}>
        <ellipse cx="70" cy="98" rx="17" ry="4" fill="rgba(15,23,42,0.14)" />
        <rect x="56" y="70" width="28" height="22" rx="11" fill="#38bdf8" />
        <circle cx="70" cy="50" r="19" fill="#ffedd5" stroke="#fff" strokeWidth="2" />
        <path d="M64 31 Q70 23 76 32" stroke="#92400e" strokeWidth="3" strokeLinecap="round" fill="none" />
        <circle cx="63" cy="50" r="2.6" fill="#1e293b" />
        <circle cx="77" cy="50" r="2.6" fill="#1e293b" />
        <ellipse cx="57" cy="55" rx="3.8" ry="2.3" fill="#fb7185" opacity="0.65" />
        <ellipse cx="83" cy="55" rx="3.8" ry="2.3" fill="#fb7185" opacity="0.65" />
        <circle cx="70" cy="58" r="3" fill="#f472b6" />
      </g>
      <text x="218" y="84" fontSize="24">🍼</text>
      <text x="200" y="38" fontSize="15" className={styles.cartoonSparkle}>⭐</text>
    </svg>
  );
}

function InlineStorySprite({
  scene = 'cartoon_couple',
  caption = '',
  leftEmoji = '🤵',
  rightEmoji = '👰',
  spriteSheetUrl = '',
}: {
  scene: StorySpriteScene;
  caption: string;
  leftEmoji?: string;
  rightEmoji?: string;
  spriteSheetUrl?: string;
}) {
  const [playing, setPlaying] = useState(true);
  const [frameIdx, setFrameIdx] = useState(0);

  useEffect(() => {
    if (!playing || scene !== 'custom_sprite' || !spriteSheetUrl) return;
    const t = window.setInterval(() => setFrameIdx((f) => (f + 1) % 6), 140);
    return () => window.clearInterval(t);
  }, [playing, scene, spriteSheetUrl]);

  const isCartoon = scene.startsWith('cartoon_');

  return (
    <div className={`${styles.spriteBox} ${!playing ? styles.spritePaused : ''}`}>
      <div className={styles.spriteStage} aria-hidden="true">
        {isCartoon && <InlineCartoonSvg scene={scene} />}
        {scene === 'couple_hands' && (
          <div className={styles.coupleScene}>
            <span className={styles.leftChar}>{leftEmoji || '🤵'}</span>
            <span className={styles.handsBridge}>🤝</span>
            <span className={styles.heartPop}>💖</span>
            <span className={styles.rightChar}>{rightEmoji || '👰'}</span>
          </div>
        )}
        {scene === 'baby_walk' && (
          <div className={styles.babyScene}>
            <div className={styles.footprintTrail}>👣 &nbsp; 👣 &nbsp; 👣</div>
            <div className={styles.babyWalker}>👶</div>
            <div className={styles.babyGoal}>🍼✨</div>
          </div>
        )}
        {scene === 'ring_sparkle' && (
          <div className={styles.ringScene}>
            <span className={styles.sparkleOrbit}>✨</span>
            <span className={styles.ringHero}>💍</span>
            <span className={styles.sparkleOrbitAlt}>💖</span>
          </div>
        )}
        {scene === 'dancing_hearts' && (
          <div className={styles.danceScene}>
            <span className={styles.musicFloat}>🎶</span>
            <span className={styles.dancerA}>💃</span>
            <span className={styles.dancerB}>🕺</span>
            <span className={styles.musicFloatAlt}>🎵</span>
          </div>
        )}
        {scene === 'cake_celebration' && (
          <div className={styles.cakeScene}>
            <span className={styles.balloonLeft}>🎈</span>
            <span className={styles.cakeHero}>🎂</span>
            <span className={styles.balloonRight}>🎉</span>
          </div>
        )}
        {scene === 'custom_sprite' &&
          (spriteSheetUrl ? (
            <div
              className={styles.customSpriteFrame}
              style={{
                backgroundImage: `url(${spriteSheetUrl})`,
                backgroundSize: '600% 100%',
                backgroundPosition: `${(frameIdx / 5) * 100}% 0%`,
              }}
            />
          ) : (
            <div className={styles.customStub}>🖼️ Add a horizontal sprite sheet URL</div>
          ))}
      </div>
      <div className={styles.spriteFooter}>
        <span className={styles.spriteCaption}>{caption}</span>
        <button type="button" className={styles.spriteToggleBtn} onClick={() => setPlaying((p) => !p)}>
          {playing ? '⏸ Pause' : '▶ Play'}
        </button>
      </div>
    </div>
  );
}

function InlineYouTubePlayer({
  mediaMode,
  youtubeUrl,
  title,
  autoPlay = false,
  loop = true,
}: {
  mediaMode: 'audio' | 'video';
  youtubeUrl: string;
  title: string;
  autoPlay?: boolean;
  loop?: boolean;
}) {
  const [playing, setPlaying] = useState(Boolean(autoPlay));
  const [muted, setMuted] = useState(false);
  const videoId = useMemo(() => extractYouTubeId(youtubeUrl), [youtubeUrl]);

  const embedSrc = useMemo(() => {
    if (!videoId) return '';
    if (mediaMode === 'audio') {
      if (!playing) return '';
      const params = new URLSearchParams({
        autoplay: '1',
        loop: '1',
        playlist: videoId,
        controls: '0',
        modestbranding: '1',
        rel: '0',
        mute: muted ? '1' : '0',
      });
      return `https://www.youtube.com/embed/${videoId}?${params.toString()}`;
    }
    const params = new URLSearchParams({
      autoplay: autoPlay ? '1' : '0',
      loop: loop ? '1' : '0',
      rel: '0',
      modestbranding: '1',
    });
    if (loop) params.set('playlist', videoId);
    return `https://www.youtube.com/embed/${videoId}?${params.toString()}`;
  }, [videoId, mediaMode, playing, muted, autoPlay, loop]);

  if (!videoId) {
    return (
      <div className={styles.ytEmpty}>
        {mediaMode === 'audio' ? '🎵' : '🎬'} Paste a valid YouTube URL or 11-character video ID.
      </div>
    );
  }

  if (mediaMode === 'audio') {
    return (
      <div className={styles.ytAudioBar}>
        <div className={styles.ytAudioLeft}>
          <span className={`${styles.ytEqBadge} ${playing && !muted ? styles.ytEqActive : ''}`} aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <div>
            <div className={styles.ytTitle}>{title || 'Background Song'}</div>
            <div className={styles.ytMeta}>
              {playing ? (muted ? 'Muted • Repeat Loop' : 'Playing Song • Repeat Loop 🔁') : 'Paused • Audio-Only YouTube'}
            </div>
          </div>
        </div>
        <div className={styles.ytActions}>
          <button type="button" className={styles.primaryMiniBtn} onClick={() => setPlaying((p) => !p)}>
            {playing ? '⏸ Pause' : '▶ Play Song'}
          </button>
          {playing && (
            <button
              type="button"
              className={styles.ghostMiniBtn}
              aria-label={muted ? 'Unmute song' : 'Mute song'}
              onClick={() => setMuted((m) => !m)}
            >
              {muted ? '🔇' : '🔊'}
            </button>
          )}
        </div>
        {playing && embedSrc && (
          <iframe
            className={styles.ytHiddenFrame}
            src={embedSrc}
            title={`${title} audio player`}
            allow="autoplay; encrypted-media"
            aria-hidden="true"
            tabIndex={-1}
          />
        )}
      </div>
    );
  }

  return (
    <div className={styles.ytVideoCard}>
      <div className={styles.ytVideoTop}>
        <span className={styles.ytTitle}>🎬 {title || 'Celebration Video'}</span>
        {loop && <span className={styles.ytLoopChip}>🔁 Repeat On</span>}
      </div>
      <div className={styles.ytVideoWrap}>
        <iframe
          className={styles.ytVideoFrame}
          src={embedSrc}
          title={title || 'YouTube Video'}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    </div>
  );
}

function PageCanvasBuilder({
  themeMode = 'light',
  starterPreset = 'invitation',
  initialLanguages,
  customWidgets = [],
  customTemplates = [],
  onSavePage,
}: PageCanvasBuilderProps) {
  const widgetRegistry = useMemo(() => {
    const extras = Array.isArray(customWidgets) ? customWidgets : [];
    const seen = new Set(defaultWidgetRegistry.map((w) => w.type));
    return [...defaultWidgetRegistry, ...extras.filter((w) => w && w.type && !seen.has(w.type))];
  }, [customWidgets]);

  const templates = useMemo(() => {
    const extras = Array.isArray(customTemplates) ? customTemplates : [];
    const seen = new Set(defaultBaseTemplates.map((t) => t.id));
    return [...defaultBaseTemplates, ...extras.filter((t) => t && t.id && !seen.has(t.id))];
  }, [customTemplates]);

  const [languages, setLanguages] = useState<SmileyyfyLanguageOption[]>(() =>
    Array.isArray(initialLanguages) && initialLanguages.length > 0 ? initialLanguages : defaultLanguages
  );
  const defaultLanguage = languages[0]?.code || 'en';
  const [activeLang, setActiveLang] = useState<string>(defaultLanguage);
  const [showAddLang, setShowAddLang] = useState<boolean>(false);
  const [newLangCode, setNewLangCode] = useState<string>('');
  const [newLangLabel, setNewLangLabel] = useState<string>('');

  const [activePreset, setActivePreset] = useState<StarterPresetType>(starterPreset);
  const [activeCategory, setActiveCategory] = useState<'base' | 'style' | SmileyyfyWidgetCategory>('base');
  const [templateCategoryFilter, setTemplateCategoryFilter] = useState<'all' | TemplateCategoryType>('all');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(() =>
    getPresetTemplateId(starterPreset)
  );
  const [themeStyle, setThemeStyle] = useState<SmileyyfyThemeStyle>(() => {
    const initTpl = defaultBaseTemplates.find((t) => t.id === getPresetTemplateId(starterPreset));
    return {
      ...DEFAULT_THEME_STYLE,
      accentColor: initTpl?.defaultAccent || DEFAULT_THEME_STYLE.accentColor,
    };
  });

  const [blocks, setBlocks] = useState<SmileyyfyCanvasBlock[]>(() =>
    buildStarterBlocks(starterPreset, widgetRegistry)
  );
  const [selectedBlockId, setSelectedBlockId] = useState<string>(() => blocks[0]?.id || '');
  const [slideIndex, setSlideIndex] = useState<number>(0);
  const [previewMode, setPreviewMode] = useState<boolean>(false);
  const [viewportMode, setViewportMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [draggedWidgetType, setDraggedWidgetType] = useState<string>('');
  const [draggedBlockId, setDraggedBlockId] = useState<string>('');
  const [dropTargetIndex, setDropTargetIndex] = useState<number | null>(null);
  const [saveToast, setSaveToast] = useState<string>('');

  const [acceptedMap, setAcceptedMap] = useState<Record<string, boolean>>({});
  const [dodgeMap, setDodgeMap] = useState<Record<string, { count: number; top: number; left: number }>>({});
  const [rsvpSentMap, setRsvpSentMap] = useState<Record<string, string>>({});

  const activeTemplate = templates.find((t) => t.id === selectedTemplateId) || templates[0];
  const selectedBlock = blocks.find((b) => b.id === selectedBlockId) || null;
  const selectedDef = selectedBlock ? widgetRegistry.find((w) => w.type === selectedBlock.type) || null : null;
  const activeLangObj = languages.find((l) => l.code === activeLang) || languages[0];

  const filteredTemplates = useMemo(() => {
    if (templateCategoryFilter === 'all') return templates;
    return templates.filter((t) => t.category === templateCategoryFilter);
  }, [templates, templateCategoryFilter]);

  useEffect(() => {
    if (slideIndex >= blocks.length && blocks.length > 0) {
      setSlideIndex(blocks.length - 1);
    }
  }, [blocks.length, slideIndex]);

  const updateThemeStyle = (patch: Partial<SmileyyfyThemeStyle>) => {
    setThemeStyle((prev) => ({ ...prev, ...patch }));
  };

  const selectTemplate = (tpl: SmileyyfyBaseTemplate) => {
    setSelectedTemplateId(tpl.id);
    if (tpl.defaultAccent) {
      setThemeStyle((prev) => ({ ...prev, accentColor: tpl.defaultAccent! }));
    }
  };

  const getLocalizedString = (block: SmileyyfyCanvasBlock, key: string, fallback = ''): string => {
    if (activeLang !== defaultLanguage) {
      const translated = block.translations?.[activeLang]?.[key];
      if (typeof translated === 'string' && translated.trim() !== '') {
        return translated;
      }
    }
    const baseVal = block.data[key];
    return baseVal !== undefined && baseVal !== null ? String(baseVal) : fallback;
  };

  const addLanguage = (codeInput: string, labelInput: string) => {
    const cleanCode = codeInput.trim().toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 10);
    const cleanLabel = labelInput.trim() || cleanCode.toUpperCase();
    if (!cleanCode) return;
    if (!languages.some((l) => l.code === cleanCode)) {
      setLanguages((prev) => [...prev, { code: cleanCode, label: cleanLabel }]);
    }
    setActiveLang(cleanCode);
    setNewLangCode('');
    setNewLangLabel('');
    setShowAddLang(false);
  };

  const removeLanguage = (code: string) => {
    if (code === defaultLanguage || languages.length <= 1) return;
    setLanguages((prev) => prev.filter((l) => l.code !== code));
    if (activeLang === code) setActiveLang(defaultLanguage);
  };

  const addWidgetBlock = (widgetType: string, insertIndex?: number) => {
    const def = widgetRegistry.find((w) => w.type === widgetType);
    if (!def) return;
    const clonedTranslations: Record<string, Record<string, string>> = {};
    if (def.defaultTranslations) {
      Object.keys(def.defaultTranslations).forEach((lang) => {
        clonedTranslations[lang] = { ...def.defaultTranslations![lang] };
      });
    }
    const nextBlock: SmileyyfyCanvasBlock = {
      id: `blk_${def.type}_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      type: def.type,
      data: { ...def.defaultData },
      translations: clonedTranslations,
    };
    setBlocks((prev) => {
      if (typeof insertIndex === 'number' && insertIndex >= 0 && insertIndex <= prev.length) {
        const copy = [...prev];
        copy.splice(insertIndex, 0, nextBlock);
        return copy;
      }
      return [...prev, nextBlock];
    });
    setSelectedBlockId(nextBlock.id);
    if (themeStyle.viewStyle === 'story_slides') {
      setSlideIndex(blocks.length);
    }
  };

  const duplicateBlock = (id: string) => {
    setBlocks((prev) => {
      const idx = prev.findIndex((b) => b.id === id);
      if (idx < 0) return prev;
      const source = prev[idx];
      const clonedTranslations: Record<string, Record<string, string>> = {};
      if (source.translations) {
        Object.keys(source.translations).forEach((lang) => {
          clonedTranslations[lang] = { ...source.translations![lang] };
        });
      }
      const clone: SmileyyfyCanvasBlock = {
        id: `blk_${source.type}_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        type: source.type,
        data: { ...source.data },
        translations: clonedTranslations,
      };
      const copy = [...prev];
      copy.splice(idx + 1, 0, clone);
      setSelectedBlockId(clone.id);
      return copy;
    });
  };

  const moveBlock = (id: string, dir: -1 | 1) => {
    setBlocks((prev) => {
      const idx = prev.findIndex((b) => b.id === id);
      const target = idx + dir;
      if (idx < 0 || target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  };

  const reorderBlock = (sourceId: string, targetIndex: number) => {
    setBlocks((prev) => {
      const fromIdx = prev.findIndex((b) => b.id === sourceId);
      if (fromIdx < 0 || fromIdx === targetIndex) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(fromIdx, 1);
      copy.splice(targetIndex, 0, moved);
      return copy;
    });
  };

  const removeBlock = (id: string) => {
    setBlocks((prev) => prev.filter((b) => b.id !== id));
    if (selectedBlockId === id) setSelectedBlockId('');
  };

  const updateBlockField = (
    blockId: string,
    field: SmileyyfyWidgetField,
    value: string | boolean
  ) => {
    const localized = activeLang !== defaultLanguage && isFieldTranslatable(field) && typeof value === 'string';
    setBlocks((prev) =>
      prev.map((b) => {
        if (b.id !== blockId) return b;
        if (localized) {
          return {
            ...b,
            translations: {
              ...(b.translations || {}),
              [activeLang]: {
                ...(b.translations?.[activeLang] || {}),
                [field.key]: value,
              },
            },
          };
        }
        return { ...b, data: { ...b.data, [field.key]: value } };
      })
    );
  };

  const handleCanvasDrop = (e: React.DragEvent, targetIndex?: number) => {
    e.preventDefault();
    const newType = e.dataTransfer.getData('text/smileyyfy-widget') || draggedWidgetType;
    const movingId = e.dataTransfer.getData('text/smileyyfy-block') || draggedBlockId;
    if (newType) {
      addWidgetBlock(newType, targetIndex);
    } else if (movingId && typeof targetIndex === 'number') {
      reorderBlock(movingId, targetIndex);
    }
    setDraggedWidgetType('');
    setDraggedBlockId('');
    setDropTargetIndex(null);
  };

  const handleSave = () => {
    onSavePage?.({
      templateId: activeTemplate.id,
      defaultLanguage,
      languages,
      blocks,
      themeStyle,
    });
    setSaveToast(
      `Page saved (${blocks.length} blocks • ${themeStyle.viewStyle.replace('_', ' ')} • ${languages.length} lang${languages.length > 1 ? 's' : ''})!`
    );
    window.setTimeout(() => setSaveToast(''), 2600);
  };

  const loadPreset = (preset: StarterPresetType) => {
    const next = buildStarterBlocks(preset, widgetRegistry);
    const tplId = getPresetTemplateId(preset);
    const matchedTpl = templates.find((t) => t.id === tplId);
    setActivePreset(preset);
    setBlocks(next);
    setSelectedTemplateId(tplId);
    if (matchedTpl?.defaultAccent) {
      setThemeStyle((prev) => ({ ...prev, accentColor: matchedTpl.defaultAccent! }));
    }
    setSelectedBlockId(next[0]?.id || '');
    setSlideIndex(0);
  };

  const renderBlockContent = (block: SmileyyfyCanvasBlock) => {
    const d = block.data;

    if (block.type === 'text_banner') {
      return (
        <div className={styles.cardHero}>
          <div className={styles.ornament}>✦ ❀ ✦</div>
          <h2 className={styles.heroNames}>{getLocalizedString(block, 'heading', 'Celebration Title')}</h2>
          <p className={styles.heroSub}>{getLocalizedString(block, 'subtext', '')}</p>
        </div>
      );
    }

    if (block.type === 'story_paragraph') {
      return (
        <div className={styles.letterBox}>
          <div className={styles.letterGreeting}>{getLocalizedString(block, 'title', 'Our Story')}</div>
          <p className={styles.letterBody}>{getLocalizedString(block, 'body', '')}</p>
        </div>
      );
    }

    if (block.type === 'rich_quote') {
      return (
        <blockquote className={styles.quoteCard}>
          <p className={styles.quoteText}>{getLocalizedString(block, 'quote', '')}</p>
          <footer className={styles.quoteAuthor}>— {getLocalizedString(block, 'author', '')}</footer>
        </blockquote>
      );
    }

    if (block.type === 'milestone_timeline') {
      const steps = [
        { title: getLocalizedString(block, 'step1Title'), note: getLocalizedString(block, 'step1Note') },
        { title: getLocalizedString(block, 'step2Title'), note: getLocalizedString(block, 'step2Note') },
        { title: getLocalizedString(block, 'step3Title'), note: getLocalizedString(block, 'step3Note') },
      ].filter((s) => s.title || s.note);
      return (
        <div className={styles.timelineWrap}>
          {steps.map((step, i) => (
            <div key={i} className={styles.timelineRow}>
              <span className={styles.timelineDot}>{i + 1}</span>
              <div>
                <div className={styles.timelineTitle}>{step.title}</div>
                <div className={styles.timelineNote}>{step.note}</div>
              </div>
            </div>
          ))}
        </div>
      );
    }

    if (block.type === 'hero_header') {
      return (
        <div className={styles.cardHero}>
          <span className={styles.heroBadge}>{getLocalizedString(block, 'badge', 'INVITATION')}</span>
          <h2 className={styles.heroNames}>{getLocalizedString(block, 'names', 'Your Names')}</h2>
          <p className={styles.heroSub}>{getLocalizedString(block, 'subtitle', '')}</p>
        </div>
      );
    }

    if (block.type === 'event_details') {
      return (
        <div className={styles.detailCard}>
          <div className={styles.detailCell}>
            <span className={styles.detailLbl}>DATE</span>
            <strong>📅 {String(d.date || 'TBD')}</strong>
          </div>
          <div className={styles.detailCell}>
            <span className={styles.detailLbl}>TIME</span>
            <strong>⏰ {getLocalizedString(block, 'time', 'TBD')}</strong>
          </div>
          <div className={styles.detailCellWide}>
            <span className={styles.detailLbl}>VENUE</span>
            <strong>📍 {getLocalizedString(block, 'venue', 'Location TBD')}</strong>
          </div>
        </div>
      );
    }

    if (block.type === 'countdown_timer') {
      return (
        <CountdownBlockView
          label={getLocalizedString(block, 'label', 'Countdown')}
          targetDate={String(d.targetDate || '')}
        />
      );
    }

    if (block.type === 'dress_code_card') {
      return (
        <div className={styles.dressBox}>
          <span className={styles.heroBadge}>👗 DRESS CODE</span>
          <div className={styles.dressTheme}>{getLocalizedString(block, 'dressCode', 'Festive Attire')}</div>
          <p className={styles.heroSub}>{getLocalizedString(block, 'note', '')}</p>
        </div>
      );
    }

    if (block.type === 'rsvp_card') {
      const sent = rsvpSentMap[block.id];
      return (
        <div className={styles.rsvpBox}>
          <h3 className={styles.blockHeading}>📋 {getLocalizedString(block, 'heading', 'Will You Join Us?')}</h3>
          {sent ? (
            <div className={styles.rsvpDone}>✅ Thanks, {sent}! Your RSVP is recorded.</div>
          ) : (
            <form
              className={styles.rsvpInlineForm}
              onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const guest = String(formData.get('guestName') || 'Guest').trim();
                setRsvpSentMap((prev) => ({ ...prev, [block.id]: guest || 'Guest' }));
              }}
            >
              <input name="guestName" type="text" required placeholder="Your name" />
              {Boolean(d.allowPlusOne) && <input name="party" type="number" min={1} max={6} defaultValue={1} />}
              <button type="submit" className={styles.primaryMiniBtn}>
                {getLocalizedString(block, 'buttonLabel', 'Confirm RSVP')}
              </button>
            </form>
          )}
        </div>
      );
    }

    if (block.type === 'love_letter') {
      return (
        <div className={styles.letterBox}>
          <div className={styles.letterGreeting}>{getLocalizedString(block, 'greeting', 'Dear You,')}</div>
          <p className={styles.letterBody}>{getLocalizedString(block, 'body', '')}</p>
          <div className={styles.letterSig}>— {getLocalizedString(block, 'signature', 'Forever Yours')}</div>
        </div>
      );
    }

    if (block.type === 'photo_polaroids') {
      const items = [
        { url: String(d.photoOneUrl || ''), cap: getLocalizedString(block, 'captionOne', 'Memory 1'), icon: '💑', rot: -2.5 },
        { url: String(d.photoTwoUrl || ''), cap: getLocalizedString(block, 'captionTwo', 'Memory 2'), icon: '💍', rot: 2.5 },
      ];
      return (
        <div className={styles.polaroidStrip}>
          {items.map((p, i) => (
            <figure key={i} className={styles.polaroid} style={{ transform: `rotate(${p.rot}deg)` }}>
              {p.url ? (
                <img src={p.url} alt={p.cap} className={styles.polaroidImg} />
              ) : (
                <div className={styles.polaroidStub}>{p.icon}</div>
              )}
              <figcaption className={styles.polaroidCap}>{p.cap}</figcaption>
            </figure>
          ))}
        </div>
      );
    }

    if (block.type === 'flying_proposal') {
      const isAccepted = Boolean(acceptedMap[block.id]);
      const dodge = dodgeMap[block.id] || { count: 0, top: 50, left: 68 };
      const flyNo = () => {
        setDodgeMap((prev) => ({
          ...prev,
          [block.id]: {
            count: (prev[block.id]?.count || 0) + 1,
            top: 18 + Math.floor(Math.random() * 64),
            left: 14 + Math.floor(Math.random() * 70),
          },
        }));
      };
      return (
        <div className={styles.proposalBox}>
          <h3 className={styles.proposalQ}>
            {isAccepted
              ? getLocalizedString(block, 'acceptedText', 'YAY!! 💍💖')
              : getLocalizedString(block, 'question', 'Will You Marry Me?')}
          </h3>
          {isAccepted ? (
            <button
              type="button"
              className={styles.ghostMiniBtn}
              onClick={() => setAcceptedMap((prev) => ({ ...prev, [block.id]: false }))}
            >
              ↺ Replay
            </button>
          ) : (
            <div className={styles.flyingArena}>
              <button
                type="button"
                className={styles.yesMiniBtn}
                style={{ transform: `scale(${Math.min(1.35, 1 + dodge.count * 0.07)})` }}
                onClick={() => setAcceptedMap((prev) => ({ ...prev, [block.id]: true }))}
              >
                {getLocalizedString(block, 'yesLabel', 'Yes! 💖')}
              </button>
              <button
                type="button"
                className={styles.noMiniBtn}
                style={
                  dodge.count > 0
                    ? { position: 'absolute', top: `${dodge.top}%`, left: `${dodge.left}%`, transform: 'translate(-50%, -50%)' }
                    : undefined
                }
                onMouseEnter={flyNo}
                onPointerDown={(e) => {
                  e.preventDefault();
                  flyNo();
                }}
                onClick={flyNo}
              >
                {dodge.count === 0
                  ? getLocalizedString(block, 'noLabel', 'No 🙈')
                  : NO_PROMPTS[dodge.count % NO_PROMPTS.length]}
              </button>
            </div>
          )}
        </div>
      );
    }

    if (
      block.type === 'cartoon_scene_anim' ||
      block.type === 'couple_hands_anim' ||
      block.type === 'baby_walk_anim' ||
      block.type === 'story_sprite_anim'
    ) {
      const sceneVal = String(d.scene || 'cartoon_couple') as StorySpriteScene;
      return (
        <InlineStorySprite
          scene={sceneVal}
          caption={getLocalizedString(block, 'caption', '')}
          leftEmoji={String(d.leftEmoji || '🤵')}
          rightEmoji={String(d.rightEmoji || '👰')}
          spriteSheetUrl={String(d.spriteSheetUrl || '')}
        />
      );
    }

    if (block.type === 'youtube_audio') {
      return (
        <InlineYouTubePlayer
          mediaMode="audio"
          youtubeUrl={String(d.youtubeUrl || '')}
          title={getLocalizedString(block, 'title', 'Background Song')}
          autoPlay={Boolean(d.autoPlay)}
          loop
        />
      );
    }

    if (block.type === 'youtube_video') {
      return (
        <InlineYouTubePlayer
          mediaMode="video"
          youtubeUrl={String(d.youtubeUrl || '')}
          title={getLocalizedString(block, 'title', 'Our Story Video')}
          autoPlay={false}
          loop={Boolean(d.loop)}
        />
      );
    }

    const def = widgetRegistry.find((w) => w.type === block.type);
    return (
      <div className={styles.customFallback}>
        <strong>
          {def?.icon || '🧩'} {def?.name || block.type}
        </strong>
        <p>
          {Object.keys(d)
            .map((k) => getLocalizedString(block, k))
            .filter(Boolean)
            .join(' • ')}
        </p>
      </div>
    );
  };

  const glyphs = FLOATING_GLYPHS[activeTemplate.floatingStyle] || FLOATING_GLYPHS.hearts;
  const floaterCount =
    themeStyle.motionIntensity === 'off' ? 0 : themeStyle.motionIntensity === 'gentle' ? 6 : 16;

  const displayedBlocks =
    themeStyle.viewStyle === 'story_slides' && blocks.length > 0
      ? [blocks[Math.min(slideIndex, blocks.length - 1)]]
      : blocks;

  return (
    <div
      className={`${styles.studio} ${styles[`mode_${themeMode}`] || styles.mode_light}`}
      style={{ '--sm-accent': themeStyle.accentColor } as React.CSSProperties}
    >
      <div className={styles.topBar}>
        <div className={styles.topLeft}>
          <span className={styles.studioTitle}>🎨 Smileyyfy Page Canvas Builder</span>
          <div className={styles.presetBtns}>
            {PRESET_OPTIONS.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`${styles.miniPill} ${activePreset === p.id ? styles.activeMiniPill : ''}`}
                onClick={() => loadPreset(p.id)}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.topRight}>
          <div className={styles.viewportGroup} role="group" aria-label="Presentation view mode">
            {(
              [
                { id: 'scroll', label: '📜 Scroll' },
                { id: 'story_slides', label: '🃏 Slides' },
                { id: 'poster', label: '🖼️ Poster' },
              ] as const
            ).map((vm) => (
              <button
                key={vm.id}
                type="button"
                className={`${styles.vpBtn} ${themeStyle.viewStyle === vm.id ? styles.activeVpBtn : ''}`}
                onClick={() => updateThemeStyle({ viewStyle: vm.id })}
              >
                {vm.label}
              </button>
            ))}
          </div>

          <div className={styles.viewportGroup} role="group" aria-label="Canvas viewport width">
            <button
              type="button"
              className={`${styles.vpBtn} ${viewportMode === 'desktop' ? styles.activeVpBtn : ''}`}
              onClick={() => setViewportMode('desktop')}
            >
              🖥️
            </button>
            <button
              type="button"
              className={`${styles.vpBtn} ${viewportMode === 'tablet' ? styles.activeVpBtn : ''}`}
              onClick={() => setViewportMode('tablet')}
            >
              📱
            </button>
            <button
              type="button"
              className={`${styles.vpBtn} ${viewportMode === 'mobile' ? styles.activeVpBtn : ''}`}
              onClick={() => setViewportMode('mobile')}
            >
              📲
            </button>
          </div>

          <button
            type="button"
            className={`${styles.miniPill} ${previewMode ? styles.activeMiniPill : ''}`}
            onClick={() => setPreviewMode((p) => !p)}
          >
            {previewMode ? '✏️ Editor' : '👁️ Preview'}
          </button>
          <button type="button" className={styles.saveBtn} onClick={handleSave}>
            ✨ Save Page
          </button>
        </div>
      </div>

      <div className={styles.langBar} aria-label="Page languages">
        <div className={styles.langList}>
          <span className={styles.langTitle}>🌐 Languages:</span>
          {languages.map((lang) => (
            <div
              key={lang.code}
              className={`${styles.langChip} ${activeLang === lang.code ? styles.activeLangChip : ''}`}
            >
              <button
                type="button"
                className={styles.langSelectBtn}
                onClick={() => setActiveLang(lang.code)}
              >
                {lang.label} <small>({lang.code})</small>
              </button>
              {!previewMode && lang.code !== defaultLanguage && (
                <button
                  type="button"
                  className={styles.langRemoveBtn}
                  aria-label={`Remove ${lang.label}`}
                  onClick={() => removeLanguage(lang.code)}
                >
                  ✕
                </button>
              )}
            </div>
          ))}
          {!previewMode && (
            <button
              type="button"
              className={styles.addLangBtn}
              onClick={() => setShowAddLang((s) => !s)}
            >
              {showAddLang ? 'Close' : '+ Add Language'}
            </button>
          )}
        </div>

        {!previewMode && showAddLang && (
          <div className={styles.addLangPanel}>
            <div className={styles.quickLangRow}>
              {suggestedLanguages.filter((s) => !languages.some((l) => l.code === s.code)).map((s) => (
                <button
                  key={s.code}
                  type="button"
                  className={styles.quickLangChip}
                  onClick={() => addLanguage(s.code, s.label)}
                >
                  + {s.label} ({s.code})
                </button>
              ))}
            </div>
            <form
              className={styles.customLangForm}
              onSubmit={(e) => {
                e.preventDefault();
                addLanguage(newLangCode, newLangLabel);
              }}
            >
              <input
                type="text"
                placeholder="Code (e.g. de, ja)"
                value={newLangCode}
                onChange={(e) => setNewLangCode(e.target.value)}
                required
              />
              <input
                type="text"
                placeholder="Language Name (e.g. Deutsch)"
                value={newLangLabel}
                onChange={(e) => setNewLangLabel(e.target.value)}
                required
              />
              <button type="submit" className={styles.primaryMiniBtn}>
                Add
              </button>
            </form>
          </div>
        )}
      </div>

      {saveToast && (
        <div className={styles.toast} role="status">
          {saveToast}
        </div>
      )}

      <div className={`${styles.workspace} ${previewMode ? styles.previewOnlyGrid : ''}`}>
        {!previewMode && (
          <aside className={styles.palette} aria-label="Theme, style and widget palette">
            <div className={styles.catTabs}>
              {(
                [
                  { id: 'base', label: `🎨 Themes (${templates.length})` },
                  { id: 'style', label: '🎛️ Customize' },
                  { id: 'text', label: '✍️ Text' },
                  { id: 'invitation', label: '💌 Invite' },
                  { id: 'proposal', label: '💖 Proposal' },
                  { id: 'animate', label: '🎭 Cartoon' },
                  { id: 'media', label: '🎵 Media' },
                ] as const
              ).map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={`${styles.catBtn} ${activeCategory === cat.id ? styles.activeCat : ''}`}
                  onClick={() => setActiveCategory(cat.id)}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {activeCategory === 'base' ? (
              <>
                <div className={styles.tplCatRow}>
                  {TEMPLATE_CATEGORIES.map((tc) => (
                    <button
                      key={tc.id}
                      type="button"
                      className={`${styles.tplCatPill} ${templateCategoryFilter === tc.id ? styles.activeTplCat : ''}`}
                      onClick={() => setTemplateCategoryFilter(tc.id)}
                    >
                      {tc.label}
                    </button>
                  ))}
                </div>
                <div className={styles.paletteList}>
                  {filteredTemplates.map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      className={`${styles.tplCard} ${selectedTemplateId === tpl.id ? styles.activeTpl : ''}`}
                      onClick={() => selectTemplate(tpl)}
                    >
                      <div className={styles.tplTop}>
                        <strong>{tpl.name}</strong>
                        <span>{tpl.badge}</span>
                      </div>
                      <p>{tpl.description}</p>
                    </button>
                  ))}
                </div>
              </>
            ) : activeCategory === 'style' ? (
              <div className={styles.customizerPanel}>
                <div className={styles.custGroup}>
                  <span className={styles.custLabel}>Typography Style</span>
                  <div className={styles.custGrid2}>
                    {(
                      [
                        { id: 'classic', label: 'Classic Serif' },
                        { id: 'modern', label: 'Modern Sans' },
                        { id: 'editorial', label: 'Editorial' },
                        { id: 'playful', label: 'Playful' },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        className={`${styles.custBtn} ${themeStyle.fontStyle === f.id ? styles.activeCustBtn : ''}`}
                        onClick={() => updateThemeStyle({ fontStyle: f.id })}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className={styles.custGroup}>
                  <span className={styles.custLabel}>Accent Color</span>
                  <div className={styles.swatchRow}>
                    {ACCENT_SWATCHES.map((sw) => (
                      <button
                        key={sw.hex}
                        type="button"
                        aria-label={sw.label}
                        title={sw.label}
                        className={`${styles.swatchDot} ${themeStyle.accentColor === sw.hex ? styles.activeSwatch : ''}`}
                        style={{ backgroundColor: sw.hex }}
                        onClick={() => updateThemeStyle({ accentColor: sw.hex })}
                      />
                    ))}
                    <input
                      type="color"
                      aria-label="Custom accent color"
                      className={styles.colorInput}
                      value={themeStyle.accentColor}
                      onChange={(e) => updateThemeStyle({ accentColor: e.target.value })}
                    />
                  </div>
                </div>

                <div className={styles.custGroup}>
                  <span className={styles.custLabel}>Block Card Surface</span>
                  <div className={styles.custGrid2}>
                    {(
                      [
                        { id: 'glass', label: 'Frosted Glass' },
                        { id: 'solid', label: 'Crisp Solid' },
                        { id: 'bordered', label: 'Framed' },
                        { id: 'minimal', label: 'Minimal' },
                      ] as const
                    ).map((cs) => (
                      <button
                        key={cs.id}
                        type="button"
                        className={`${styles.custBtn} ${themeStyle.cardStyle === cs.id ? styles.activeCustBtn : ''}`}
                        onClick={() => updateThemeStyle({ cardStyle: cs.id })}
                      >
                        {cs.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className={styles.custGroup}>
                  <span className={styles.custLabel}>Ambient Motion</span>
                  <div className={styles.custGrid3}>
                    {(['off', 'gentle', 'festive'] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        className={`${styles.custBtn} ${themeStyle.motionIntensity === m ? styles.activeCustBtn : ''}`}
                        onClick={() => updateThemeStyle({ motionIntensity: m })}
                      >
                        {m.charAt(0).toUpperCase() + m.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>

                <div className={styles.custGroup}>
                  <span className={styles.custLabel}>Background Pattern</span>
                  <div className={styles.custGrid2}>
                    {(
                      [
                        { id: 'none', label: 'Clean' },
                        { id: 'dots', label: 'Polka Dots' },
                        { id: 'grid', label: 'Soft Grid' },
                        { id: 'glow', label: 'Halo Glow' },
                      ] as const
                    ).map((pt) => (
                      <button
                        key={pt.id}
                        type="button"
                        className={`${styles.custBtn} ${themeStyle.patternOverlay === pt.id ? styles.activeCustBtn : ''}`}
                        onClick={() => updateThemeStyle({ patternOverlay: pt.id })}
                      >
                        {pt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className={styles.paletteList}>
                {widgetRegistry
                  .filter((w) => w.category === activeCategory)
                  .map((widget) => (
                    <div
                      key={widget.type}
                      draggable
                      onDragStart={(e) => {
                        setDraggedWidgetType(widget.type);
                        e.dataTransfer.setData('text/smileyyfy-widget', widget.type);
                      }}
                      onDragEnd={() => {
                        setDraggedWidgetType('');
                        setDropTargetIndex(null);
                      }}
                      className={styles.widgetTile}
                    >
                      <div className={styles.widgetTileTop}>
                        <span>
                          {widget.icon} <strong>{widget.name}</strong>
                        </span>
                        <button
                          type="button"
                          className={styles.addBtn}
                          onClick={() => addWidgetBlock(widget.type)}
                        >
                          + Add
                        </button>
                      </div>
                      <p className={styles.widgetSummary}>{widget.summary}</p>
                    </div>
                  ))}
              </div>
            )}
          </aside>
        )}

        <main
          className={[
            styles.canvas,
            styles[`surf_${activeTemplate.surfaceKey}`] || styles.surf_blush,
            styles[`font_${themeStyle.fontStyle}`] || styles.font_classic,
            styles[`pat_${themeStyle.patternOverlay}`] || '',
            themeStyle.viewStyle === 'poster' ? styles.viewPoster : '',
            viewportMode === 'mobile'
              ? styles.canvasMobile
              : viewportMode === 'tablet'
              ? styles.canvasTablet
              : '',
          ]
            .filter(Boolean)
            .join(' ')}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => handleCanvasDrop(e)}
        >
          {floaterCount > 0 && (
            <div className={styles.floatingLayer} aria-hidden="true">
              {Array.from({ length: floaterCount }, (_, i) => (
                <span
                  key={`${activeTemplate.id}-${i}`}
                  className={styles.floater}
                  style={{
                    left: `${(i * 31 + 7) % 92}%`,
                    animationDelay: `${(i % 6) * 0.6}s`,
                    animationDuration: `${4.2 + (i % 4)}s`,
                  }}
                >
                  {glyphs[i % glyphs.length]}
                </span>
              ))}
            </div>
          )}

          <div className={`${styles.canvasStack} ${themeStyle.viewStyle === 'poster' ? styles.posterInner : ''}`}>
            {themeStyle.viewStyle === 'story_slides' && blocks.length > 0 && (
              <div className={styles.slideNavBar}>
                <button
                  type="button"
                  className={styles.slideBtn}
                  disabled={slideIndex <= 0}
                  onClick={() => setSlideIndex((i) => Math.max(0, i - 1))}
                >
                  ← Prev
                </button>
                <div className={styles.slideDots}>
                  {blocks.map((b, idx) => (
                    <button
                      key={b.id}
                      type="button"
                      aria-label={`Slide ${idx + 1}`}
                      className={`${styles.slideDot} ${idx === slideIndex ? styles.activeSlideDot : ''}`}
                      onClick={() => {
                        setSlideIndex(idx);
                        if (!previewMode) setSelectedBlockId(b.id);
                      }}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  className={styles.slideBtn}
                  disabled={slideIndex >= blocks.length - 1}
                  onClick={() => setSlideIndex((i) => Math.min(blocks.length - 1, i + 1))}
                >
                  Next →
                </button>
              </div>
            )}

            {blocks.length === 0 ? (
              <div className={styles.dropHint}>
                Drag a widget from the left palette or click <strong>+ Add</strong> to start building your page.
              </div>
            ) : (
              displayedBlocks.map((block) => {
                const index = blocks.findIndex((b) => b.id === block.id);
                const isSelected = !previewMode && selectedBlockId === block.id;
                const isDropHere = !previewMode && dropTargetIndex === index;
                const def = widgetRegistry.find((w) => w.type === block.type);
                return (
                  <div
                    key={block.id}
                    draggable={!previewMode}
                    onDragStart={(e) => {
                      setDraggedBlockId(block.id);
                      e.dataTransfer.setData('text/smileyyfy-block', block.id);
                    }}
                    onDragEnd={() => {
                      setDraggedBlockId('');
                      setDropTargetIndex(null);
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDropTargetIndex(index);
                    }}
                    onDrop={(e) => {
                      e.stopPropagation();
                      handleCanvasDrop(e, index);
                    }}
                    onClick={() => {
                      if (!previewMode) setSelectedBlockId(block.id);
                    }}
                    className={[
                      styles.blockShell,
                      styles[`card_${themeStyle.cardStyle}`] || styles.card_glass,
                      isSelected ? styles.selectedBlock : '',
                      isDropHere ? styles.dropActive : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                  >
                    {!previewMode && (
                      <div className={styles.blockChrome}>
                        <span className={styles.dragHandle}>
                          ⋮⋮ {def?.icon} {def?.name || block.type}
                        </span>
                        <div className={styles.blockBtns}>
                          <button
                            type="button"
                            aria-label="Move up"
                            onClick={(e) => {
                              e.stopPropagation();
                              moveBlock(block.id, -1);
                            }}
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            aria-label="Move down"
                            onClick={(e) => {
                              e.stopPropagation();
                              moveBlock(block.id, 1);
                            }}
                          >
                            ↓
                          </button>
                          <button
                            type="button"
                            aria-label="Duplicate widget"
                            onClick={(e) => {
                              e.stopPropagation();
                              duplicateBlock(block.id);
                            }}
                          >
                            ⧉
                          </button>
                          <button
                            type="button"
                            aria-label="Remove widget"
                            onClick={(e) => {
                              e.stopPropagation();
                              removeBlock(block.id);
                            }}
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                    )}
                    {renderBlockContent(block)}
                  </div>
                );
              })
            )}
          </div>
        </main>

        {!previewMode && (
          <aside className={styles.inspector} aria-label="Focused widget editor">
            <div className={styles.inspHeader}>
              <h3 className={styles.inspTitle}>⚙️ Quick Edit</h3>
              <span className={styles.langPillMini}>
                🌐 {activeLangObj?.label || activeLang}
              </span>
            </div>

            {selectedBlock && selectedDef ? (
              <div className={styles.inspFields}>
                <div className={styles.inspBadge}>
                  {selectedDef.icon} {selectedDef.name}
                </div>
                {activeLang !== defaultLanguage && (
                  <div className={styles.langHint}>
                    Editing <strong>{activeLangObj?.label}</strong> text. Blank fields fall back to {languages[0]?.label}.
                  </div>
                )}
                {selectedDef.fields.map((field) => {
                  const translatable = isFieldTranslatable(field);
                  const isLocalizedEdit = activeLang !== defaultLanguage && translatable;
                  const val = isLocalizedEdit
                    ? selectedBlock.translations?.[activeLang]?.[field.key] ?? ''
                    : selectedBlock.data[field.key];
                  const fallbackPlaceholder = isLocalizedEdit
                    ? String(selectedBlock.data[field.key] || field.placeholder || '')
                    : field.placeholder;

                  if (field.type === 'boolean') {
                    return (
                      <label key={field.key} className={styles.checkField}>
                        <input
                          type="checkbox"
                          checked={Boolean(val)}
                          onChange={(e) => updateBlockField(selectedBlock.id, field, e.target.checked)}
                        />
                        <span>{field.label}</span>
                      </label>
                    );
                  }
                  if (field.type === 'select' && Array.isArray(field.options)) {
                    return (
                      <label key={field.key} className={styles.textField}>
                        <span>{field.label}</span>
                        <select
                          value={String(val || '')}
                          onChange={(e) => updateBlockField(selectedBlock.id, field, e.target.value)}
                        >
                          {field.options.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </label>
                    );
                  }
                  if (field.type === 'textarea') {
                    return (
                      <label key={field.key} className={styles.textField}>
                        <span>
                          {field.label} {isLocalizedEdit && <em>({activeLang})</em>}
                        </span>
                        <textarea
                          rows={3}
                          value={String(val || '')}
                          placeholder={fallbackPlaceholder}
                          onChange={(e) => updateBlockField(selectedBlock.id, field, e.target.value)}
                        />
                      </label>
                    );
                  }
                  return (
                    <label key={field.key} className={styles.textField}>
                      <span>
                        {field.label} {isLocalizedEdit && <em>({activeLang})</em>}
                      </span>
                      <input
                        type={field.type === 'date' ? 'date' : field.type === 'url' ? 'url' : 'text'}
                        value={String(val || '')}
                        placeholder={fallbackPlaceholder}
                        onChange={(e) => updateBlockField(selectedBlock.id, field, e.target.value)}
                      />
                    </label>
                  );
                })}
              </div>
            ) : (
              <p className={styles.inspEmpty}>Click any widget on the canvas to edit its text, language content, link, or animation.</p>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}

export default PageCanvasBuilder;
