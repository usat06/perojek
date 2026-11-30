import React from 'react';

export const ToolShelfSvg: React.FC<{ accent: string }> = ({ accent }) => (
  <svg
    viewBox="0 0 470 190"
    className="w-full h-auto select-none"
    fill="none"
    stroke="#0c0e11"
    strokeWidth="2.4"
    strokeLinejoin="round"
    strokeLinecap="round"
    aria-label="Rak baja berisi kotak perkakas, termos kopi, kamera rangefinder, dan buku teknis"
  >
    {/* Wall-mounted steel brackets */}
    <path d="M24 172v16M446 172v16" stroke="#343b46" strokeWidth="5" />
    <path d="M24 174l16 14M446 174l-16 14" stroke="#4a5462" strokeWidth="3" />

    {/* Hanging wrench & carabiner cable on far left */}
    <path d="M16 4v52" stroke="#4a5462" strokeWidth="2.2" />
    <rect x="10" y="54" width="12" height="22" rx="3" fill="#2c333d" stroke="#0c0e11" />
    <path d="M16 76v28" stroke="#64748b" strokeWidth="3.5" />
    <circle cx="16" cy="108" r="7" fill="#64748b" stroke="#0c0e11" />
    <circle cx="16" cy="108" r="2.5" fill="#15181c" />

    {/* Heavy Matte Steel Shelf Plank */}
    <rect x="0" y="164" width="470" height="12" rx="3" fill="#262c34" stroke="#0c0e11" />
    <line x1="6" y1="168" x2="464" y2="168" stroke="#4a5462" strokeWidth="1.2" />
    {/* Rivets on shelf */}
    <circle cx="16" cy="170" r="2" fill="#9aa4b2" stroke="none" />
    <circle cx="235" cy="170" r="2" fill="#9aa4b2" stroke="none" />
    <circle cx="454" cy="170" r="2" fill="#9aa4b2" stroke="none" />

    <g transform="translate(0, 36)">
      {/* 1. Matte Metal Toolbox */}
      <g>
        <path d="M50 86v-8a4 4 0 0 1 4-4h20a4 4 0 0 1 4 4v8" stroke="#9aa4b2" strokeWidth="3" />
        <rect x="36" y="86" width="56" height="42" rx="4" fill={accent} />
        <line x1="36" y1="101" x2="92" y2="101" stroke="#0c0e11" strokeWidth="2.4" />
        <rect x="58" y="96" width="12" height="10" rx="2" fill="#cbd5e1" />
        <rect x="42" y="114" width="16" height="5" rx="1" fill="#0c0e11" opacity="0.35" />
      </g>

      {/* 2. Insulated Steel Thermos / Coffee Tumbler */}
      <g>
        <rect x="112" y="68" width="32" height="60" rx="4" fill="#2f3640" />
        <rect x="112" y="64" width="32" height="10" rx="3" fill="#64748b" />
        <rect x="116" y="57" width="24" height="7" rx="2" fill="#111418" />
        <rect x="112" y="88" width="32" height="14" fill="#1b2026" />
        <line x1="120" y1="74" x2="120" y2="122" stroke="rgba(255,255,255,0.14)" strokeWidth="2" />
      </g>

      {/* 3. Cast-iron Mug / Espresso Cup */}
      <g>
        <rect x="162" y="96" width="36" height="32" rx="4" fill="#3a424e" />
        <path d="M198 103c11-2 11 18 0 16" stroke="#9aa4b2" strokeWidth="3" />
        <rect x="166" y="102" width="28" height="4" rx="1" fill={accent} stroke="none" />
        {/* Steam */}
        <path d="M174 88c-3-5 3-8 0-13M184 89c-3-5 3-8 0-13" stroke="#9aa4b2" strokeWidth="1.8" opacity="0.6" />
      </g>

      {/* 4. Classic Matte Rangefinder Camera */}
      <g>
        <rect x="218" y="96" width="70" height="32" rx="4" fill="#1a1e24" />
        <rect x="218" y="96" width="70" height="10" rx="3" fill="#94a3b8" />
        <rect x="234" y="89" width="20" height="7" rx="2" fill="#64748b" />
        <circle cx="276" cy="94" r="3" fill={accent} stroke="none" />
        <circle cx="253" cy="113" r="11" fill="#334155" stroke="#0c0e11" strokeWidth="2.4" />
        <circle cx="253" cy="113" r="6" fill="#0f172a" />
        <circle cx="251" cy="111" r="1.8" fill="#cbd5e1" stroke="none" />
      </g>

      {/* 5. Stacked Hardcover Manuals & Blueprints */}
      <g>
        <rect x="308" y="116" width="84" height="12" rx="2" fill="#334155" />
        <rect x="314" y="104" width="74" height="12" rx="2" fill="#475569" />
        <rect x="310" y="92" width="78" height="12" rx="2" fill={accent} />
        <rect x="318" y="80" width="66" height="12" rx="2" fill="#272c35" />
        <line x1="322" y1="98" x2="376" y2="98" stroke="#0c0e11" strokeWidth="1.4" />
      </g>

      {/* 6. Rugged Cast-Iron Kettlebell / Weight */}
      <g>
        <path d="M416 98v-14a10 10 0 0 1 20 0v14" stroke="#64748b" strokeWidth="4.5" />
        <path d="M408 100c0-6 36-6 36 0l4 20c0 5-5 8-10 8h-24c-5 0-10-3-10-8z" fill="#222730" />
        <text
          x="426"
          y="119"
          textAnchor="middle"
          fill="#9aa4b2"
          stroke="none"
          fontSize="10"
          fontFamily="JetBrains Mono, monospace"
          fontWeight="700"
        >
          16KG
        </text>
      </g>
    </g>
  </svg>
);

export const LoftWindowSvg: React.FC<{ accent: string }> = ({ accent }) => (
  <svg
    viewBox="0 0 210 264"
    className="w-full h-auto select-none"
    aria-label="Jendela bengkel menghadap pegunungan senja"
  >
    <defs>
      <linearGradient id="night-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#090d16" />
        <stop offset="55%" stopColor="#1e293b" />
        <stop offset="100%" stopColor={accent} stopOpacity="0.85" />
      </linearGradient>
      <clipPath id="win-frame">
        <rect x="10" y="10" width="190" height="236" rx="6" />
      </clipPath>
    </defs>

    {/* Outer steel window frame */}
    <rect x="6" y="6" width="198" height="244" rx="8" fill="#181c22" stroke="#343b46" strokeWidth="3" />

    <g clipPath="url(#win-frame)">
      {/* Sky */}
      <rect x="10" y="10" width="190" height="236" fill="url(#night-sky)" />

      {/* Subtle stars */}
      <circle cx="42" cy="38" r="1.2" fill="#e2e8f0" opacity="0.7" />
      <circle cx="148" cy="28" r="1.4" fill="#e2e8f0" opacity="0.6" />
      <circle cx="170" cy="64" r="1" fill="#e2e8f0" opacity="0.5" />
      <circle cx="88" cy="52" r="1.1" fill="#e2e8f0" opacity="0.5" />

      {/* Moon */}
      <circle cx="152" cy="56" r="15" fill="#f8fafc" opacity="0.9" />
      <circle cx="158" cy="52" r="13" fill="#111827" />

      {/* Distant Mountain Ridge */}
      <path d="M10 175 L58 122 L98 156 L144 108 L200 165 L200 246 L10 246 Z" fill="#161f2c" />
      {/* Foreground Dark Ridge */}
      <path d="M10 200 L44 170 L88 192 L138 158 L200 198 L200 246 L10 246 Z" fill="#0c1017" />

      {/* Distant warm city/cabin lights */}
      <rect x="68" y="182" width="4" height="4" fill="#f59e0b" opacity="0.85" />
      <rect x="75" y="184" width="3" height="3" fill="#f59e0b" opacity="0.65" />
      <rect x="132" y="176" width="4" height="4" fill="#f59e0b" opacity="0.9" />
      <rect x="148" y="190" width="5" height="3" fill="#f59e0b" opacity="0.7" />

      {/* Industrial Mullion Grid Bars */}
      <line x1="105" y1="10" x2="105" y2="246" stroke="#181c22" strokeWidth="5" />
      <line x1="10" y1="92" x2="200" y2="92" stroke="#181c22" strokeWidth="5" />
      <line x1="10" y1="168" x2="200" y2="168" stroke="#181c22" strokeWidth="5" />
    </g>

    {/* Window Sill */}
    <rect x="0" y="244" width="210" height="12" rx="3" fill="#262c34" stroke="#0c0e11" strokeWidth="2" />
    {/* Matte Desk Lamp / Silhouette on Sill */}
    <g stroke="#0c0e11" strokeWidth="2" strokeLinejoin="round">
      <rect x="148" y="236" width="28" height="8" rx="2" fill="#334155" />
      <path d="M162 236 L172 204 L148 188" fill="none" stroke="#475569" strokeWidth="3.5" />
      <polygon points="140,184 156,184 150,198 136,194" fill={accent} />
    </g>
  </svg>
);

export const CompassCrestSvg: React.FC<{ accent: string }> = ({ accent }) => (
  <svg
    viewBox="0 0 88 88"
    className="w-16 h-16 mx-auto mb-2"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <polygon points="44,6 77,25 77,63 44,82 11,63 11,25" fill="rgba(0,0,0,0.28)" strokeWidth="2.5" />
    <circle cx="44" cy="44" r="21" strokeDasharray="3 3" opacity="0.55" />
    {/* Mountain + Compass Needle */}
    <polygon points="44,18 52,44 44,70 36,44" fill={accent} stroke="currentColor" strokeWidth="2" />
    <polygon points="44,44 52,44 44,70 36,44" fill="#334155" stroke="currentColor" strokeWidth="2" />
    <circle cx="44" cy="44" r="4" fill="#edf0f3" stroke="#0c0e11" strokeWidth="2" />
  </svg>
);
