import React from 'react';
import { cn } from './cn';

export type PixelIconName =
  | 'swords'
  | 'trophy'
  | 'clock'
  | 'code'
  | 'play'
  | 'send'
  | 'copy'
  | 'check'
  | 'alert'
  | 'user'
  | 'users'
  | 'shield'
  | 'lock'
  | 'flag'
  | 'logout'
  | 'refresh'
  | 'bolt'
  | 'terminal'
  | 'close'
  | 'chevron-right'
  | 'chevron-left'
  | 'wifi-off';

interface PixelIconProps {
  name: PixelIconName;
  size?: number;
  className?: string;
}

const ICON_PATHS: Record<PixelIconName, React.ReactNode> = {
  swords: (
    <>
      <path d="M3 3h4v2H5v2H3V3zm14 0h4v4h-2V5h-2V3z" />
      <path d="M7 5h2v2H7V5zm2 2h2v2H9V7zm2 2h2v2h-2V9zm2 2h2v2h-2v-2zm2 2h2v2h-2v-2z" />
      <path d="M15 5h2v2h-2V5zm-2 2h2v2h-2V7zm-4 4h2v2H9v-2zm-2 2h2v2H7v-2z" />
      <path d="M3 17h4v2H5v2H3v-4zm14 2h4v2h-4v-2zm2-2h2v2h-2v-2zM5 15h2v2H5v-2zm12 0h2v2h-2v-2z" />
    </>
  ),
  trophy: (
    <>
      <path d="M6 3h12v7h-2v2h-2v2h-4v-2H8v-2H6V3zm-3 2h3v4H3V5zm15 0h3v4h-3V5z" />
      <path d="M10 14h4v3h-4v-3zM7 17h10v2H7v-2zM5 19h14v2H5v-2z" />
    </>
  ),
  clock: (
    <>
      <path d="M7 2h10v2H7V2zm0 18h10v2H7v-2zM2 7h2v10H2V7zm18 0h2v10h-2V7z" />
      <path d="M4 4h3v3H4V4zm13 0h3v3h-3V4zM4 17h3v3H4v-3zm13 0h3v3h-3v-3z" />
      <path d="M11 6h2v7h-2V6zm2 5h4v2h-4v-2z" />
    </>
  ),
  code: (
    <>
      <path d="M8 6h2v2H8V6zM6 8h2v2H6V8zm-2 2h2v4H4v-4zm2 4h2v2H6v-2zm2 2h2v2H8v-2z" />
      <path d="M14 6h2v2h-2V6zm2 2h2v2h-2V8zm2 2h2v4h-2v-4zm-2 4h2v2h-2v-2zm-2 2h2v2h-2v-2z" />
      <path d="M11 5h2v14h-2V5z" />
    </>
  ),
  play: <path d="M6 4h3v2h3v2h3v2h3v4h-3v2h-3v2H9v2H6V4z" />,
  send: (
    <>
      <path d="M3 4h4v2h4v2h4v2h6v4h-6v2h-4v2H7v2H3v-6h6v-4H3V4z" />
    </>
  ),
  copy: (
    <>
      <path d="M8 3h11v13H8V3zm2 2v9h7V5h-7z" />
      <path d="M5 7h2v12h9v2H5V7z" />
    </>
  ),
  check: <path d="M19 5h2v2h-2V5zm-2 2h2v2h-2V7zm-2 2h2v2h-2V9zm-2 2h2v2h-2v-2zm-2 2h2v2h-2v-2zm-2 2h2v2H9v-2zm-2-2h2v2H7v-2zm-2-2h2v2H5v-2z" />,
  alert: (
    <>
      <path d="M10 3h4v2h-4V3zM8 5h2v4H8V5zm6 0h2v4h-2V5zM6 9h2v4H6V9zm10 0h2v4h-2V9zM4 13h2v6H4v-6zm14 0h2v6h-2v-6zM4 19h16v2H4v-2z" />
      <path d="M11 8h2v6h-2V8zm0 8h2v2h-2v-2z" />
    </>
  ),
  user: (
    <>
      <path d="M9 3h6v2h2v4h-2v2H9V9H7V5h2V3z" />
      <path d="M6 13h12v2h2v6H4v-6h2v-2z" />
    </>
  ),
  users: (
    <>
      <path d="M6 4h5v5H6V4zm8 1h4v4h-4V5z" />
      <path d="M3 12h11v7H3v-7zm12 1h6v6h-6v-6z" />
    </>
  ),
  shield: (
    <>
      <path d="M4 3h16v8h-2v4h-2v3h-2v2h-4v-2H8v-3H6v-4H4V3zm2 2v5h2v4h2v3h4v-3h2v-4h2V5H6z" />
    </>
  ),
  lock: (
    <>
      <path d="M8 3h8v2H8V3zM6 5h2v5H6V5zm10 0h2v5h-2V5z" />
      <path d="M4 10h16v11H4V10zm7 4v3h2v-3h-2z" />
    </>
  ),
  flag: (
    <>
      <path d="M5 3h2v18H5V3z" />
      <path d="M7 4h12v8H7V4zm2 2v4h8V6H9z" />
    </>
  ),
  logout: (
    <>
      <path d="M3 3h10v3h-2V5H5v14h6v-1h2v3H3V3z" />
      <path d="M14 7h2v2h2v2h3v2h-3v2h-2v2h-2v-3H9v-4h5V7z" />
    </>
  ),
  refresh: (
    <>
      <path d="M7 4h10v2H7V4zM5 6h2v4H5V6zm12 0h2v2h-2V6zm-1 2h4v2h-4V8z" />
      <path d="M7 18h10v2H7v-2zm10-4h2v4h-2v-4zM5 16h2v2H5v-2zm-1-2h4v2H4v-2z" />
    </>
  ),
  bolt: <path d="M12 2h4v4h-2v4h5v3h-3v3h-3v3h-3v3H8v-6h2v-3H5v-3h3V6h2V2h2z" />,
  terminal: (
    <>
      <path d="M2 4h20v16H2V4zm2 2v12h16V6H4z" />
      <path d="M6 9h2v2H6V9zm2 2h2v2H8v-2zm-2 2h2v2H6v-2zm6 1h6v2h-6v-2z" />
    </>
  ),
  close: (
    <path d="M5 5h3v3H5V5zm3 3h3v3H8V8zm3 3h2v2h-2v-2zm2-3h3v3h-3V8zm3-3h3v3h-3V5zM8 13h3v3H8v-3zm-3 3h3v3H5v-3zm8-3h3v3h-3v-3zm3 3h3v3h-3v-3z" />
  ),
  'chevron-right': (
    <path d="M8 5h3v2h2v2h2v2h2v2h-2v2h-2v2h-2v2H8v-3h2v-2h2v-4h-2V8H8V5z" />
  ),
  'chevron-left': (
    <path d="M13 5h3v3h-2v2h-2v4h2v2h2v3h-3v-2h-2v-2H9v-2H7v-2h2V9h2V7h2V5z" />
  ),
  'wifi-off': (
    <>
      <path d="M3 4h2v2H3V4zm2 2h2v2H5V6zm2 2h2v2H7V8zm2 2h2v2H9v-2zm2 2h2v2h-2v-2zm2 2h2v2h-2v-2zm2 2h2v2h-2v-2zm2 2h2v2h-2v-2z" />
      <path d="M8 6h8v2H8V6zm-4 4h4v2H4v-2zm12 0h4v2h-4v-2zm-5 7h2v2h-2v-2z" />
    </>
  ),
};

export function PixelIcon({ name, size = 16, className }: PixelIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={cn('inline-block shrink-0', className)}
    >
      {ICON_PATHS[name]}
    </svg>
  );
}
