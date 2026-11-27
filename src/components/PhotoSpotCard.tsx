import { Camera, Clock } from "lucide-react";
import { DistanceBadge } from "./DistanceBadge";
import { Materia, LinkMapa } from "@/components/jornal/Materia";
import type { Gravura } from "@/data/gravuras";
import { useLanguage } from "@/contexts/LanguageContext";

interface PhotoSpotCardProps {
  name: string;
  city: string;
  bairro: string;
  bestWindow: string;
  angle: string;
  tip: string;
  mapsUrl: string;
  imagem?: Gravura;
  walkingMinutes: number | null;
  drivingMinutes: number | null;
  currentMode: "walking" | "driving";
  isFallback?: boolean;
  originAddress?: string;
}

export const PhotoSpotCard = ({
  name,
  city,
  bairro,
  bestWindow,
  angle,
  tip,
  mapsUrl,
  imagem,
  walkingMinutes,
  drivingMinutes,
  currentMode,
  isFallback,
  originAddress,
}: PhotoSpotCardProps) => {
  const { t } = useLanguage();

  const windowLabels: Record<string, string> = {
    "golden-sunrise": t("photospots.goldenSunrise"),
    "golden-sunset": t("photospots.goldenSunset"),
    "blue-hour": t("photospots.blueHour"),
    "golden-morning": t("photospots.goldenMorning"),
  };
  const cidade = city === "Armação dos Búzios" ? "Búzios" : city;

  return (
    <Materia
      imagem={imagem}
      alt={`${name}, ${city}`}
      chapeu={`${cidade} · ${bairro}`}
      selo={
        <DistanceBadge
          walkingMinutes={walkingMinutes}
          drivingMinutes={drivingMinutes}
          currentMode={currentMode}
          isFallback={isFallback}
          originAddress={originAddress}
        />
      }
      titulo={name}
      fichas={
        <span className="ficha forte">
          <Clock aria-hidden />
          {windowLabels[bestWindow] || bestWindow}
        </span>
      }
      linhas={
        <li>
          <Camera aria-hidden />
          <span>
            <strong>{t("common.angle")}:</strong> {angle}
          </span>
        </li>
      }
      dica={tip}
      rotuloDica="Truque do fotógrafo"
      acoes={<LinkMapa href={mapsUrl}>{t("common.howToGet")}</LinkMapa>}
    />
  );
};
