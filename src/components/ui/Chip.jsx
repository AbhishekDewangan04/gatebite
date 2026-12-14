import { chipOff, chipOn } from "@/lib/ui";

export default function Chip({ active = false, children, className = "", ...rest }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={typeof children === "string" ? children : undefined}
      className={`${active ? chipOn : chipOff} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}