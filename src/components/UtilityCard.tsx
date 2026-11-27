import { ReactNode } from "react";
import { Clock, MapPin, Phone } from "lucide-react";
import { Materia, LinkMapa, mapaPorNome } from "@/components/jornal/Materia";
import { gravuraDaUtilidade } from "@/data/gravuras";

interface UtilityCardProps {
  name: string;
  description: string;
  address: string;
  neighborhood: string;
  hours: string;
  phone: string;
  website?: string;
  tips?: string;
  type?: "pharmacy" | "supermarket" | "bakery" | "petshop" | "store";
  distanceBadge?: ReactNode;
}

const TIPO: Record<string, string> = {
  pharmacy: "Farmácia",
  supermarket: "Mercado",
  bakery: "Padaria",
  petshop: "Pet shop",
  store: "Variedades",
};

export const UtilityCard = ({
  name,
  description,
  address,
  neighborhood,
  hours,
  phone,
  website,
  tips,
  type = "store",
  distanceBadge,
}: UtilityCardProps) => (
  <Materia
    // a gravura mostra o tipo de loja, não a fachada
    imagem={gravuraDaUtilidade(type, name)}
    alt={`Ilustração: ${TIPO[type]}`}
    chapeu={`${name.toLowerCase().includes("hortifruti") ? "Hortifruti" : TIPO[type]} · ${neighborhood}`}
    selo={distanceBadge}
    titulo={name}
    texto={description}
    linhas={
      <>
        <li>
          <MapPin aria-hidden />
          <span>{address}</span>
        </li>
        <li>
          <Clock aria-hidden />
          <span>{hours}</span>
        </li>
        {phone && (
          <li>
            <Phone aria-hidden />
            <a href={`tel:${phone.replace(/\D/g, "")}`}>{phone}</a>
          </li>
        )}
      </>
    }
    dica={tips}
    rotuloDica="Bom saber"
    acoes={
      <>
        <LinkMapa href={mapaPorNome(`${name} ${address}, Cabo Frio, RJ`)} />
        {website && (
          <a href={website} target="_blank" rel="noopener noreferrer" className="link-seta">
            Site
          </a>
        )}
      </>
    }
  />
);
