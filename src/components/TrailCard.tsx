import { AlertTriangle, Clock, Mountain, Sun, Sunrise } from "lucide-react";
import { DistanceBadge } from "@/components/DistanceBadge";
import { Materia, LinkMapa } from "@/components/jornal/Materia";
import type { Gravura } from "@/data/gravuras";
import { Trail } from "@/data/trails";
import { useLanguage } from "@/contexts/LanguageContext";

interface TrailCardProps {
  trail: Trail;
  imagem?: Gravura;
  walkingMinutes: number | null;
  drivingMinutes: number | null;
  currentMode: "walking" | "driving";
  isFallback?: boolean;
  originAddress?: string;
}

export const TrailCard = ({
  trail,
  imagem,
  walkingMinutes,
  drivingMinutes,
  currentMode,
  isFallback = false,
  originAddress,
}: TrailCardProps) => {
  const { t } = useLanguage();
  const cidade = trail.cidade === "Armação dos Búzios" ? "Búzios" : trail.cidade;

  return (
    <Materia
      imagem={imagem}
      alt={`${trail.name}, ${trail.cidade}`}
      chapeu={`${trail.viewType} · ${cidade}${trail.bairro ? `, ${trail.bairro}` : ""}`}
      selo={
        <DistanceBadge
          walkingMinutes={walkingMinutes}
          drivingMinutes={drivingMinutes}
          currentMode={currentMode}
          isFallback={isFallback}
          originAddress={originAddress}
        />
      }
      titulo={trail.name}
      texto={trail.description}
      fichas={
        <>
          <span className="ficha forte">
            <Mountain aria-hidden />
            {trail.difficulty}
          </span>
          <span className="ficha">
            <Clock aria-hidden />
            {trail.timeTotal}
          </span>
          <span className="ficha">
            <Sun aria-hidden />
            {trail.exposure}
          </span>
        </>
      }
      linhas={
        <>
          <li>
            <Sunrise aria-hidden />
            <span>{trail.bestTime}</span>
          </li>
          <li>
            <AlertTriangle aria-hidden />
            <span>{trail.alerts}</span>
          </li>
        </>
      }
      acoes={<LinkMapa href={trail.mapsUrl}>{t("common.howToGet")}</LinkMapa>}
    />
  );
};
