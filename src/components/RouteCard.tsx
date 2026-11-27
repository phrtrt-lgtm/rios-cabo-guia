import { AlertTriangle, Clock, Droplet, MapPin, TrendingUp } from "lucide-react";
import { DistanceBadge } from "./DistanceBadge";
import { Materia, LinkMapa } from "@/components/jornal/Materia";
import type { Gravura } from "@/data/gravuras";
import { useLanguage } from "@/contexts/LanguageContext";

interface RouteCardProps {
  name: string;
  city: string;
  distance_km: number;
  gain_m: number;
  surface: string;
  description: string;
  startName: string;
  startMapsUrl: string;
  hydrationPoints: { name: string }[];
  recommendedTime: string;
  warnings: string;
  imagem?: Gravura;
  walkingMinutes: number | null;
  drivingMinutes: number | null;
  currentMode: "walking" | "driving";
  isFallback?: boolean;
  originAddress?: string;
}

export const RouteCard = ({
  name,
  city,
  distance_km,
  gain_m,
  surface,
  description,
  startName,
  startMapsUrl,
  hydrationPoints,
  recommendedTime,
  warnings,
  imagem,
  walkingMinutes,
  drivingMinutes,
  currentMode,
  isFallback,
  originAddress,
}: RouteCardProps) => {
  const { t } = useLanguage();

  return (
    <Materia
      imagem={imagem}
      alt={`${name}, ${city}`}
      chapeu={`${city} · ${surface}`}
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
      texto={description}
      fichas={
        <>
          <span className="ficha forte">{String(distance_km).replace(".", ",")} km</span>
          <span className="ficha">
            <TrendingUp aria-hidden />
            {gain_m} m de subida
          </span>
          <span className="ficha">
            <Clock aria-hidden />
            {recommendedTime}
          </span>
        </>
      }
      linhas={
        <>
          <li>
            <MapPin aria-hidden />
            <span>
              <strong>{t("common.start")}:</strong> {startName}
            </span>
          </li>
          {hydrationPoints.length > 0 && (
            <li>
              <Droplet aria-hidden />
              <span>{hydrationPoints.map((p) => p.name).join(", ")}</span>
            </li>
          )}
          {warnings && (
            <li>
              <AlertTriangle aria-hidden />
              <span>{warnings}</span>
            </li>
          )}
        </>
      }
      acoes={<LinkMapa href={startMapsUrl}>{t("common.howToGet")}</LinkMapa>}
    />
  );
};
