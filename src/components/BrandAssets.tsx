import React from 'react';
import {
  BarChart3,
  Code2,
  Megaphone,
  Palette,
  Search,
  TrendingUp,
  Users,
} from 'lucide-react';
import type { AfricanCountryFlag } from '../data/mockData';

export const GhanaJobLogo: React.FC<{ variant?: 'light' | 'dark'; className?: string }> = ({
  variant = 'dark',
  className = '',
}) => {
  const isLight = variant === 'light';
  const gradId = React.useId();
  return (
    <div className={`inline-flex items-center gap-2.5 select-none whitespace-nowrap shrink-0 ${className}`}>
      <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true" className="shrink-0">
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#a07df8" />
            <stop offset="55%" stopColor="#8e63f6" />
            <stop offset="100%" stopColor="#6a3ae0" />
          </linearGradient>
        </defs>
        <rect x="0" y="0" width="32" height="32" rx="9.5" fill={isLight ? 'rgba(255,255,255,0.2)' : `url(#${gradId})`} />
        <path
          d="M12.2 10.5V9.2C12.2 8.26 12.96 7.5 13.9 7.5H18.1C19.04 7.5 19.8 8.26 19.8 9.2V10.5"
          stroke="#FFFFFF"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />
        <rect x="6.5" y="10.5" width="19" height="14" rx="4" fill="#FFFFFF" />
        <path
          d="M16 13.4L17.05 15.72L19.58 15.98L17.69 17.68L18.21 20.17L16 18.9L13.79 20.17L14.31 17.68L12.42 15.98L14.95 15.72L16 13.4Z"
          fill={isLight ? '#6a3ae0' : '#8e63f6'}
        />
      </svg>
      <span
        className={`font-display font-extrabold text-[20px] tracking-tight ${
          isLight ? 'text-white' : 'text-[#1e2028]'
        }`}
      >
        Ghana<span className={isLight ? 'text-white/90' : 'text-[#8e63f6]'}>Job</span>
      </span>
    </div>
  );
};

export const GhanaFlagCircle: React.FC<{ size?: number }> = ({ size = 24 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    className="rounded-full shrink-0 shadow-xs ring-1 ring-black/10"
    aria-label="Ghana"
  >
    <clipPath id="gh-circle">
      <circle cx="12" cy="12" r="12" />
    </clipPath>
    <g clipPath="url(#gh-circle)">
      <rect x="0" y="0" width="24" height="8" fill="#CE1126" />
      <rect x="0" y="8" width="24" height="8" fill="#FCD116" />
      <rect x="0" y="16" width="24" height="8" fill="#006B3F" />
      <polygon
        points="12,8.4 13.1,11.4 16.3,11.4 13.7,13.2 14.6,16.2 12,14.4 9.4,16.2 10.3,13.2 7.7,11.4 10.9,11.4"
        fill="#000000"
      />
    </g>
  </svg>
);

export const CandidateAvatar: React.FC<{ size?: 'sm' | 'md' | 'lg'; variant?: number }> = ({
  size = 'md',
  variant = 0,
}) => {
  const dims =
    size === 'sm' ? 'w-11 h-11' : size === 'lg' ? 'w-16 h-16' : 'w-12 h-12 sm:w-14 sm:h-14';
  const palettes = [
    { bg: '#ede9fe', fg: '#6d28d9' },
    { bg: '#dbeafe', fg: '#1d4ed8' },
    { bg: '#fef3c7', fg: '#b45309' },
    { bg: '#dcfce7', fg: '#15803d' },
    { bg: '#fce7f3', fg: '#be185d' },
  ];
  const p = palettes[variant % palettes.length];
  return (
    <div
      className={`${dims} rounded-2xl flex items-end justify-center overflow-hidden shrink-0`}
      style={{ backgroundColor: p.bg }}
    >
      <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
        <circle cx="32" cy="24" r="11" fill={p.fg} opacity="0.88" />
        <path d="M13 60c0-11 8.5-19 19-19s19 8 19 19" fill={p.fg} opacity="0.88" />
      </svg>
    </div>
  );
};

export const CompanyLogo: React.FC<{ logoKey: string; name?: string; className?: string }> = ({
  logoKey,
  name = '',
  className = 'w-11 h-11',
}) => {
  const presets: Record<string, { bg: string; text: string; label: string }> = {
    africashore: { bg: '#f3efff', text: '#6d28d9', label: 'AS' },
    mountype: { bg: '#fef3c7', text: '#b45309', label: 'MP' },
    africawork: { bg: '#e0f2fe', text: '#0369a1', label: 'AW' },
    urateus: { bg: '#f1f5f9', text: '#334155', label: 'UR' },
    arcana: { bg: '#ede9fe', text: '#5b21b6', label: 'AR' },
    empower: { bg: '#dcfce7', text: '#15803d', label: 'EF' },
    crescent: { bg: '#ecfdf5', text: '#047857', label: 'CC' },
    jprs: { bg: '#f5f3ff', text: '#4c1d95', label: 'JP' },
    smile: { bg: '#e0f2fe', text: '#0284c7', label: 'SL' },
    laboul: { bg: '#fff1f2', text: '#be123c', label: 'LB' },
    sat: { bg: '#f8fafc', text: '#0f172a', label: 'ST' },
    choice: { bg: '#ffedd5', text: '#c2410c', label: 'CI' },
    orion: { bg: '#fef9c3', text: '#854d0e', label: 'OR' },
    vig: { bg: '#ccfbf1', text: '#0f766e', label: 'VG' },
    goodroll: { bg: '#dcfce7', text: '#166534', label: 'GR' },
    viscority: { bg: '#dbeafe', text: '#1e40af', label: 'VC' },
    security: { bg: '#e0e7ff', text: '#3730a3', label: '360' },
    aquila: { bg: '#f0f9ff', text: '#0369a1', label: 'AQ' },
    acomm: { bg: '#f3e8ff', text: '#7e22ce', label: 'AC' },
    soko: { bg: '#d1fae5', text: '#065f46', label: 'SK' },
    homeofh: { bg: '#f1f5f9', text: '#0f172a', label: 'H.' },
    chateau: { bg: '#fae8ff', text: '#86198f', label: 'CN' },
  };

  const preset = presets[logoKey];
  const label =
    preset?.label ||
    (name || logoKey || 'CO')
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0])
      .join('')
      .toUpperCase();

  return (
    <div
      className={`${className} rounded-xl border border-slate-200/70 flex items-center justify-center shrink-0 font-display font-extrabold text-[13px] tracking-tight select-none`}
      style={{
        backgroundColor: preset?.bg || '#f3efff',
        color: preset?.text || '#6d28d9',
      }}
    >
      {label}
    </div>
  );
};

/* Rich real-photo 16:9 visual card covers for Recent Jobs (matching reference layout) */
const JOB_COVER_PHOTOS = [
  {
    src: '/src/assets/images/job_cover_tech_1797936531602.jpg',
    fallbackBg: 'linear-gradient(135deg, #9775fa 0%, #6344e5 100%)',
    position: 'object-top',
  },
  {
    src: '/src/assets/images/job_cover_marketing_1797936532640.jpg',
    fallbackBg: 'linear-gradient(135deg, #6382f8 0%, #3a52c8 100%)',
    position: 'object-center',
  },
  {
    src: '/src/assets/images/job_cover_finance_1797936532909.jpg',
    fallbackBg: 'linear-gradient(135deg, #8ec5fc 0%, #3b82f6 100%)',
    position: 'object-center',
  },
  {
    src: '/src/assets/images/job_cover_creative_1797936534887.jpg',
    fallbackBg: 'linear-gradient(135deg, #fb7185 0%, #e11d48 100%)',
    position: 'object-top',
  },
  {
    src: '/src/assets/images/about_team_collab_1797936530718.jpg',
    fallbackBg: 'linear-gradient(135deg, #93c5fd 0%, #2563eb 100%)',
    position: 'object-center',
  },
  {
    src: '/src/assets/images/employers_hero_team_1797936532737.jpg',
    fallbackBg: 'linear-gradient(135deg, #2dd4bf 0%, #0f766e 100%)',
    position: 'object-center',
  },
];

export const getJobCoverPhoto = (category: string, seed: number) => {
  if (seed >= 0 && seed < JOB_COVER_PHOTOS.length) {
    return JOB_COVER_PHOTOS[seed];
  }
  if (category.includes('IT')) return JOB_COVER_PHOTOS[0];
  if (category.includes('Marketing') || category.includes('Sales')) return JOB_COVER_PHOTOS[1];
  if (category.includes('Accounting') || category.includes('finance') || category.includes('Management')) {
    return JOB_COVER_PHOTOS[2];
  }
  if (category.includes('Tourism') || category.includes('Health')) return JOB_COVER_PHOTOS[3];
  return JOB_COVER_PHOTOS[Math.abs(seed) % JOB_COVER_PHOTOS.length];
};

export const JobCoverGraphic: React.FC<{ category: string; seed: number; alt?: string }> = ({
  category,
  seed,
  alt = 'Role preview',
}) => {
  const photo = getJobCoverPhoto(category, seed);

  return (
    <div
      className="relative w-full h-[168px] rounded-xl overflow-hidden bg-slate-100"
      style={{ background: photo.fallbackBg }}
    >
      <img
        src={photo.src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="lazy"
        className={`w-full h-full object-cover ${photo.position} group-hover:scale-105 transition-transform duration-300`}
      />
    </div>
  );
};

/* Colorful flat illustration box for Browse by Category cards */
export const CategoryIconBox: React.FC<{ kind: string }> = ({ kind }) => {
  const map: Record<string, { bg: string; fg: string; ring: string; Icon: React.ElementType }> = {
    marketing: { bg: '#e0f2fe', fg: '#0284c7', ring: '#7dd3fc', Icon: Code2 },
    writer: { bg: '#fee2e2', fg: '#dc2626', ring: '#fca5a5', Icon: Megaphone },
    director: { bg: '#ede9fe', fg: '#7c3aed', ring: '#c4b5fd', Icon: TrendingUp },
    analyst: { bg: '#fef3c7', fg: '#d97706', ring: '#fcd34d', Icon: BarChart3 },
    designer: { bg: '#dbeafe', fg: '#2563eb', ring: '#93c5fd', Icon: Palette },
    research: { bg: '#d1fae5', fg: '#059669', ring: '#6ee7b7', Icon: Search },
    hr: { bg: '#fef9c3', fg: '#ca8a04', ring: '#fde047', Icon: Users },
  };
  const cfg = map[kind] || map.marketing;
  const Icon = cfg.Icon;

  return (
    <div
      className="w-16 h-16 rounded-full flex items-center justify-center mx-auto relative"
      style={{ backgroundColor: cfg.bg }}
    >
      <div
        className="w-11 h-11 rounded-xl bg-white shadow-sm flex items-center justify-center border"
        style={{ borderColor: cfg.ring }}
      >
        <Icon className="w-5 h-5" style={{ color: cfg.fg }} />
      </div>
    </div>
  );
};

export const AfricanFlagMini: React.FC<{ flag: AfricanCountryFlag }> = ({ flag }) => {
  const { colors, orientation } = flag;
  if (orientation === 'v') {
    return (
      <svg width="20" height="14" viewBox="0 0 24 16" className="rounded-[2px] ring-1 ring-slate-200 shrink-0" aria-hidden="true">
        {colors.map((c, idx) => (
          <rect key={idx} x={(24 / colors.length) * idx} y="0" width={24 / colors.length} height="16" fill={c} />
        ))}
      </svg>
    );
  }
  return (
    <svg width="20" height="14" viewBox="0 0 24 16" className="rounded-[2px] ring-1 ring-slate-200 shrink-0" aria-hidden="true">
      {colors.map((c, idx) => (
        <rect key={idx} x="0" y={(16 / colors.length) * idx} width="24" height={16 / colors.length} fill={c} />
      ))}
    </svg>
  );
};

export const PaymentBadges: React.FC = () => (
  <div className="flex flex-wrap items-center justify-center gap-1.5 mt-2">
    {[
      { label: 'MoMo', bg: 'bg-[#ffcf40]', text: 'text-slate-900' },
      { label: 'VISA', bg: 'bg-[#1a1f71]', text: 'text-white' },
      { label: 'Mastercard', bg: 'bg-[#eb001b]', text: 'text-white' },
      { label: 'PayPal', bg: 'bg-[#003087]', text: 'text-white' },
    ].map((p) => (
      <span
        key={p.label}
        className={`inline-flex items-center justify-center px-2.5 py-0.5 rounded-md text-[10px] font-bold tracking-wide ${p.bg} ${p.text}`}
      >
        {p.label}
      </span>
    ))}
  </div>
);
