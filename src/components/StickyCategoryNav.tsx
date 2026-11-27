import { useEffect, useRef } from "react";
import { useScrollSpy } from "@/hooks/useScrollSpy";
import { cn } from "@/lib/utils";
import riosLogo from "@/assets/rios-logo-mono.png";

export interface CategoryNavItem {
  id: string;
  label: string;
}

interface StickyCategoryNavProps {
  items: CategoryNavItem[];
}

export const StickyCategoryNav = ({ items }: StickyCategoryNavProps) => {
  const activeId = useScrollSpy(
    items.map((i) => i.id),
    { offset: 96 }
  );
  const containerRef = useRef<HTMLDivElement>(null);

  // mantém a pílula ativa à vista, rolando só o trilho (nunca a página)
  useEffect(() => {
    const trilho = containerRef.current;
    if (!activeId || !trilho) return;
    const el = trilho.querySelector<HTMLButtonElement>(`[data-nav-id="${activeId}"]`);
    if (el) {
      const alvo = el.offsetLeft - trilho.clientWidth / 2 + el.clientWidth / 2;
      trilho.scrollTo({ left: alvo, behavior: "smooth" });
    }
  }, [activeId]);

  const handleClick = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      const y = el.getBoundingClientRect().top + window.scrollY - 60;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  return (
    <nav className="rios-nav no-print" aria-label="Categorias">
      <div className="mx-auto flex max-w-[1180px] items-center gap-3 pl-4 md:pl-6">
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="hidden md:inline-flex shrink-0 items-center"
          aria-label="Voltar ao início"
        >
          <img src={riosLogo} alt="RIOS" className="rios-nav-logo" />
        </button>
        <span className="hidden md:block h-5 w-px bg-fio shrink-0" aria-hidden />
        <div
          ref={containerRef}
          className="flex gap-1.5 overflow-x-auto scrollbar-none py-2 pr-4"
        >
          {items.map((item) => {
            const active = item.id === activeId;
            return (
              <button
                key={item.id}
                data-nav-id={item.id}
                onClick={() => handleClick(item.id)}
                className={cn(
                  "shrink-0 rounded-full px-4 h-10 inline-flex items-center justify-center",
                  "font-sans text-[13px] font-extrabold transition-colors whitespace-nowrap",
                  active
                    ? "bg-terra-forte text-white shadow-sm"
                    : "text-tinta-suave hover:text-noite hover:bg-white"
                )}
                aria-current={active ? "true" : undefined}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};
