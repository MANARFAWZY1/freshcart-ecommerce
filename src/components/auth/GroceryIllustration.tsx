export default function GroceryIllustration({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 300" className={className} role="img" aria-label="Illustration of a shopping cart full of groceries">
      <ellipse cx="205" cy="152" rx="152" ry="122" fill="#dcfce7" />
      <ellipse cx="205" cy="152" rx="112" ry="86" fill="#f0fdf4" />

      {/* groceries peeking over the basket */}
      <path d="M118 118c-4-26 14-44 34-46 2 20-10 40-34 46Z" fill="#22c55e" />
      <path d="M136 120c-16-12-18-34-6-48 14 10 18 32 6 48Z" fill="#16a34a" />
      <circle cx="168" cy="106" r="24" fill="#ef4444" />
      <path d="M168 82c6-10 18-12 24-8-4 10-14 14-24 8Z" fill="#16a34a" />
      <circle cx="214" cy="100" r="21" fill="#f59e0b" />
      <path d="M214 79c4-8 12-10 17-7-3 8-10 11-17 7Z" fill="#22c55e" />
      <rect x="240" y="66" width="30" height="52" rx="5" fill="#e2e8f0" />
      <rect x="245" y="60" width="20" height="10" rx="3" fill="#94a3b8" />
      <rect x="240" y="92" width="30" height="12" fill="#38bdf8" />
      <path d="M282 118l14-46 16 46Z" fill="#f97316" />
      <path d="M292 74c2-10 8-16 14-18 1 10-4 17-14 18Z" fill="#22c55e" />

      {/* cart basket */}
      <path d="M104 118h210l-19 92a16 16 0 0 1-16 13H139a16 16 0 0 1-16-13l-19-92Z" fill="#ffffff" stroke="#16a34a" strokeWidth="6" strokeLinejoin="round" />
      <g stroke="#bbf7d0" strokeWidth="4" strokeLinecap="round">
        <path d="M152 124v92M196 124v96M240 124v96M284 124v92" />
        <path d="M112 166h194" />
      </g>
      <path d="M104 118 78 88" stroke="#16a34a" strokeWidth="9" strokeLinecap="round" />
      <circle cx="76" cy="86" r="7" fill="#16a34a" />
      <circle cx="152" cy="240" r="13" fill="#0f172a" />
      <circle cx="262" cy="240" r="13" fill="#0f172a" />
      <circle cx="152" cy="240" r="5" fill="#94a3b8" />
      <circle cx="262" cy="240" r="5" fill="#94a3b8" />
      <path d="M120 226h130" stroke="#16a34a" strokeWidth="6" strokeLinecap="round" />
    </svg>
  );
}
