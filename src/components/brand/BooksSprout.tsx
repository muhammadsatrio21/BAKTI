/** Tunas emas di atas tumpukan buku, untuk kartu "Lanjutkan belajar". */
export function BooksSprout({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 120 130" fill="none" className={className}>
      <path d="M61 68c0-14-1-22-4-32" stroke="var(--gold)" strokeWidth="3" strokeLinecap="round" />
      <path d="M57 44C42 44 26 36 18 20c18-1 35 5 39 24Z" fill="var(--gold)" />
      <path d="M59 38C58 20 72 6 92 3c1 19-11 34-33 35Z" fill="var(--gold)" />
      <path d="M57 44C45 32 32 25 18 20M59 38C69 24 79 13 92 3" stroke="#fff" strokeOpacity="0.6" strokeWidth="1.2" />
      <path d="M22 84 72 66l36 12-48 18Z" fill="#3f6b52" />
      <path d="M22 84c-5 4-5 12 0 16l38 12 48-18V78L60 96Z" fill="#f8f5ee" />
      <path d="M22 84c-5 4-5 12 0 16l38 12v-4L25 97c-3-2-3-7 0-9l35 11v-3Z" fill="#305541" />
      <path d="M60 104l48-18M60 108l48-18" stroke="#bccdbb" />
      <path d="M16 102c-5 4-5 12 0 16l40 11 50-18V97l-46 15Z" fill="#f1e7d2" />
      <path d="M16 102c-5 4-5 12 0 16l40 11v-4l-37-10c-3-2-3-7 0-9l37 10v-4Z" fill="#dab97a" />
    </svg>
  );
}
