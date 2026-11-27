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

/** Caderno do jornal: fio duplo, número, rótulo, título grande e abertura em colunas. */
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
  const curto = typeof intro === "string" && intro.length < 170;
  return (
    <section id={id} className={cn("caderno", printBreak && "page-break", className)}>
      <div className="miolo">
        <header className="caderno-cabeca">
          <div className="caderno-faixa">
            <span className="caderno-num">
              Caderno {number && <b>{number}</b>}
            </span>
            {label && <span>{label}</span>}
          </div>
          <h2 className="caderno-titulo">{title}</h2>
          {intro && <p className={cn("caderno-intro", curto && "curto")}>{intro}</p>}
        </header>
        {children}
      </div>
    </section>
  );
};
