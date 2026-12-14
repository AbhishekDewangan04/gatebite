import { chipOff, chipOn } from "@/lib/ui";

const OPTIONS = [
  { key: "equal", label: "Equal" },
  { key: "value", label: "By order value" },
];

export default function FeeSplitToggle({ value, onChange, disabled }) {
  return (
    <div className="mt-4" role="group" aria-label="Fee split">
      <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-ink-soft">Fee split</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {OPTIONS.map((option) => (
          <button
            key={option.key}
            type="button"
            disabled={disabled}
            aria-pressed={value === option.key}
            aria-label={`Split the fee: ${option.label}`}
            onClick={() => onChange(option.key)}
            className={`${value === option.key ? chipOn : chipOff} disabled:opacity-40`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}