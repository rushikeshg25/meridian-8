import type { ReactNode } from "react";

/**
 * The recurring synth-panel container. Every section of the page
 * is a module with a silkscreen eyebrow, a patch-point dot, and an
 * optional signal-flow readout on the right (e.g. "OSC → FILTER").
 */
export function Module({
  label,
  signal,
  patchColor,
  id,
  className,
  children,
}: {
  label: string;
  signal?: string;
  patchColor?: string;
  id?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className={`module${className ? ` ${className}` : ""}`}
      aria-label={label}
    >
      <header className="module__header">
        <span
          className="patch"
          style={patchColor ? { ["--patch" as string]: patchColor } : undefined}
          aria-hidden="true"
        />
        <span className="eyebrow">{label}</span>
        {signal && <span className="module__signal">{signal}</span>}
      </header>
      <div className="module__body">{children}</div>
    </section>
  );
}
