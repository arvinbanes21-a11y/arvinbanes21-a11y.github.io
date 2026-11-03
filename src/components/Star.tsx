/** The four-point star from the palette board: the site's one signature mark. */
export default function Star({ className = '', twinkle = false }: { className?: string; twinkle?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className={`inline-block h-[0.55em] w-[0.55em] ${twinkle ? 'breathe-pulse' : ''} ${className}`}
    >
      <path fill="currentColor" d="M12 0C13 8 16 11 24 12C16 13 13 16 12 24C11 16 8 13 0 12C8 11 11 8 12 0Z" />
    </svg>
  );
}
