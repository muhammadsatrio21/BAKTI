type OrnamentProps = { className?: string };

/** Bintang delapan sudut (khatam) dengan garis Soft Gold. */
export function KhatamStar({ className = "" }: OrnamentProps) {
  return (
    <svg aria-hidden viewBox="0 0 40 40" fill="none" className={className}>
      <path
        d="M20 2 25.3 7.2H32.8V14.7L38 20 32.8 25.3V32.8H25.3L20 38 14.7 32.8H7.2V25.3L2 20 7.2 14.7V7.2H14.7Z"
        stroke="var(--gold)"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Kilau kecil delapan arah di atas logo halaman autentikasi. */
export function GoldSparkle({ className = "" }: OrnamentProps) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={className}>
      <path
        d="M12 0 13.1 9.3 17.6 6.4 14.7 10.9 24 12 14.7 13.1 17.6 17.6 13.1 14.7 12 24 10.9 14.7 6.4 17.6 9.3 13.1 0 12 9.3 10.9 6.4 6.4 10.9 9.3Z"
        fill="var(--gold)"
      />
      <circle cx="12" cy="12" r="1.5" fill="var(--bg)" />
    </svg>
  );
}

/** Siluet lengkung mihrab, digambar mengikuti splash screen resmi. */
export function MihrabArch({ className = "" }: OrnamentProps) {
  return (
    <svg aria-hidden viewBox="-1 -1 828 446" fill="none" className={className}>
      <path
        d="M0 446V372C0 318 45 274 106 258 122 170 208 118 306 74 351 52 386 30 413 0 440 30 475 52 520 74 618 118 704 170 720 258 781 274 826 318 826 372V446"
        fill="var(--surface)"
        fillOpacity="0.28"
        stroke="var(--border)"
        strokeWidth="1.5"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
