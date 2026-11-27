import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface GuideSectionProps {
  id: string;
  title: string;
  number?: string;
  label?: string;
  intro?: ReactNode;
  children: ReactNode;
  className?: string;
  printBreak?: boolean;
}

/** Seção do guia no padrão RIOS: rótulo, número em pílula terracota e título com fio. */
export const GuideSection = ({
  id,
  title,
  number,
  label,
  intro,
  children,
  className,
  printBreak,
}: GuideSectionProps) => {
  return (
    <section
      id={id}
      className={cn("rios-section", printBreak && "page-break", className)}
    >
      <div className="rios-section-inner">
        <header className="rios-section-head">
          {label && <span className="rot">{label}</span>}
          <h2 className="tit-secao">
            {number && <span className="num" aria-hidden>{number}</span>}
            <span className="t">{title}</span>
          </h2>
          {intro && <p className="rios-section-intro">{intro}</p>}
        </header>
        {children}
      </div>
    </section>
  );
};
