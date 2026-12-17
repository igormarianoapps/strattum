import React from 'react';
import {
  Activity,
  Atom,
  BookOpen,
  BookOpenText,
  Brain,
  ChartColumn,
  GalleryVerticalEnd,
  Gauge,
  HeartPulse,
  Home,
  KeyRound,
  Link2,
  Unplug,
  Waypoints,
  Workflow,
} from 'lucide-react';
import { ConnectorGroup } from '../types/catalog';

export const StrattumLogo: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    width="24"
    height="16"
    viewBox="0 0 24 16"
    stroke="var(--brand)"
    strokeWidth="4.5"
    strokeLinecap="round"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <path d="M10 3H21.5M2.5 8H21.5M2.5 13H14" />
  </svg>
);

export const ClickUpLogo: React.FC<{ size?: number }> = ({ size = 16 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    fill="none"
    strokeWidth="2"
    aria-hidden="true"
    className="shrink-0"
  >
    <path stroke="#ff527f" d="M4 7L8 3L12 7" />
    <path stroke="#8655ff" d="M4 10Q8 15 12 10" />
  </svg>
);

export const HubSpotLogo: React.FC<{ size?: number }> = ({ size = 16 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    fill="none"
    stroke="#ff7956"
    strokeWidth="1.6"
    aria-hidden="true"
    className="shrink-0"
  >
    <circle cx="11" cy="9.5" r="3.5" />
    <path d="M2 2L8 7M11 6V2M8.5 12L6 15" />
    <circle cx="2" cy="2" r=".7" />
    <circle cx="11" cy="2" r=".6" />
  </svg>
);

export const ShopifyLogo: React.FC<{ size?: number }> = ({ size = 16 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    fill="none"
    stroke="#1e7e4f"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className="shrink-0"
  >
    <path d="M3 5.5h10l-.8 8H3.8L3 5.5Z" />
    <path d="M5.8 5.5V4a2.2 2.2 0 0 1 4.4 0v1.5" />
  </svg>
);

export const StripeLogo: React.FC<{ size?: number }> = ({ size = 16 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    fill="none"
    stroke="#303ad4"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className="shrink-0"
  >
    <rect x="2" y="3.5" width="12" height="9" rx="1.8" />
    <path d="M2 6.8h12" />
    <path d="M5 10h3" />
  </svg>
);

export const BrandIcon: React.FC<{ group: ConnectorGroup; size?: number }> = ({
  group,
  size = 16,
}) => {
  switch (group) {
    case 'ClickUp':
      return <ClickUpLogo size={size} />;
    case 'Shopify':
      return <ShopifyLogo size={size} />;
    case 'Stripe':
      return <StripeLogo size={size} />;
    default:
      return <HubSpotLogo size={size} />;
  }
};

export const NavIcon: React.FC<{ name: string; size?: number }> = ({ name, size = 20 }) => {
  switch (name) {
    case 'house':
      return <Home size={size} strokeWidth={1.85} />;
    case 'unplug':
      return <Unplug size={size} strokeWidth={1.85} />;
    case 'gallery-vertical-end':
      return <GalleryVerticalEnd size={size} strokeWidth={1.85} />;
    case 'book-open-text':
      return <BookOpenText size={size} strokeWidth={1.85} />;
    case 'waypoints':
      return <Waypoints size={size} strokeWidth={1.85} />;
    case 'atom':
      return <Atom size={size} strokeWidth={1.85} />;
    case 'book-open':
      return <BookOpen size={size} strokeWidth={1.85} />;
    case 'brain':
      return <Brain size={size} strokeWidth={1.85} />;
    case 'heart-pulse':
      return <HeartPulse size={size} strokeWidth={1.85} />;
    case 'workflow':
      return <Workflow size={size} strokeWidth={1.85} />;
    case 'activity':
      return <Activity size={size} strokeWidth={1.85} />;
    case 'gauge':
      return <Gauge size={size} strokeWidth={1.85} />;
    case 'key-round':
      return <KeyRound size={size} strokeWidth={1.85} />;
    case 'link-2':
      return <Link2 size={size} strokeWidth={1.85} />;
    case 'chart-column':
      return <ChartColumn size={size} strokeWidth={1.85} />;
    default:
      return <GalleryVerticalEnd size={size} strokeWidth={1.85} />;
  }
};
