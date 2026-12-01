interface StatusDotProps {
  className?: string;
}

/**
 * Fixed-size wrapper around a pulsing neon-lime status beacon so scaling
 * never causes layout shift on adjacent text.
 */
export default function StatusDot({ className = '' }: StatusDotProps) {
  return (
    <span
      className={`inline-flex items-center justify-center w-2.5 h-2.5 shrink-0 ${className}`.trim()}
      aria-hidden="true"
    >
      <span className="w-2 h-2 rounded-full bg-[#C8FF24] animate-status-pulse" />
    </span>
  );
}
