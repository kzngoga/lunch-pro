export function Plate({ full }: { full: boolean }) {
  return (
    <svg viewBox="0 0 220 220" role="img" aria-label={full ? "A full lunch plate" : "An empty plate"} className="size-52">
      <circle cx="110" cy="116" r="100" fill="#3a3f3f" />
      <circle cx="110" cy="108" r="100" fill="#ffffff" />
      <circle cx="110" cy="108" r="72" fill="#eef1f1" />
      {full && (
        <g>
          <path d="M50 104C50 66 78 44 108 44C114 66 110 92 98 112C82 120 62 118 50 104Z" fill="#fff8e2" />
          <path d="M66 94l8-4M80 72l8 3M88 98l7-5M72 108l8 1M96 62l4 7" stroke="#dcc88f" strokeWidth="4" strokeLinecap="round" />
          <path d="M116 46C146 46 170 68 172 98C154 110 128 108 112 98C118 82 120 64 116 46Z" fill="#f5b82e" />
          <circle cx="138" cy="72" r="9" fill="#d98a12" />
          <circle cx="152" cy="92" r="8" fill="#d98a12" />
          <circle cx="130" cy="92" r="6" fill="#d98a12" />
          <path d="M58 124C84 128 100 118 112 108C130 118 152 120 170 112C166 148 140 170 110 170C84 170 64 152 58 124Z" fill="#6b2a17" />
          <path d="M78 136C94 142 106 134 114 126M104 156C122 158 140 148 148 134" stroke="#a24a2c" strokeWidth="6" strokeLinecap="round" fill="none" />
        </g>
      )}
    </svg>
  );
}
