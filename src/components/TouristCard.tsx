import { ReactNode } from "react";
import { Materia, LinkMapa, mapaPorNome } from "@/components/jornal/Materia";
import type { Gravura } from "@/data/gravuras";

interface TouristCardProps {
  name: string;
  description: string;
  location: string;
  /** Cidade, para a busca no mapa cair no lugar certo. */
  city?: string;
  tips?: string;
  type?: "beach" | "landmark" | "viewpoint" | "island";
  distanceBadge?: ReactNode;
  imagem?: Gravura;
  abre?: boolean;
}

const TIPO: Record<string, string> = {
  beach: "Praia",
  island: "Ilha",
  landmark: "Passeio",
  viewpoint: "Mirante",
};

export const TouristCard = ({
  name,
  description,
  location,
  city = "Cabo Frio",
  tips,
  type,
  distanceBadge,
  imagem,
  abre,
}: TouristCardProps) => (
  <Materia
    imagem={imagem}
    alt={`${name}, ${location}`}
    chapeu={`${TIPO[type ?? "beach"] ?? "Praia"} · ${location}`}
    selo={distanceBadge}
    titulo={name}
    texto={description}
    dica={tips}
    abre={abre}
    acoes={<LinkMapa href={mapaPorNome(`${name} ${city}, RJ`)} />}
  />
);
