import { ReactNode } from "react";
import { Clock, MapPin } from "lucide-react";
import { Materia, LinkMapa, mapaPorNome } from "@/components/jornal/Materia";
import { gravuraDaCozinha } from "@/data/gravuras";

interface RestaurantCardProps {
  name: string;
  description: string;
  address: string;
  hours?: string;
  priceRange: string;
  link?: string;
  category: string;
  /** Cidade, para a busca no mapa. */
  city?: string;
  distanceBadge?: ReactNode;
}

const FAIXA: Record<string, string> = {
  $: "Em conta",
  $$: "Preço médio",
  $$$: "Mais caro",
};

export const RestaurantCard = ({
  name,
  description,
  address,
  hours,
  priceRange,
  link,
  category,
  city = "Cabo Frio",
  distanceBadge,
}: RestaurantCardProps) => (
  <Materia
    // a gravura mostra o tipo de cozinha, não o estabelecimento
    imagem={gravuraDaCozinha(category)}
    alt={`Ilustração: ${category}`}
    chapeu={category}
    selo={distanceBadge}
    titulo={name}
    texto={description}
    fichas={
      <span className="ficha forte" title={FAIXA[priceRange]}>
        {priceRange} · {FAIXA[priceRange] ?? ""}
      </span>
    }
    linhas={
      <>
        <li>
          <MapPin aria-hidden />
          <span>{address}</span>
        </li>
        {hours && (
          <li>
            <Clock aria-hidden />
            <span>{hours}</span>
          </li>
        )}
      </>
    }
    acoes={
      <>
        <LinkMapa href={mapaPorNome(`${name} ${address}, ${city}, RJ`)} />
        {link && (
          <a href={link} target="_blank" rel="noopener noreferrer" className="link-seta">
            Cardápio
          </a>
        )}
      </>
    }
  />
);
