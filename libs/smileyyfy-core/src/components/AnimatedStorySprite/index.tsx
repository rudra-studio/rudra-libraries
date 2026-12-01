import React, { useEffect, useState } from 'react';
import type StorySpriteScene from '../../utils/StorySpriteScene';
import styles from './styles.module.scss';

interface AnimatedStorySpriteProps {
  /** @select|light|dark */
  themeMode?: 'light' | 'dark';
  /** @select|cartoon_couple|cartoon_proposal|cartoon_mandap|cartoon_birthday|cartoon_baby|couple_hands|baby_walk|ring_sparkle|dancing_hearts|cake_celebration|custom_sprite */
  scene?: StorySpriteScene;
  /** @translate */
  caption?: string;
  /** @type|string */
  leftEmoji?: string;
  /** @type|string */
  rightEmoji?: string;
  /** @type|string */
  spriteSheetUrl?: string;
}

function CartoonStageSvg({ scene }: { scene: StorySpriteScene }) {
  if (scene === 'cartoon_couple') {
    return (
      <svg viewBox="0 0 280 120" className={styles.cartoonSvg} aria-hidden="true">
        <defs>
          <radialGradient id="asSkinA" cx="40%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#ffedd5" />
            <stop offset="100%" stopColor="#fdba74" />
          </radialGradient>
          <linearGradient id="asHeartG" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fb7185" />
            <stop offset="100%" stopColor="#e11d48" />
          </linearGradient>
        </defs>
        <ellipse cx="90" cy="106" rx="26" ry="5" fill="rgba(15,23,42,0.16)" />
        <ellipse cx="190" cy="106" rx="26" ry="5" fill="rgba(15,23,42,0.16)" />
        <g className={styles.chibiLeft}>
          <rect x="74" y="68" width="32" height="32" rx="14" fill="#3b82f6" />
          <circle cx="90" cy="48" r="22" fill="url(#asSkinA)" stroke="#fff7ed" strokeWidth="2" />
          <path d="M70 43 C74 24, 106 24, 110 43 C102 35, 78 35, 70 43 Z" fill="#1e293b" />
          <circle cx="83" cy="49" r="2.8" fill="#1e293b" />
          <circle cx="97" cy="49" r="2.8" fill="#1e293b" />
          <ellipse cx="77" cy="54" rx="4" ry="2.4" fill="#fb7185" opacity="0.6" />
          <ellipse cx="103" cy="54" rx="4" ry="2.4" fill="#fb7185" opacity="0.6" />
          <path d="M85 57 Q90 62 95 57" stroke="#7c2d12" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        </g>
        <g className={styles.chibiRight}>
          <path d="M174 68 L206 68 L212 100 L168 100 Z" fill="#ec4899" />
          <circle cx="190" cy="48" r="22" fill="url(#asSkinA)" stroke="#fff7ed" strokeWidth="2" />
          <path d="M167 47 C168 22, 212 22, 213 47 C210 34, 170 34, 167 47 Z" fill="#312e81" />
          <circle cx="183" cy="49" r="2.8" fill="#1e293b" />
          <circle cx="197" cy="49" r="2.8" fill="#1e293b" />
          <ellipse cx="177" cy="54" rx="4" ry="2.4" fill="#fb7185" opacity="0.65" />
          <ellipse cx="203" cy="54" rx="4" ry="2.4" fill="#fb7185" opacity="0.65" />
          <path d="M185 57 Q190 62 195 57" stroke="#7c2d12" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        </g>
        <g className={styles.cartoonHeartPulse}>
          <path d="M140 52 C140 44, 128 40, 125 49 C122 57, 140 69, 140 69 C140 69, 158 57, 155 49 C152 40, 140 44, 140 52 Z" fill="url(#asHeartG)" />
          <circle cx="140" cy="24" r="3" fill="#f59e0b" />
          <circle cx="122" cy="30" r="2.2" fill="#ec4899" />
          <circle cx="158" cy="30" r="2.2" fill="#ec4899" />
        </g>
      </svg>
    );
  }

  if (scene === 'cartoon_proposal') {
    return (
      <svg viewBox="0 0 280 120" className={styles.cartoonSvg} aria-hidden="true">
        <defs>
          <radialGradient id="asSkinP" cx="40%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#ffedd5" />
            <stop offset="100%" stopColor="#fdba74" />
          </radialGradient>
        </defs>
        <ellipse cx="88" cy="108" rx="28" ry="5" fill="rgba(15,23,42,0.16)" />
        <ellipse cx="192" cy="108" rx="26" ry="5" fill="rgba(15,23,42,0.16)" />
        <g className={styles.chibiKneel}>
          <rect x="74" y="76" width="28" height="26" rx="10" fill="#6366f1" />
          <circle cx="88" cy="56" r="20" fill="url(#asSkinP)" stroke="#fff" strokeWidth="2" />
          <path d="M70 50 C74 34, 102 34, 106 50 Z" fill="#1e293b" />
          <circle cx="83" cy="56" r="2.5" fill="#1e293b" />
          <circle cx="95" cy="56" r="2.5" fill="#1e293b" />
          <path d="M84 64 Q89 68 94 64" stroke="#7c2d12" strokeWidth="2" strokeLinecap="round" fill="none" />
          <circle cx="124" cy="64" r="8" fill="none" stroke="#f59e0b" strokeWidth="3.5" />
          <polygon points="124,49 130,56 124,61 118,56" fill="#38bdf8" stroke="#fff" strokeWidth="1" />
        </g>
        <g className={styles.chibiJump}>
          <path d="M176 68 L208 68 L214 100 L170 100 Z" fill="#f43f5e" />
          <circle cx="192" cy="48" r="21" fill="url(#asSkinP)" stroke="#fff" strokeWidth="2" />
          <path d="M170 46 C172 22, 212 22, 214 46 Z" fill="#4c1d95" />
          <text x="180" y="52" fontSize="9">💖</text>
          <text x="193" y="52" fontSize="9">💖</text>
          <path d="M187 58 Q192 64 197 58" stroke="#7c2d12" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        </g>
        <g className={styles.cartoonSparkle}>
          <text x="134" y="34" fontSize="16">✨</text>
          <text x="150" y="26" fontSize="14">💘</text>
        </g>
      </svg>
    );
  }

  if (scene === 'cartoon_mandap') {
    return (
      <svg viewBox="0 0 280 120" className={styles.cartoonSvg} aria-hidden="true">
        <path d="M36 106 L36 32 Q140 4 244 32 L244 106" fill="none" stroke="#f59e0b" strokeWidth="6" strokeLinecap="round" />
        <path d="M46 34 Q92 48 140 30 Q188 48 234 34" fill="none" stroke="#f97316" strokeWidth="5" strokeDasharray="8 6" />
        <circle cx="70" cy="36" r="6" fill="#fbbf24" />
        <circle cx="140" cy="24" r="7" fill="#ec4899" />
        <circle cx="210" cy="36" r="6" fill="#fbbf24" />
        <g className={styles.chibiSwayA}>
          <rect x="92" y="70" width="30" height="32" rx="10" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
          <circle cx="107" cy="52" r="19" fill="#fed7aa" stroke="#fff" strokeWidth="2" />
          <path d="M90 48 C94 32, 120 32, 124 48 Z" fill="#1e293b" />
          <circle cx="101" cy="53" r="2.4" fill="#1e293b" />
          <circle cx="113" cy="53" r="2.4" fill="#1e293b" />
          <path d="M102 60 Q107 64 112 60" stroke="#7c2d12" strokeWidth="2" strokeLinecap="round" fill="none" />
        </g>
        <g className={styles.chibiSwayB}>
          <path d="M156 70 L188 70 L194 102 L150 102 Z" fill="#be123c" stroke="#fbbf24" strokeWidth="2" />
          <circle cx="172" cy="52" r="19" fill="#fed7aa" stroke="#fff" strokeWidth="2" />
          <path d="M153 50 C155 30, 189 30, 191 50 Z" fill="#1e1b4b" />
          <circle cx="172" cy="45" r="2.2" fill="#e11d48" />
          <circle cx="166" cy="53" r="2.4" fill="#1e293b" />
          <circle cx="178" cy="53" r="2.4" fill="#1e293b" />
          <path d="M167 60 Q172 64 177 60" stroke="#7c2d12" strokeWidth="2" strokeLinecap="round" fill="none" />
        </g>
        <text x="132" y="66" fontSize="15" className={styles.cartoonHeartPulse}>🌺</text>
      </svg>
    );
  }

  if (scene === 'cartoon_birthday') {
    return (
      <svg viewBox="0 0 280 120" className={styles.cartoonSvg} aria-hidden="true">
        <ellipse cx="102" cy="108" rx="28" ry="5" fill="rgba(15,23,42,0.16)" />
        <g className={styles.chibiJump}>
          <polygon points="102,12 88,36 116,36" fill="#8b5cf6" stroke="#fbbf24" strokeWidth="2" />
          <circle cx="102" cy="12" r="4" fill="#fbbf24" />
          <rect x="86" y="72" width="32" height="30" rx="12" fill="#0ea5e9" />
          <circle cx="102" cy="52" r="21" fill="#ffedd5" stroke="#fff" strokeWidth="2" />
          <circle cx="95" cy="51" r="2.8" fill="#1e293b" />
          <circle cx="109" cy="51" r="2.8" fill="#1e293b" />
          <ellipse cx="88" cy="56" rx="4" ry="2.4" fill="#fb7185" opacity="0.65" />
          <ellipse cx="116" cy="56" rx="4" ry="2.4" fill="#fb7185" opacity="0.65" />
          <path d="M95 59 Q102 67 109 59" stroke="#7c2d12" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        </g>
        <g className={styles.cartoonSparkle}>
          <rect x="164" y="66" width="54" height="36" rx="8" fill="#f472b6" />
          <rect x="164" y="66" width="54" height="12" rx="6" fill="#fef3c7" />
          <rect x="188" y="48" width="6" height="18" rx="2" fill="#38bdf8" />
          <ellipse cx="191" cy="43" rx="5" ry="7" fill="#fbbf24" className={styles.flameFlicker} />
          <text x="140" y="34" fontSize="15">🎉</text>
          <text x="220" y="42" fontSize="15">🎈</text>
        </g>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 280 120" className={styles.cartoonSvg} aria-hidden="true">
      <line x1="28" y1="104" x2="252" y2="104" stroke="rgba(148,163,184,0.35)" strokeWidth="2" strokeDasharray="6 6" />
      <g className={styles.chibiBabyWalk}>
        <ellipse cx="70" cy="102" rx="18" ry="4" fill="rgba(15,23,42,0.14)" />
        <rect x="56" y="72" width="28" height="24" rx="12" fill="#38bdf8" />
        <circle cx="70" cy="52" r="20" fill="#ffedd5" stroke="#fff" strokeWidth="2" />
        <path d="M64 33 Q70 24 76 34" stroke="#92400e" strokeWidth="3" strokeLinecap="round" fill="none" />
        <circle cx="63" cy="52" r="2.8" fill="#1e293b" />
        <circle cx="77" cy="52" r="2.8" fill="#1e293b" />
        <ellipse cx="57" cy="57" rx="4" ry="2.5" fill="#fb7185" opacity="0.65" />
        <ellipse cx="83" cy="57" rx="4" ry="2.5" fill="#fb7185" opacity="0.65" />
        <circle cx="70" cy="60" r="3.2" fill="#f472b6" />
      </g>
      <text x="218" y="88" fontSize="26">🍼</text>
      <text x="200" y="40" fontSize="16" className={styles.cartoonSparkle}>⭐</text>
    </svg>
  );
}

function AnimatedStorySprite({
  themeMode = 'light',
  scene = 'cartoon_couple',
  caption = 'Our Cute Forever Story Begins! 💖',
  leftEmoji = '🤵',
  rightEmoji = '👰',
  spriteSheetUrl = '',
}: AnimatedStorySpriteProps) {
  const [playing, setPlaying] = useState(true);
  const [frameIdx, setFrameIdx] = useState(0);

  useEffect(() => {
    if (!playing || scene !== 'custom_sprite' || !spriteSheetUrl) return;
    const t = window.setInterval(() => setFrameIdx((f) => (f + 1) % 6), 140);
    return () => window.clearInterval(t);
  }, [playing, scene, spriteSheetUrl]);

  const isCartoon = scene.startsWith('cartoon_');

  return (
    <div className={`${styles.box} ${styles[`mode_${themeMode}`] || styles.mode_light} ${!playing ? styles.paused : ''}`}>
      <div className={styles.stage} aria-hidden="true">
        {isCartoon && <CartoonStageSvg scene={scene} />}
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
      <div className={styles.footer}>
        <span className={styles.caption}>{caption}</span>
        <button type="button" className={styles.toggleBtn} onClick={() => setPlaying((p) => !p)}>
          {playing ? '⏸ Pause' : '▶ Play'}
        </button>
      </div>
    </div>
  );
}

export default AnimatedStorySprite;
