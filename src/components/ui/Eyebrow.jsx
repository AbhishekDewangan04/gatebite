export default function Eyebrow({ children, className = "" }) {
  return (
    <p
      className={`flex items-center gap-3 text-[12px] font-bold uppercase leading-none tracking-[0.16em] text-ink-soft ${className}`}
    >
      <span>{children}</span>
      <span aria-hidden="true" className="h-[2px] w-7 shrink-0 bg-flag" />
    </p>
  );
}