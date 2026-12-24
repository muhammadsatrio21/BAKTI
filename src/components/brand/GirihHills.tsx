/** Bukit dan lengkung berpola geometris, untuk spanduk hijau yang pendek. */
export function GirihHills({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 460 126" preserveAspectRatio="xMaxYMax slice" fill="none" className={className}>
      <defs>
        <pattern id="girih" width="34" height="34" patternUnits="userSpaceOnUse">
          <path d="M17 1 22 12 33 17 22 22 17 33 12 22 1 17 12 12ZM0 0l12 12M34 0 22 12M34 34 22 22M0 34l12-12" stroke="#a8bfa9" strokeOpacity="0.4" />
        </pattern>
      </defs>
      <path
        d="M314 130V92c0-10 8-10 12-20 2-8 0-14 14-20 24-8 42-14 63-37 21 23 39 29 63 37 14 6 12 12 14 20v58Z"
        fill="url(#girih)"
        stroke="#dab97a"
        strokeWidth="2.5"
      />
      <path d="M0 126c60-24 130-22 190-4 60-22 150-26 270 4Z" fill="#7d9f84" fillOpacity="0.75" />
      <path d="M180 126c70-22 160-20 280-6v6Z" fill="#5c8568" />
    </svg>
  );
}
