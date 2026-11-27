import { ArrowDown, Waves, Utensils, ShoppingCart, Palmtree, Mountain, Camera, Route } from "lucide-react";
import { WeatherWidget } from "@/components/WeatherWidget";
import { HeaderEvents } from "@/components/HeaderEvents";
import { LanguageSelector } from "@/components/LanguageSelector";
import heroImage from "@/assets/hero-cabo-frio.jpg";
import riosLogo from "@/assets/rios-logo-mono.png";

interface RiosCoverProps {
  onNavigate: (id: string) => void;
  onBuildItinerary: () => void;
}

const ATALHOS = [
  { id: "praias", label: "Praias", icon: Waves },
  { id: "gastronomia", label: "Onde comer", icon: Utensils },
  { id: "utilidades", label: "Mercado e farmácia", icon: ShoppingCart },
  { id: "arraial", label: "Arraial e Búzios", icon: Palmtree },
  { id: "trilhas", label: "Trilhas", icon: Mountain },
  { id: "fotospots", label: "Melhores fotos", icon: Camera },
];

export const RiosCover = ({ onNavigate, onBuildItinerary }: RiosCoverProps) => {
  return (
    <header className="rios-cover">
      <img
        src={heroImage}
        alt=""
        aria-hidden
        className="rios-cover-foto"
        loading="eager"
      />

      {/* barra do topo */}
      <div className="rios-cover-topo relative z-10">
        <img src={riosLogo} alt="RIOS Hospedagens" className="rios-cover-logo logo-branco" />
        <div className="flex items-center gap-2">
          <WeatherWidget />
          <HeaderEvents />
          <LanguageSelector />
        </div>
      </div>

      {/* conteúdo */}
      <div className="rios-cover-corpo relative z-10">
        <span className="chip">Guia do hóspede · Região dos Lagos</span>

        <h1 className="rios-cover-titulo">
          Cabo Frio do jeito de <em>quem mora aqui</em>
        </h1>

        <p className="rios-cover-sub">
          As praias que a gente frequenta, onde comer bem, o mercado mais perto da sua casa,
          trilhas e passeios para Arraial do Cabo e Búzios.
        </p>

        <div className="rios-cover-acoes">
          <button type="button" className="btn-terra" onClick={() => onNavigate("praias")}>
            Começar pelas praias
            <ArrowDown className="h-4 w-4" />
          </button>
          <button type="button" className="btn-vidro" onClick={onBuildItinerary}>
            <Route className="h-4 w-4" />
            Montar meu roteiro
          </button>
        </div>

        <nav className="rios-atalhos" aria-label="Atalhos do guia">
          {ATALHOS.map(({ id, label, icon: Icon }) => (
            <button key={id} type="button" className="rios-atalho" onClick={() => onNavigate(id)}>
              <Icon aria-hidden />
              <span>{label}</span>
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
};
