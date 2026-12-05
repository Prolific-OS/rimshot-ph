import type { ReactNode } from "react";

/**
 * The one heading block every home section uses: a small label, the title,
 * then the supporting line under it (never stranded off to the right).
 */
export function SectionHead({
  id,
  label,
  title,
  children,
  className = "",
}: {
  id: string;
  label?: string;
  title: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`sec-head max-w-[920px] ${className}`}>
      {label ? <p className="label">{label}</p> : null}
      <h2 id={id} className={`display h2 ${label ? "mt-4" : ""}`}>
        {title}
      </h2>
      {children ? <p className="lede mt-5 lg:mt-6">{children}</p> : null}
    </div>
  );
}
