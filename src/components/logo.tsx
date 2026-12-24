export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" className="flex-none">
      <rect width="48" height="48" rx="12" fill="#00cfdc" />
      <g fill="#111111">
        <rect x="9.5" y="7" width="4" height="14" rx="2" />
        <rect x="16" y="7" width="4" height="14" rx="2" />
        <rect x="22.5" y="7" width="4" height="14" rx="2" />
        <path d="M9.5 17H26.5V18.5A8.5 8.5 0 0 1 21 26.4V34.5H36.5A3 3 0 0 1 36.5 40.5H18A3 3 0 0 1 15 37.5V26.4A8.5 8.5 0 0 1 9.5 18.5Z" />
      </g>
    </svg>
  );
}

export function Logo({ size = 32 }: { size?: number }) {
  return (
    <span className="inline-flex items-center gap-2 font-logo text-[15px] font-bold tracking-tight whitespace-nowrap">
      <LogoMark size={size} />
      Lunch Pro
    </span>
  );
}
