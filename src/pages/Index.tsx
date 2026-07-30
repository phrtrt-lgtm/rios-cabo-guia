import { useState, useMemo, useRef, useEffect } from "react";
import { GuideSection } from "@/components/GuideSection";
import { RestaurantCard } from "@/components/RestaurantCard";
import { UtilityCard } from "@/components/UtilityCard";
import { TouristCard } from "@/components/TouristCard";
import { DistanceWidget } from "@/components/DistanceWidget";
import { DistanceBadge } from "@/components/DistanceBadge";
import { ItineraryBuilder } from "@/components/ItineraryBuilder";
import { TouristChatbot } from "@/components/TouristChatbot";
import { HeaderEvents } from "@/components/HeaderEvents";
import { LanguageSelector } from "@/components/LanguageSelector";
import { RiosCover } from "@/components/RiosCover";
import { RiosFooter } from "@/components/RiosFooter";
import { StickyCategoryNav } from "@/components/StickyCategoryNav";
import { useIllustrations } from "@/hooks/useIllustrations";

import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import { MapPin, Phone, Clock, ExternalLink, Menu, Home, Utensils, ShoppingBag, Info, Waves, Landmark, Mountain, Palmtree, Navigation, Plus, Filter, Download, Camera, Route, Map as MapIcon, FileDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { distanceService, ETAResult } from "@/services/distance.service";
import { allPlaces, touristPlaces, utilityPlaces, arraialPlaces, buziosPlaces } from "@/data/places";
import { trails } from "@/data/trails";
import { TrailCard } from "@/components/TrailCard";
import { photospots } from "@/data/photospots";
import { PhotoSpotCard } from "@/components/PhotoSpotCard";
import { PhotoSpotsMap } from "@/components/PhotoSpotsMap";
import { runningRoutes, extensionRoutes } from "@/data/routes";
import { getPlaceImage } from "@/data/placeImages";
import { RouteCard } from "@/components/RouteCard";
import { WeatherWidget } from "@/components/WeatherWidget";
import heroImage from "@/assets/hero-cabo-frio.jpg";
import mapImage from "@/assets/map-illustration.jpg";
import riosLogo from "@/assets/rios-logo-full.png";
import riosLogoHeader from "@/assets/rios-logo-header.png";
import riosLogoFooter from "@/assets/rios-logo-footer.png";


// Beach images
import praiaDoForteImg from "@/assets/beaches/praia-do-forte.jpg";
import ilhaDoJaponesImg from "@/assets/beaches/ilha-do-japones.jpg";
import praiaDoP from "@/assets/beaches/praia-do-pero.jpg";
import forteSaoMateusImg from "@/assets/beaches/forte-sao-mateus.jpg";
import morroDaGuiaImg from "@/assets/beaches/morro-da-guia.jpg";
import bairroPassagemImg from "@/assets/beaches/bairro-passagem.jpg";

// Utility images
import drogaRaiaImg from "@/assets/utilities/droga-raia.jpg";
import drogariaPachecoImg from "@/assets/utilities/drogaria-pacheco.jpg";
import supermercadoCaroneImg from "@/assets/utilities/supermercado-carone.jpg";
import supermercadoExtraImg from "@/assets/utilities/supermercado-extra.jpg";
import supermercadoPrincesaImg from "@/assets/utilities/supermercado-princesa.jpg";
import hortifrutiGreenFruitImg from "@/assets/utilities/hortifruti-green-fruit.jpg";
import lojasAmericanasImg from "@/assets/utilities/lojas-americanas.jpg";
import padariaRemmarImg from "@/assets/utilities/padaria-remmar.jpg";
import padariaDupaoImg from "@/assets/utilities/padaria-dupao.jpg";
import pesEPatasImg from "@/assets/utilities/pes-e-patas.jpg";
import racoesECiaImg from "@/assets/utilities/racoes-e-cia.jpg";

// Descrições e dicas dos lugares
const placeInfo: Record<string, { description: string; tips?: string }> = {
  'praia-do-forte': {
    description: 'A praia mais famosa de Cabo Frio, com extensa faixa de areia, quiosques e infraestrutura completa. Águas calmas, ideal para famílias.',
    tips: 'Fica mais movimentada aos finais de semana. Chegue cedo para garantir estacionamento.',
  },
  'ilha-do-japones': {
    description: 'Águas cristalinas e rasas, perfeita para relaxar. Acessível a pé na maré baixa. Verifique a tábua de marés antes de ir.',
    tips: 'Melhor horário: maré baixa. Leve água e protetor solar - não há estrutura na ilha.',
  },
  'pero-conchas': {
    description: 'Praias mais afastadas, com ondas para surf. Conchas oferece trilhas curtas e visual deslumbrante. Ótimas para quem busca natureza.',
    tips: 'Praia do Peró é perfeita para surfistas. Praia das Conchas tem trilhas e piscinas naturais.',
  },
  'reserva-do-pero': {
    description: 'Praia selvagem e preservada com dunas e vegetação nativa. Águas cristalinas e ambiente tranquilo, ideal para quem busca contato com a natureza.',
    tips: 'Praia mais isolada, leve água e lanches. Caminhada pela areia pode ser longa. Ideal para fotos e contemplação.',
  },
  'forte-sao-mateus': {
    description: 'Fortificação do século XVII com vista panorâmica da cidade. Museu e área histórica. Visite ao entardecer para fotos incríveis.',
    tips: 'Entrada gratuita. Funciona Ter-Dom, 9h-17h. Ótimo para fotos do pôr do sol.',
  },
  'morro-da-guia': {
    description: 'Mirante com farol e vista espetacular de 360° da cidade e do oceano. Trilha curta e acessível. Imperdível ao nascer ou pôr do sol.',
    tips: 'Trilha curta (15 min). Leve água e use calçado confortável. Vista de 360° vale cada passo.',
  },
  'bairro-passagem': {
    description: 'Bairro histórico e charmoso, com casas coloridas, canal, restaurantes à beira d\'água e artesanato local. Perfeito para passeio a pé e gastronomia.',
    tips: 'Fim de tarde é ideal. Experimente os restaurantes de frutos do mar e explore as lojinhas de artesanato.',
  },
  // Arraial do Cabo
  'prainhas-pontal-atalaia': {
    description: 'Mirantes e faixa de areia clara com águas cristalinas. A escadaria famosa leva a prainhas de beleza única.',
    tips: 'Chegue cedo para evitar multidões. Use calçado confortável para a escadaria. Leve água e protetor solar.',
  },
  'praia-do-forno': {
    description: 'Mar geralmente calmo, águas transparentes. Acesso por trilha curta (15-20 min) ou barco-táxi.',
    tips: 'Trilha leve mas leve água. Barco-táxi opera da Praia dos Anjos (R$ 10-15). Snorkel recomendado.',
  },
  'praia-do-farol': {
    description: 'Considerada uma das praias mais bonitas do Brasil. Acesso controlado pela Marinha, apenas por passeio de barco autorizado.',
    tips: 'Reserve passeio com antecedência. Permanência limitada (30-40 min). Proibido levar comida e bebida.',
  },
  'praia-grande-arraial': {
    description: 'Faixa longa de areia clara, ótima para caminhadas. Pôr do sol clássico, geralmente com mais vento.',
    tips: 'Melhor para fim de tarde. Boa estrutura de quiosques. Menos lotada que outras praias.',
  },
  'prainha-arraial': {
    description: 'Bom acesso urbano, mar calmo em dias favoráveis. Pequena e charmosa, ótima para famílias.',
    tips: 'Chegue cedo aos finais de semana. Próxima ao centro, fácil acesso a restaurantes.',
  },
  'praia-dos-anjos': {
    description: 'Marina e ponto de saída para passeios de barco e mergulho. Muitos restaurantes de frutos do mar.',
    tips: 'Contrate passeios aqui. Experimente os restaurantes locais. Estacionamento pode ser difícil.',
  },
  'gruta-azul-arraial': {
    description: 'Gruta submersa com águas azul-turquesa intenso. Acessível apenas por passeio de barco.',
    tips: 'Incluída na maioria dos passeios de barco. Mergulho opcional dentro da gruta.',
  },
  // Búzios
  'praia-geribá': {
    description: 'Praia ampla, boa para surf e ambiente jovem. Próxima ao Porto da Barra. Muitos beach clubs.',
    tips: 'Ótima estrutura de quiosques e beach clubs. Mais agitada aos finais de semana. Boa para esportes.',
  },
  'praia-ferradurinha': {
    description: 'Pequena enseada com águas calmas, perfeita para SUP e caiaque. Visual de cartão-postal.',
    tips: 'Ideal para crianças pelo mar calmo. Aluguel de equipamentos disponível. Chegue cedo.',
  },
  'praia-ferradura': {
    description: 'Enseada maior com mar mais calmo e estrutura. Boa opção para famílias.',
    tips: 'Menos agitada que Geribá. Boa estrutura de beach clubs. Estacionamento disponível.',
  },
  'praia-joao-fernandes': {
    description: 'Estrutura completa de praia com belas vistas. Águas claras, boa para snorkel.',
    tips: 'Reserve cadeiras e guarda-sol com antecedência. Restaurantes na praia. Táxi aquático disponível.',
  },
  'praia-azeda': {
    description: 'Praias cênicas e pequenas, acesso por escadaria. Águas cristalinas e calmas.',
    tips: 'Escadaria tem 200+ degraus. Leve apenas o essencial. Azedinha é menor e mais tranquila.',
  },
  'praia-tartaruga': {
    description: 'Ótima para pôr do sol, mar calmo. Boa estrutura de quiosques.',
    tips: 'Reserve lugar para o pôr do sol. Fica bem próxima ao centro. Fácil acesso.',
  },
  'praia-brava': {
    description: 'Vibe mais selvagem e natural. Atenção a correntes e vento. Boa para surf.',
    tips: 'Mar pode ser agitado - cuidado ao entrar. Menos estrutura. Para quem busca tranquilidade.',
  },
  'orla-bardot': {
    description: 'Passeio à beira-mar com estátuas e casario charmoso. Conecta com a Rua das Pedras.',
    tips: 'Ótimo para fotos. Melhor no fim da tarde. Muitos restaurantes e lojinhas.',
  },
  'porto-da-barra': {
    description: 'Complexo à beira-mar com vários restaurantes. Famoso pelo pôr do sol em Manguinhos.',
    tips: 'Chegue 1h antes do pôr do sol para garantir mesa. Reserve com antecedência aos finais de semana.',
  },
  'rua-das-pedras': {
    description: 'Eixo gastronômico e de compras. Bares, restaurantes e lojas. Noite movimentada.',
    tips: 'Fica lotada à noite. Reserve restaurantes. Ótima para passear e jantar.',
  },
};

// Trail filter chips — replaces the four <select> dropdowns with tap-friendly
// toggle chips. Toggling is purely visual for now (matches the pre-existing
// non-functional selects); filtered listing per-city remains section-scoped.
const TRAIL_FILTER_GROUPS: { key: string; label: string; options: string[] }[] = [
  { key: 'cidade', label: 'Cidade', options: ['Cabo Frio', 'Arraial do Cabo', 'Búzios'] },
  { key: 'nivel', label: 'Nível', options: ['Fácil', 'Fácil-Moderado', 'Moderado'] },
  { key: 'duracao', label: 'Duração', options: ['<1h', '1-2h', '2-4h'] },
  { key: 'vista', label: 'Vista', options: ['Mirante', 'Costão', 'Piscinas', 'Dunas', 'Praia'] },
];

const TrailFilters = () => {
  const [active, setActive] = useState<Record<string, Set<string>>>({});
  const toggle = (group: string, opt: string) => {
    setActive((prev) => {
      const set = new Set(prev[group] ?? []);
      if (set.has(opt)) set.delete(opt);
      else set.add(opt);
      return { ...prev, [group]: set };
    });
  };
  return (
    <div className="mb-8 space-y-3">
      <div className="flex items-center gap-2">
        <Filter className="h-4 w-4 text-secondary" />
        <h3 className="font-semibold text-secondary text-sm">Filtrar trilhas</h3>
      </div>
      {TRAIL_FILTER_GROUPS.map((group) => (
        <div key={group.key}>
          <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground font-semibold mb-1.5">
            {group.label}
          </p>
          <div className="rios-chip-row -mx-1 px-1">
            {group.options.map((opt) => (
              <button
                key={opt}
                type="button"
                className="rios-chip tap-target"
                data-active={active[group.key]?.has(opt) ? 'true' : 'false'}
                onClick={() => toggle(group.key, opt)}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};


const Index = () => {
  const { t } = useLanguage();
  const { getIllustration } = useIllustrations();

  // Map a restaurant category label to a cuisine slug for illustrations.
  const cuisineSlug = (category: string): string => {
    const c = category.toLowerCase();
    if (c.includes('italian')) return 'cuisine-italian';
    if (c.includes('mediterr')) return 'cuisine-mediterranean';
    if (c.includes('japon') || c.includes('japan') || c.includes('sushi')) return 'cuisine-japanese';
    if (c.includes('asi') || c.includes('orient') || c.includes('chin') || c.includes('thai')) return 'cuisine-asian';
    if (c.includes('mar') || c.includes('peix') || c.includes('seafood') || c.includes('fruto')) return 'cuisine-seafood';
    if (c.includes('brasil') || c.includes('brazil') || c.includes('regional')) return 'cuisine-brazilian';
    if (c.includes('pizz')) return 'cuisine-pizza';
    if (c.includes('burger') || c.includes('hamb')) return 'cuisine-burger';
    if (c.includes('caf') || c.includes('coffee') || c.includes('bistr')) return 'cuisine-cafe';
    if (c.includes('vegan') || c.includes('veget')) return 'cuisine-vegan';
    return 'cuisine-brazilian';
  };

  const [origin, setOrigin] = useState<{ lat: number; lng: number; address: string } | null>(null);
  const [etas, setEtas] = useState<ETAResult[]>([]);
  const [currentMode, setCurrentMode] = useState<'walking' | 'driving'>('driving');
  const [isLoading, setIsLoading] = useState(false);
  const [sortByTime, setSortByTime] = useState(false);
  const [itineraryBuilderOpen, setItineraryBuilderOpen] = useState(false);
  const [showPhotoSpotsMap, setShowPhotoSpotsMap] = useState(false);

  const [itineraryCount, setItineraryCount] = useState(0);
  const [fabPulse, setFabPulse] = useState(false);
  const prevCountRef = useRef(0);

  useEffect(() => {
    if (itineraryCount > prevCountRef.current) {
      setFabPulse(true);
      const t = setTimeout(() => setFabPulse(false), 700);
      prevCountRef.current = itineraryCount;
      return () => clearTimeout(t);
    }
    prevCountRef.current = itineraryCount;
  }, [itineraryCount]);


  const getPlaceDescription = (placeId: string) => placeInfo[placeId]?.description || '';
  const getPlaceTips = (placeId: string) => placeInfo[placeId]?.tips;

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    element?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleOriginSet = async (newOrigin: { lat: number; lng: number; address: string }) => {
    setOrigin(newOrigin);
    setIsLoading(true);
    
    try {
      const results = await distanceService.batchCalculateETAs(newOrigin, allPlaces);
      setEtas(results);
    } catch (error) {
      console.error('Erro ao calcular distâncias:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleModeChange = (mode: 'walking' | 'driving') => {
    setCurrentMode(mode);
  };

  const handleSortByTime = () => {
    setSortByTime(!sortByTime);
  };

  const handleExportPhotoSpotsPDF = () => {
    // Se o mapa não estiver visível, mostrar temporariamente
    const mapWasHidden = !showPhotoSpotsMap;
    if (mapWasHidden) {
      setShowPhotoSpotsMap(true);
      // Aguardar o mapa renderizar antes de imprimir
      setTimeout(() => {
        document.body.classList.add('printing-photospots');
        window.print();
        document.body.classList.remove('printing-photospots');
        setShowPhotoSpotsMap(false);
      }, 500);
    } else {
      document.body.classList.add('printing-photospots');
      window.print();
      document.body.classList.remove('printing-photospots');
    }
  };

  const getETA = (placeId: string) => {
    return etas.find(eta => eta.placeId === placeId);
  };

  // Ordenar cards por tempo se ativado
  const sortedTouristPlaces = useMemo(() => {
    if (!sortByTime || !origin) return touristPlaces;
    
    return [...touristPlaces].sort((a, b) => {
      const etaA = getETA(a.id);
      const etaB = getETA(b.id);
      if (!etaA || !etaB) return 0;
      
      const timeA = currentMode === 'walking' ? etaA.walkingMinutes : etaA.drivingMinutes;
      const timeB = currentMode === 'walking' ? etaB.walkingMinutes : etaB.drivingMinutes;
      return timeA - timeB;
    });
  }, [sortByTime, origin, etas, currentMode]);

  const sortedUtilityPlaces = useMemo(() => {
    if (!sortByTime || !origin) return utilityPlaces;
    
    return [...utilityPlaces].sort((a, b) => {
      const etaA = getETA(a.id);
      const etaB = getETA(b.id);
      if (!etaA || !etaB) return 0;
      
      const timeA = currentMode === 'walking' ? etaA.walkingMinutes : etaA.drivingMinutes;
      const timeB = currentMode === 'walking' ? etaB.walkingMinutes : etaB.drivingMinutes;
      return timeA - timeB;
    });
  }, [sortByTime, origin, etas, currentMode]);

  return (
    <div className="min-h-screen bg-background">
      {/* Cover */}
      <RiosCover onExplore={() => scrollToSection('praias')} />

      {/* Sticky category navigation with scrollspy */}
      <StickyCategoryNav
        items={[
          { id: 'praias', label: t('nav.beaches') },
          { id: 'utilidades', label: t('nav.utilities') },
          { id: 'gastronomia', label: t('nav.gastronomy') },
          { id: 'arraial', label: t('nav.arraial') },
          { id: 'buzios', label: t('nav.buzios') },
          { id: 'trilhas', label: t('nav.trails') },
          { id: 'fotospots', label: t('nav.photospots') },
          { id: 'rotas', label: t('nav.routes') },
          { id: 'sobre', label: t('nav.about') },
        ]}
      />

      {/* Distance Widget */}
      <div className="no-print">
        <DistanceWidget 
          onOriginSet={handleOriginSet}
          onModeChange={handleModeChange}
          onSortByTime={handleSortByTime}
          currentMode={currentMode}
          isLoading={isLoading}
        />
      </div>

      {/* Floating Itinerary Builder FAB (compact circular) */}
      <button
        onClick={() => setItineraryBuilderOpen(true)}
        aria-label={t("common.buildItinerary")}
        className={cn(
          "fixed right-5 bottom-5 md:right-8 md:bottom-8 z-50 no-print",
          "h-14 w-14 rounded-full bg-secondary text-secondary-foreground",
          "shadow-lg hover:bg-secondary/90 transition-colors",
          "inline-flex items-center justify-center",
          fabPulse && "rios-pulse-once"
        )}
      >
        <Route className="h-6 w-6" />
        {itineraryCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[22px] h-[22px] px-1.5 rounded-full bg-primary text-primary-foreground text-[11px] font-semibold inline-flex items-center justify-center border-2 border-background">
            {itineraryCount}
          </span>
        )}
      </button>

      {/* Itinerary Builder Modal */}
      <ItineraryBuilder
        open={itineraryBuilderOpen}
        onOpenChange={setItineraryBuilderOpen}
        currentOrigin={origin}
        currentEtas={etas.reduce((acc, eta) => {
          acc[eta.placeId] = {
            walking: eta.walkingMinutes,
            driving: eta.drivingMinutes,
            isFallback: eta.isFallback
          };
          return acc;
        }, {} as { [key: string]: { walking: number; driving: number; isFallback?: boolean } })}
        currentMode={currentMode}
        onItemCountChange={setItineraryCount}
      />


      {/* Praias */}
      <GuideSection id="praias" number="01" label="Litoral" title={t("section.beaches")} printBreak>
        <div className="rios-card-grid">
          {sortedTouristPlaces.map((place) => {
            const eta = getETA(place.id);
            const photo = getPlaceImage(place.id);
            return (
              <TouristCard 
                key={place.id}
                name={place.name}
                description={getPlaceDescription(place.id)}
                location={place.bairro || 'Cabo Frio'}
                tips={getPlaceTips(place.id)}
                type={place.category as any}
                imageUrl={getIllustration(place.id) ?? photo?.src}
                imageCredit={photo?.credit}
                distanceBadge={eta && origin ? (
                  <DistanceBadge 
                    walkingMinutes={eta.walkingMinutes}
                    drivingMinutes={eta.drivingMinutes}
                    currentMode={currentMode}
                    isFallback={eta.isFallback}
                    originAddress={origin.address}
                  />
                ) : undefined}
              />
            );
          })}
        </div>
      </GuideSection>

      {/* Utilidades */}
      <GuideSection id="utilidades" number="02" label="Do dia a dia" title={t("section.utilities")} className="bg-muted/30" printBreak>
        <p className="text-muted-foreground mb-8">
          {t("utilities.intro")}
        </p>

        {/* Farmácias */}
        <div className="mb-12">
          <h3 className="text-2xl font-semibold text-secondary mb-6">{t("category.pharmacies")}</h3>
          <div className="rios-card-grid">
            <UtilityCard 
              name="Droga Raia"
              description="Rede nacional com atendimento ágil e produtos de saúde, beleza e perfumaria. Ideal para compras de última hora."
              address="Av. Henrique Terra, 1700 - Shopping Park Lagos"
              neighborhood="Palmeiras"
              hours="Diariamente 8h-22h"
              phone="(22) 2648-3400"
              website="https://www.drogaraia.com.br"
              tips="Delivery disponível. Aceita principais cartões e tem programa de fidelidade."
              type="pharmacy"
              distanceBadge={origin && getETA('droga-raia') ? (
                <DistanceBadge 
                  walkingMinutes={getETA('droga-raia')?.walkingMinutes || null}
                  drivingMinutes={getETA('droga-raia')?.drivingMinutes || null}
                  currentMode={currentMode}
                  isFallback={getETA('droga-raia')?.isFallback}
                  originAddress={origin.address}
                />
              ) : undefined}
            />
            <UtilityCard 
              name="Drogaria Pacheco"
              description="Farmácia completa com setor de manipulação, cosméticos e conveniência. Atendimento profissional."
              address="Av. Assunção, 850 - Centro"
              neighborhood="Centro"
              hours="Seg-Sáb 7h-22h, Dom 8h-20h"
              phone="(22) 2645-7100"
              website="https://www.drogariaspacheco.com.br"
              tips="Programa de descontos para idosos. Estacionamento próprio."
              type="pharmacy"
              distanceBadge={origin && getETA('drogaria-pacheco') ? (
                <DistanceBadge 
                  walkingMinutes={getETA('drogaria-pacheco')?.walkingMinutes || null}
                  drivingMinutes={getETA('drogaria-pacheco')?.drivingMinutes || null}
                  currentMode={currentMode}
                  isFallback={getETA('drogaria-pacheco')?.isFallback}
                  originAddress={origin.address}
                />
              ) : undefined}
            />
          </div>
        </div>

        {/* Supermercados */}
        <div className="mb-12">
          <h3 className="text-2xl font-semibold text-secondary mb-6">Supermercados & Hortifruti</h3>
          <div className="rios-card-grid">
            <UtilityCard 
              name="Supermercado Carone"
              description="Supermercado regional com boa variedade de produtos, açougue próprio e seção de hortifruti. Preços competitivos."
              address="Av. Júlia Kubitschek, 550 - Braga"
              neighborhood="Braga"
              hours="Seg-Sáb 7h-21h, Dom 7h-20h"
              phone="(22) 2647-5200"
              website="https://www.carone.com.br"
              tips="Estacionamento amplo. Delivery disponível via app próprio."
              type="supermarket"
              distanceBadge={origin && getETA('supermercado-carone') ? (
                <DistanceBadge 
                  walkingMinutes={getETA('supermercado-carone')?.walkingMinutes || null}
                  drivingMinutes={getETA('supermercado-carone')?.drivingMinutes || null}
                  currentMode={currentMode}
                  isFallback={getETA('supermercado-carone')?.isFallback}
                  originAddress={origin.address}
                />
              ) : undefined}
            />
            <UtilityCard 
              name="Supermercado Extra"
              description="Hipermercado com grande variedade de produtos alimentícios, eletrodomésticos e utilidades. Compras grandes."
              address="Av. Henrique Terra, 1580 - Novo Portinho"
              neighborhood="Novo Portinho"
              hours="Seg-Sáb 7h-22h, Dom 7h-21h"
              phone="(22) 2649-7800"
              website="https://www.paodeacucar.com"
              tips="Praça de alimentação interna. Cartão fidelidade com descontos."
              type="supermarket"
              distanceBadge={origin && getETA('supermercado-extra') ? (
                <DistanceBadge 
                  walkingMinutes={getETA('supermercado-extra')?.walkingMinutes || null}
                  drivingMinutes={getETA('supermercado-extra')?.drivingMinutes || null}
                  currentMode={currentMode}
                  isFallback={getETA('supermercado-extra')?.isFallback}
                  originAddress={origin.address}
                />
              ) : undefined}
            />
            <UtilityCard 
              name="Supermercado Princesa"
              description="Mercado de bairro com atendimento familiar e produtos frescos. Ótimo para compras rápidas do dia a dia."
              address="Rua Jorge Lóssio, 245 - Vila Nova"
              neighborhood="Vila Nova"
              hours="Seg-Sáb 7h-20h, Dom 7h-13h"
              phone="(22) 2643-2100"
              tips="Aceita encomendas de pães e bolos. Entrega local."
              type="supermarket"
              distanceBadge={origin && getETA('supermercado-princesa') ? (
                <DistanceBadge 
                  walkingMinutes={getETA('supermercado-princesa')?.walkingMinutes || null}
                  drivingMinutes={getETA('supermercado-princesa')?.drivingMinutes || null}
                  currentMode={currentMode}
                  isFallback={getETA('supermercado-princesa')?.isFallback}
                  originAddress={origin.address}
                />
              ) : undefined}
            />
            <UtilityCard 
              name="Hortifruti Green Fruit"
              description="Especializado em frutas, verduras e legumes orgânicos e convencionais. Produtos sempre frescos e de qualidade."
              address="Av. Assunção, 1120 - Centro"
              neighborhood="Centro"
              hours="Seg-Sáb 6h-20h, Dom 6h-14h"
              phone="(22) 2645-9300"
              tips="Delivery rápido na região. Sucos naturais feitos na hora."
              type="supermarket"
              distanceBadge={origin && getETA('hortifruti-green') ? (
                <DistanceBadge 
                  walkingMinutes={getETA('hortifruti-green')?.walkingMinutes || null}
                  drivingMinutes={getETA('hortifruti-green')?.drivingMinutes || null}
                  currentMode={currentMode}
                  isFallback={getETA('hortifruti-green')?.isFallback}
                  originAddress={origin.address}
                />
              ) : undefined}
            />
          </div>
        </div>

        {/* Lojas de Variedades */}
        <div className="mb-12">
          <h3 className="text-2xl font-semibold text-secondary mb-6">Variedades & Conveniência</h3>
          <div className="rios-card-grid">
            <UtilityCard 
              name="Lojas Americanas"
              description="Loja de departamentos com eletrônicos, utilidades, cosméticos, brinquedos e alimentos. Resolve emergências."
              address="Av. Henrique Terra, 1700 - Shopping Park Lagos"
              neighborhood="Palmeiras"
              hours="Seg-Sáb 10h-22h, Dom 14h-20h"
              phone="(22) 2648-5700"
              website="https://www.americanas.com.br"
              tips="Aceita cartões de todas as bandeiras. App com descontos exclusivos."
              type="store"
              distanceBadge={origin && getETA('lojas-americanas') ? (
                <DistanceBadge 
                  walkingMinutes={getETA('lojas-americanas')?.walkingMinutes || null}
                  drivingMinutes={getETA('lojas-americanas')?.drivingMinutes || null}
                  currentMode={currentMode}
                  isFallback={getETA('lojas-americanas')?.isFallback}
                  originAddress={origin.address}
                />
              ) : undefined}
            />
          </div>
        </div>

        {/* Padarias */}
        <div className="mb-12">
          <h3 className="text-2xl font-semibold text-secondary mb-6">Padarias & Confeitarias</h3>
          <div className="rios-card-grid">
            <UtilityCard 
              name="Padaria Remmar"
              description="Padaria tradicional de Cabo Frio desde 1987. Pães artesanais, bolos decorados e café da manhã com mesas. Ambiente acolhedor."
              address="Rua Henrique Terra, 820 - Braga"
              neighborhood="Braga"
              hours="Diariamente 5h30-21h"
              phone="(22) 2647-2200"
              tips="Experimente o pão francês quentinho e os sonhos recheados. Estacionamento na rua."
              type="bakery"
              distanceBadge={origin && getETA('padaria-remmar') ? (
                <DistanceBadge 
                  walkingMinutes={getETA('padaria-remmar')?.walkingMinutes || null}
                  drivingMinutes={getETA('padaria-remmar')?.drivingMinutes || null}
                  currentMode={currentMode}
                  isFallback={getETA('padaria-remmar')?.isFallback}
                  originAddress={origin.address}
                />
              ) : undefined}
            />
            <UtilityCard 
              name="Padaria Dupão"
              description="Padaria moderna com grande variedade de pães frescos, doces, salgados e café expresso. Atendimento rápido."
              address="Av. Júlia Kubitschek, 720 - Braga"
              neighborhood="Braga"
              hours="Diariamente 5h-21h30"
              phone="(22) 2645-8800"
              tips="Promoções diárias no período da tarde. Wi-Fi gratuito."
              type="bakery"
              distanceBadge={origin && getETA('padaria-dupao') ? (
                <DistanceBadge 
                  walkingMinutes={getETA('padaria-dupao')?.walkingMinutes || null}
                  drivingMinutes={getETA('padaria-dupao')?.drivingMinutes || null}
                  currentMode={currentMode}
                  isFallback={getETA('padaria-dupao')?.isFallback}
                  originAddress={origin.address}
                />
              ) : undefined}
            />
          </div>
        </div>

        {/* Pet Shops */}
        <div className="mb-12">
          <h3 className="text-2xl font-semibold text-secondary mb-6">Pet Shops</h3>
          <div className="rios-card-grid">
            <UtilityCard 
              name="Pés e Patas"
              description="Rede especializada em pet shop com rações, acessórios, brinquedos e produtos veterinários. Atendimento especializado."
              address="Av. Assunção, 950 - Centro"
              neighborhood="Centro"
              hours="Seg-Sáb 8h-18h"
              phone="(22) 2645-3100"
              website="https://www.redepesepatas.com.br"
              tips="Programa de fidelidade. Entrega grátis acima de R$ 100."
              type="petshop"
              distanceBadge={origin && getETA('pes-e-patas') ? (
                <DistanceBadge 
                  walkingMinutes={getETA('pes-e-patas')?.walkingMinutes || null}
                  drivingMinutes={getETA('pes-e-patas')?.drivingMinutes || null}
                  currentMode={currentMode}
                  isFallback={getETA('pes-e-patas')?.isFallback}
                  originAddress={origin.address}
                />
              ) : undefined}
            />
            <UtilityCard 
              name="Rações & Cia"
              description="Pet shop completo com grande variedade de rações Premium, medicamentos e acessórios. Preços competitivos."
              address="Rua Henrique Terra, 1450 - Portinho"
              neighborhood="Portinho"
              hours="Seg-Sex 8h-19h, Sáb 8h-17h"
              phone="(22) 2649-4200"
              tips="Aceita todas as formas de pagamento. Estacionamento fácil."
              type="petshop"
              distanceBadge={origin && getETA('racoes-e-cia') ? (
                <DistanceBadge 
                  walkingMinutes={getETA('racoes-e-cia')?.walkingMinutes || null}
                  drivingMinutes={getETA('racoes-e-cia')?.drivingMinutes || null}
                  currentMode={currentMode}
                  isFallback={getETA('racoes-e-cia')?.isFallback}
                  originAddress={origin.address}
                />
              ) : undefined}
            />
          </div>
        </div>
      </GuideSection>

      {/* Shopping Park Lagos */}
      <GuideSection id="shopping" number="03" label="Resolve tudo num lugar só" title={t("section.shopping")} printBreak>
        <div className="bg-card p-8 rounded-lg border border-border">
          <p className="text-lg text-muted-foreground mb-6">
            {t("shopping.intro")}
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <h4 className="font-semibold text-primary mb-2 flex items-center gap-2">
                <MapPin className="h-5 w-5" /> Endereço
              </h4>
              <p className="text-muted-foreground">Av. Henrique Terra, 1.700 – Palmeiras</p>
              <a 
                href="https://www.google.com/maps/search/Shopping+Park+Lagos+Cabo+Frio" 
                target="_blank" 
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-primary hover:underline mt-2"
              >
                <ExternalLink className="h-4 w-4" /> Como chegar
              </a>
            </div>
            
            <div>
              <h4 className="font-semibold text-primary mb-2 flex items-center gap-2">
                <Clock className="h-5 w-5" /> Horários
              </h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Lojas: Seg-Sáb 10h-22h, Dom 14h-20h</li>
                <li>• Praça de alimentação: 10h-22h todos os dias</li>
                <li>• Cinema: conforme programação</li>
              </ul>
            </div>
          </div>

          <div className="bg-accent/10 p-4 rounded-lg border border-accent/20">
            <h4 className="font-semibold text-accent mb-2">O que resolve aqui:</h4>
            <p className="text-sm text-muted-foreground">
              Farmácia 24h, supermercado, bancos/caixas eletrônicos, lojas de conveniência, 
              livraria, fast-food e restaurantes diversos.
            </p>
          </div>
        </div>
      </GuideSection>

      {/* Gastronomia */}
      <GuideSection id="gastronomia" number="04" label="Onde a gente come" title={t("section.gastronomy")} className="bg-muted/30" printBreak>
        <p className="text-muted-foreground mb-8">
          {t("gastronomy.intro")}
        </p>

        {/* Italiano */}
        <div className="mb-12">
          <h3 className="text-2xl font-semibold text-secondary mb-6">{t("category.italian")}</h3>
          <div className="rios-card-grid">
            <RestaurantCard 
              name="Leña Casa Italiana"
              description="Casa italiana contemporânea em ambiente charmoso. Foco em massas artesanais, entradas e pratos para compartilhar. Reservas recomendadas."
              address="Av. Hilton Massa, 169 - Passagem"
              priceRange="$$$"
              category="Italiano"
              distanceBadge={origin && getETA('lena-casa-italiana') ? (
                <DistanceBadge 
                  walkingMinutes={getETA('lena-casa-italiana')?.walkingMinutes || null}
                  drivingMinutes={getETA('lena-casa-italiana')?.drivingMinutes || null}
                  currentMode={currentMode}
                  isFallback={getETA('lena-casa-italiana')?.isFallback}
                  originAddress={origin.address}
                />
              ) : undefined}
            />
            <RestaurantCard 
              name="Arcos do Canal"
              description="Mediterrâneo/autor à beira do canal, em casa histórica com vista linda. Almoço e jantar diariamente."
              address="R. Constantino Menelau, 76 - Passagem"
              priceRange="$$$"
              category="Mediterrâneo"
              distanceBadge={origin && getETA('arcos-do-canal') ? (
                <DistanceBadge 
                  walkingMinutes={getETA('arcos-do-canal')?.walkingMinutes || null}
                  drivingMinutes={getETA('arcos-do-canal')?.drivingMinutes || null}
                  currentMode={currentMode}
                  isFallback={getETA('arcos-do-canal')?.isFallback}
                  originAddress={origin.address}
                />
              ) : undefined}
            />
          </div>
        </div>

        {/* Asiático */}
        <div className="mb-12">
          <h3 className="text-2xl font-semibold text-secondary mb-6">{t("category.asian")}</h3>
          <div className="rios-card-grid">
            <RestaurantCard 

              name="Kento Cozinha Oriental"
              description="Japonês à la carte e rodízio tradicional."
              address="Av. Assunção, 294 - Centro"
              priceRange="$$"
              category="Japonês"
              distanceBadge={origin && getETA('kento-cozinha-oriental') ? (
                <DistanceBadge 
                  walkingMinutes={getETA('kento-cozinha-oriental')?.walkingMinutes || null}
                  drivingMinutes={getETA('kento-cozinha-oriental')?.drivingMinutes || null}
                  currentMode={currentMode}
                  isFallback={getETA('kento-cozinha-oriental')?.isFallback}
                  originAddress={origin.address}
                />
              ) : undefined}
            />
            <RestaurantCard 
              name="Casa Kanaloa"
              description="Cozinha tailandesa adaptada ao paladar brasileiro, ambiente instagramável."
              address="R. Constantino Menelau, 240 - Passagem"
              priceRange="$$"
              category="Tailandês"
              distanceBadge={origin && getETA('casa-kanaloa') ? (
                <DistanceBadge 
                  walkingMinutes={getETA('casa-kanaloa')?.walkingMinutes || null}
                  drivingMinutes={getETA('casa-kanaloa')?.drivingMinutes || null}
                  currentMode={currentMode}
                  isFallback={getETA('casa-kanaloa')?.isFallback}
                  originAddress={origin.address}
                />
              ) : undefined}
            />
          </div>
        </div>

        {/* Brasileiro */}
        <div className="mb-12">
          <h3 className="text-2xl font-semibold text-secondary mb-6">{t("category.brazilian")}</h3>
          <div className="rios-card-grid">
            <RestaurantCard 
              name="Picanha do Zé"
              description="Ícone local da picanha na pedra, serviço ágil e ambiente descontraído."
              address="Av. dos Pescadores, 100 - Centro"
              priceRange="$$"
              category="Churrasco"
              distanceBadge={origin && getETA('picanha-do-ze') ? (
                <DistanceBadge 
                  walkingMinutes={getETA('picanha-do-ze')?.walkingMinutes || null}
                  drivingMinutes={getETA('picanha-do-ze')?.drivingMinutes || null}
                  currentMode={currentMode}
                  isFallback={getETA('picanha-do-ze')?.isFallback}
                  originAddress={origin.address}
                />
              ) : undefined}
            />
            <RestaurantCard 
              name="Cabo Grill"
              description="Self-service e churrascaria a quilo, tradicional no almoço."
              address="R. Raul Veiga, 542 - Centro"
              priceRange="$$"
              category="Brasileiro"
              distanceBadge={origin && getETA('cabo-grill') ? (
                <DistanceBadge 
                  walkingMinutes={getETA('cabo-grill')?.walkingMinutes || null}
                  drivingMinutes={getETA('cabo-grill')?.drivingMinutes || null}
                  currentMode={currentMode}
                  isFallback={getETA('cabo-grill')?.isFallback}
                  originAddress={origin.address}
                />
              ) : undefined}
            />
          </div>
        </div>

        {/* Passagem: bares, petiscos e música ao vivo */}
        <div className="mb-12">
          <h3 className="text-2xl font-semibold text-secondary mb-6">Passagem — Bares & Música ao Vivo</h3>
          <div className="rios-card-grid">
            <RestaurantCard
              name="The Duck Pub"
              description="Pub no Bairro da Passagem com música ao vivo quase todas as noites, chopp gelado, porções e hambúrgueres. Clima animado, bom para grupos."
              address="Bairro da Passagem, Cabo Frio"
              hours="A partir das 18h (música ao vivo à noite)"
              priceRange="$$"
              category="Pub / Música ao vivo"
            />
            <RestaurantCard
              name="Boteco Itapiava"
              description="Boteco tradicional da Passagem com pratos executivos, petiscos fartos e música ao vivo. Boa relação preço/porção."
              address="Bairro da Passagem, Cabo Frio"
              priceRange="$$"
              category="Boteco / Música ao vivo"
            />
            <RestaurantCard
              name="Bamba"
              description="Opção barata para comer e beber na Passagem: petiscos, cerveja gelada e clima despojado. Ideal para começar a noite sem gastar muito."
              address="Bairro da Passagem, Cabo Frio"
              priceRange="$"
              category="Bar / Petiscos"
            />
            <RestaurantCard
              name="Delírios"
              description="Restaurante da Passagem com cardápio variado, frutos do mar e pratos para dividir, em ambiente à beira do canal."
              address="Bairro da Passagem, Cabo Frio"
              priceRange="$$"
              category="Frutos do mar"
            />
          </div>
        </div>



        {/* Hamburguerias */}
        <div className="mb-12">
          <h3 className="text-2xl font-semibold text-secondary mb-6">{t("category.burgers")}</h3>
          <div className="rios-card-grid">
            <RestaurantCard 
              name="Paelo Hamburgueria"
              description="Burgers generosos e bem executados com ingredientes de qualidade."
              address="R. Henrique Terra, s/n - Novo Portinho"
              hours="18h-23:45 (confirmar)"
              priceRange="$$"
              category="Hamburgueria"
              distanceBadge={origin && getETA('paelo-hamburgueria') ? (
                <DistanceBadge 
                  walkingMinutes={getETA('paelo-hamburgueria')?.walkingMinutes || null}
                  drivingMinutes={getETA('paelo-hamburgueria')?.drivingMinutes || null}
                  currentMode={currentMode}
                  isFallback={getETA('paelo-hamburgueria')?.isFallback}
                  originAddress={origin.address}
                />
              ) : undefined}
            />
            <RestaurantCard 
              name="Sem Frescura Burger"
              description="Smashs e batatas elogiadas, com opções de delivery."
              address="Braga"
              priceRange="$$"
              category="Hamburgueria"
              distanceBadge={origin && getETA('sem-frescura-burger') ? (
                <DistanceBadge 
                  walkingMinutes={getETA('sem-frescura-burger')?.walkingMinutes || null}
                  drivingMinutes={getETA('sem-frescura-burger')?.drivingMinutes || null}
                  currentMode={currentMode}
                  isFallback={getETA('sem-frescura-burger')?.isFallback}
                  originAddress={origin.address}
                />
              ) : undefined}
            />
          </div>
        </div>

        {/* Saudável */}
        <div className="mb-12">
          <h3 className="text-2xl font-semibold text-secondary mb-6">{t("category.healthy")}</h3>
          <div className="rios-card-grid">
            <RestaurantCard 
              name="Bem Fresh"
              description="Saladas, wraps, açaí. Opções vegetarianas e veganas em ambiente casual."
              address="Centro / Vila Nova"
              priceRange="$"
              category="Saudável"
              distanceBadge={origin && getETA('bem-fresh') ? (
                <DistanceBadge 
                  walkingMinutes={getETA('bem-fresh')?.walkingMinutes || null}
                  drivingMinutes={getETA('bem-fresh')?.drivingMinutes || null}
                  currentMode={currentMode}
                  isFallback={getETA('bem-fresh')?.isFallback}
                  originAddress={origin.address}
                />
              ) : undefined}
            />
          </div>
        </div>

        {/* Cafés */}
        <div className="mb-12">
          <h3 className="text-2xl font-semibold text-secondary mb-6">Cafés & Doces</h3>
          <div className="rios-card-grid">
            <RestaurantCard 
              name="Office Café"
              description="Cafés especiais, opções sem lactose e veganas, espaço aconchegante."
              address="Braga e Passagem (2 unidades)"
              priceRange="$"
              category="Café"
              distanceBadge={origin && getETA('office-cafe') ? (
                <DistanceBadge 
                  walkingMinutes={getETA('office-cafe')?.walkingMinutes || null}
                  drivingMinutes={getETA('office-cafe')?.drivingMinutes || null}
                  currentMode={currentMode}
                  isFallback={getETA('office-cafe')?.isFallback}
                  originAddress={origin.address}
                />
              ) : undefined}
            />
            <RestaurantCard 
              name="Espaço Café"
              description="Bolos artesanais por encomenda e balcão, ambiente charmoso."
              address="R. Victor Igrejas, 4 - Ville Blanche"
              priceRange="$"
              category="Confeitaria"
              distanceBadge={origin && getETA('espaco-cafe') ? (
                <DistanceBadge 
                  walkingMinutes={getETA('espaco-cafe')?.walkingMinutes || null}
                  drivingMinutes={getETA('espaco-cafe')?.drivingMinutes || null}
                  currentMode={currentMode}
                  isFallback={getETA('espaco-cafe')?.isFallback}
                  originAddress={origin.address}
                />
              ) : undefined}
            />
            <RestaurantCard 
              name="O Suisso"
              description="Confeitaria clássica de Cabo Frio desde 1975. Tortas e folhados tradicionais."
              address="Av. Assunção, 682 - Centro"
              priceRange="$"
              category="Confeitaria"
              distanceBadge={origin && getETA('o-suisso') ? (
                <DistanceBadge 
                  walkingMinutes={getETA('o-suisso')?.walkingMinutes || null}
                  drivingMinutes={getETA('o-suisso')?.drivingMinutes || null}
                  currentMode={currentMode}
                  isFallback={getETA('o-suisso')?.isFallback}
                  originAddress={origin.address}
                />
              ) : undefined}
            />
            <RestaurantCard 
              name="Brigaderia da Vovó"
              description="Brigadeiros gourmet e tortas caseiras."
              address="R. Treze de Novembro, 60 - Centro"
              hours="Seg-Sáb 11h-19h"
              priceRange="$"
              category="Doces"
              distanceBadge={origin && getETA('brigaderia-da-vovo') ? (
                <DistanceBadge 
                  walkingMinutes={getETA('brigaderia-da-vovo')?.walkingMinutes || null}
                  drivingMinutes={getETA('brigaderia-da-vovo')?.drivingMinutes || null}
                  currentMode={currentMode}
                  isFallback={getETA('brigaderia-da-vovo')?.isFallback}
                  originAddress={origin.address}
                />
              ) : undefined}
            />
          </div>
        </div>

        {/* Crepes */}
        <div className="mb-12">
          <h3 className="text-2xl font-semibold text-secondary mb-6">Crepes</h3>
          <div className="rios-card-grid">
            <RestaurantCard 
              name="Los Crepes"
              description="Crepes doces e salgados, clima de praia. Duas unidades."
              address="Av. Hilton Massa, 890 - Praia do Forte + Park Lagos"
              priceRange="$"
              category="Crepes"
              distanceBadge={origin && getETA('los-crepes') ? (
                <DistanceBadge 
                  walkingMinutes={getETA('los-crepes')?.walkingMinutes || null}
                  drivingMinutes={getETA('los-crepes')?.drivingMinutes || null}
                  currentMode={currentMode}
                  isFallback={getETA('los-crepes')?.isFallback}
                  originAddress={origin.address}
                />
              ) : undefined}
            />
          </div>
        </div>

        {/* Buffet */}
        <div className="mb-12">
          <h3 className="text-2xl font-semibold text-secondary mb-6">{t("category.buffet")}</h3>
          <div className="rios-card-grid">
            <RestaurantCard 
              name="Nova Onda"
              description="Café da manhã aberto ao público e 'café colonial' no fim da tarde (confirmar valores)."
              address="Praia do Forte"
              priceRange="$$"
              category="Café Colonial"
              distanceBadge={origin && getETA('nova-onda') ? (
                <DistanceBadge 
                  walkingMinutes={getETA('nova-onda')?.walkingMinutes || null}
                  drivingMinutes={getETA('nova-onda')?.drivingMinutes || null}
                  currentMode={currentMode}
                  isFallback={getETA('nova-onda')?.isFallback}
                  originAddress={origin.address}
                />
              ) : undefined}
            />
          </div>
        </div>
      </GuideSection>

      {/* Arraial do Cabo */}
      <GuideSection id="arraial" number="05" label="Vale o passeio" title={t("section.arraial")} className="bg-muted/30" printBreak>
        <p className="text-lg text-primary mb-4 font-semibold">
          {t("arraial.subtitle")}
        </p>
        <p className="text-muted-foreground mb-8">
          {t("arraial.intro")}
        </p>

        {/* Praias & Pontos - Arraial */}
        <div className="mb-12">
          <h3 className="text-2xl font-semibold text-secondary mb-6 flex items-center gap-2">
            <Waves className="h-6 w-6" /> {t("arraial.beachesTitle")}
          </h3>
          <div className="rios-card-grid">
            {arraialPlaces.map((place) => {
              const eta = getETA(place.id);
              const photo = getPlaceImage(place.id);
              return (
                <TouristCard 
                  key={place.id}
                  name={place.name}
                  description={getPlaceDescription(place.id)}
                  location={place.bairro || 'Arraial do Cabo'}
                  tips={getPlaceTips(place.id)}
                  type={place.category as any}
                  imageUrl={getIllustration(place.id) ?? photo?.src}
                  imageCredit={photo?.credit}
                  distanceBadge={eta && origin ? (
                    <DistanceBadge 
                      walkingMinutes={eta.walkingMinutes}
                      drivingMinutes={eta.drivingMinutes}
                      currentMode={currentMode}
                      isFallback={eta.isFallback}
                      originAddress={origin.address}
                    />
                  ) : undefined}
                />
              );
            })}
          </div>
        </div>

        {/* Gastronomia Arraial */}
        <div className="mb-12">
          <h3 className="text-2xl font-semibold text-secondary mb-6 flex items-center gap-2">
            <Utensils className="h-6 w-6" /> {t("arraial.gastroTitle")}
          </h3>
          <div className="rios-card-grid">
            <RestaurantCard 
              name="FIXI (Arraial do Cabo)"
              description="Cozinha do mar com proposta autoral. Peixes frescos, frutos do mar e ingredientes sazonais em pratos criativos."
              address="Arraial do Cabo"
              priceRange="$$$"
              category={t("category.seafood")}
              hours="Consultar horários"
            />
            <div className="bg-accent/10 p-6 rounded-lg border border-accent/20 flex items-center">
              <p className="text-sm text-muted-foreground">
                <strong className="text-accent">{t("common.note")}:</strong> {t("arraial.fixiNote")}
              </p>
            </div>
          </div>
        </div>

        {/* Roteiros Arraial */}
        <div className="mb-8">
          <h3 className="text-2xl font-semibold text-secondary mb-6 flex items-center gap-2">
            <MapPin className="h-6 w-6" /> {t("arraial.itinerariesTitle")}
          </h3>
          <div className="rios-card-grid">
            <div className="bg-card p-6 rounded-lg border border-border">
              <h4 className="font-semibold text-primary mb-3 flex items-center gap-2">
                <Mountain className="h-5 w-5" /> {t("arraial.classicVisual")}
              </h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2"><span className="text-primary mt-1">☀️</span><span>{t("arraial.cv.morning")}</span></li>
                <li className="flex items-start gap-2"><span className="text-primary mt-1">🏖️</span><span>{t("arraial.cv.afternoon")}</span></li>
                <li className="flex items-start gap-2"><span className="text-primary mt-1">🌅</span><span>{t("arraial.cv.lateAfternoon")}</span></li>
                <li className="flex items-start gap-2"><span className="text-primary mt-1">🍽️</span><span>{t("arraial.cv.night")}</span></li>
              </ul>
            </div>
            <div className="bg-card p-6 rounded-lg border border-border">
              <h4 className="font-semibold text-primary mb-3 flex items-center gap-2">
                <Waves className="h-5 w-5" /> {t("arraial.seaTrail")}
              </h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2"><span className="text-primary mt-1">🥾</span><span>{t("arraial.st.morning")}</span></li>
                <li className="flex items-start gap-2"><span className="text-primary mt-1">🤿</span><span>{t("arraial.st.noon")}</span></li>
                <li className="flex items-start gap-2"><span className="text-primary mt-1">⛵</span><span>{t("arraial.st.afternoon")}</span></li>
              </ul>
            </div>
          </div>
        </div>
      </GuideSection>

      {/* Búzios */}
      <GuideSection id="buzios" number="06" label="Charme e agito" title={t("section.buzios")} printBreak>
        <p className="text-lg text-primary mb-4 font-semibold">
          {t("buzios.subtitle")}
        </p>
        <p className="text-muted-foreground mb-8">
          {t("buzios.intro")}
        </p>

        {/* Praias & Pontos - Búzios */}
        <div className="mb-12">
          <h3 className="text-2xl font-semibold text-secondary mb-6 flex items-center gap-2">
            <Palmtree className="h-6 w-6" /> Praias & Pontos Turísticos
          </h3>
          <div className="rios-card-grid">
            {buziosPlaces.map((place) => {
              const eta = getETA(place.id);
              const photo = getPlaceImage(place.id);
              return (
                <TouristCard 
                  key={place.id}
                  name={place.name}
                  description={getPlaceDescription(place.id)}
                  location={place.bairro || 'Búzios'}
                  tips={getPlaceTips(place.id)}
                  type={place.category as any}
                  imageUrl={getIllustration(place.id) ?? photo?.src}
                  imageCredit={photo?.credit}
                  distanceBadge={eta && origin ? (
                    <DistanceBadge 
                      walkingMinutes={eta.walkingMinutes}
                      drivingMinutes={eta.drivingMinutes}
                      currentMode={currentMode}
                      isFallback={eta.isFallback}
                      originAddress={origin.address}
                    />
                  ) : undefined}
                />
              );
            })}
          </div>
        </div>

        {/* Gastronomia Búzios */}
        <div className="mb-12">
          <h3 className="text-2xl font-semibold text-secondary mb-6 flex items-center gap-2">
            <Utensils className="h-6 w-6" /> {t("buzios.gastroTitle")}
          </h3>
          <div className="rios-card-grid">
            <div className="bg-card p-6 rounded-lg border border-border">
              <h4 className="font-semibold text-primary mb-3 flex items-center gap-2">
                <MapPin className="h-5 w-5" /> Porto da Barra
              </h4>
              <p className="text-muted-foreground mb-4">{t("buzios.portoBarra")}</p>
              <div className="space-y-2 text-sm">
                <p className="flex items-center gap-2"><Clock className="h-4 w-4 text-primary" /><span>{t("buzios.portoBarra.arrive")}</span></p>
                <p className="flex items-center gap-2"><Phone className="h-4 w-4 text-primary" /><span>{t("buzios.portoBarra.reserve")}</span></p>
              </div>
            </div>
            <div className="bg-card p-6 rounded-lg border border-border">
              <h4 className="font-semibold text-primary mb-3 flex items-center gap-2">
                <MapPin className="h-5 w-5" /> Rua das Pedras
              </h4>
              <p className="text-muted-foreground mb-4">{t("buzios.ruaDasPedras")}</p>
              <div className="space-y-2 text-sm">
                <p className="flex items-center gap-2"><span className="text-primary">🍽️</span><span>{t("buzios.rdp.profiles")}</span></p>
                <p className="flex items-center gap-2"><span className="text-primary">🌙</span><span>{t("buzios.rdp.crowded")}</span></p>
              </div>
            </div>
            <RestaurantCard
              name="Nami"
              description="Cozinha nikkei/japonesa contemporânea com sushi autoral e drinks. Ambiente sofisticado — reserva recomendada no verão."
              address="Rua das Pedras - Centro, Búzios"
              priceRange="$$$"
              category="Japonês"
            />
            <RestaurantCard
              name="Anexo"
              description="Bistrô descontraído com pratos de autor, boa carta de vinhos e clima intimista fora do burburinho da rua principal."
              address="Centro, Búzios"
              priceRange="$$$"
              category="Contemporâneo"
            />
            <RestaurantCard
              name="Cantô"
              description="Cozinha brasileira contemporânea com frutos do mar e ambiente charmoso. Ótimo para jantar mais tranquilo."
              address="Centro, Búzios"
              priceRange="$$$"
              category="Brasileiro"
            />
          </div>
        </div>


        {/* Roteiros Búzios */}
        <div className="mb-8">
          <h3 className="text-2xl font-semibold text-secondary mb-6 flex items-center gap-2">
            <MapPin className="h-6 w-6" /> {t("buzios.itinerariesTitle")}
          </h3>
          <div className="rios-card-grid">
            <div className="bg-card p-6 rounded-lg border border-border">
              <h4 className="font-semibold text-primary mb-3 flex items-center gap-2">
                <Mountain className="h-5 w-5" /> {t("buzios.classicPostcard")}
              </h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2"><span className="text-primary mt-1">☀️</span><span>{t("buzios.cp.morning")}</span></li>
                <li className="flex items-start gap-2"><span className="text-primary mt-1">🚶</span><span>{t("buzios.cp.afternoon")}</span></li>
                <li className="flex items-start gap-2"><span className="text-primary mt-1">🌙</span><span>{t("buzios.cp.night")}</span></li>
              </ul>
            </div>

            <div className="bg-card p-6 rounded-lg border border-border">
              <h4 className="font-semibold text-primary mb-3 flex items-center gap-2">
                <Waves className="h-5 w-5" /> Pôr do Sol em Manguinhos
              </h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">🏖️</span>
                  <span><strong>Manhã/Meio-dia:</strong> Geribá ou Ferradurinha</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">🌅</span>
                  <span><strong>Fim de tarde:</strong> Pôr do sol no Porto da Barra</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">🍽️</span>
                  <span><strong>Noite:</strong> Jantar no Porto da Barra</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </GuideSection>

      {/* Trilhas */}
      <GuideSection id="trilhas" number="07" label="Aventura a pé" title={t("section.trails")} printBreak>
        <p className="text-lg text-muted-foreground mb-8">
          {t("trails.intro")}
        </p>

        {/* Filtros de trilhas — chips horizontais togáveis (mantém filtro visual; lógica de listagem por cidade nas grids abaixo) */}
        <TrailFilters />


        {/* Card informativo sobre Praia do Farol */}
        <div className="mb-8 p-6 bg-amber-500/10 border border-amber-500/30 rounded-lg">
          <div className="flex items-start gap-3">
            <Info className="h-5 w-5 text-amber-600 dark:text-amber-500 mt-1 shrink-0" />
            <div>
              <h3 className="font-semibold text-amber-900 dark:text-amber-400 mb-2">
                Praia do Farol (Ilha do Farol) - Acesso apenas por barco
              </h3>
              <p className="text-sm text-amber-800 dark:text-amber-300 mb-3">
                A famosa Praia do Farol não possui acesso terrestre. A visita é controlada pela Marinha 
                e feita exclusivamente por passeios de barco autorizados que saem da Marina dos Anjos.
              </p>
              <Button
                variant="outline"
                size="sm"
                asChild
                className="border-amber-500/50 hover:bg-amber-500/10"
              >
                <a
                  href="https://www.google.com/maps?q=Marina+dos+Anjos+Arraial+do+Cab o"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="gap-2"
                >
                  <MapPin className="h-4 w-4" />
                  Ver ponto de embarque
                  <ExternalLink className="h-3 w-3" />
                </a>
              </Button>
            </div>
          </div>
        </div>

        {/* Cabo Frio */}
        <div className="mb-12">
          <h3 className="text-2xl font-semibold text-primary mb-6 flex items-center gap-2">
            <Mountain className="h-6 w-6" />
            Cabo Frio
          </h3>
          <div className="rios-card-grid">
            {trails
              .filter(trail => trail.cidade === 'Cabo Frio')
              .map(trail => {
                const eta = getETA(trail.id);
                const photo = getPlaceImage(trail.id);
                const enriched = photo ? { ...trail, imageUrl: trail.imageUrl ?? photo.src, imageCredit: trail.imageCredit ?? photo.credit } : trail;
                return (
                  <TrailCard
                    key={trail.id}
                    trail={enriched}
                    walkingMinutes={eta?.walkingMinutes || null}
                    drivingMinutes={eta?.drivingMinutes || null}
                    currentMode={currentMode}
                    isFallback={eta?.isFallback}
                    originAddress={origin?.address}
                  />
                );
              })}
          </div>
        </div>

        {/* Arraial do Cabo */}
        <div className="mb-12">
          <h3 className="text-2xl font-semibold text-primary mb-6 flex items-center gap-2">
            <Waves className="h-6 w-6" />
            Arraial do Cabo
          </h3>
          <div className="rios-card-grid">
            {trails
              .filter(trail => trail.cidade === 'Arraial do Cabo')
              .map(trail => {
                const eta = getETA(trail.id);
                const photo = getPlaceImage(trail.id);
                const enriched = photo ? { ...trail, imageUrl: trail.imageUrl ?? photo.src, imageCredit: trail.imageCredit ?? photo.credit } : trail;
                return (
                  <TrailCard
                    key={trail.id}
                    trail={enriched}
                    walkingMinutes={eta?.walkingMinutes || null}
                    drivingMinutes={eta?.drivingMinutes || null}
                    currentMode={currentMode}
                    isFallback={eta?.isFallback}
                    originAddress={origin?.address}
                  />
                );
              })}
          </div>
        </div>

        {/* Búzios */}
        <div className="mb-12">
          <h3 className="text-2xl font-semibold text-primary mb-6 flex items-center gap-2">
            <Palmtree className="h-6 w-6" />
            Armação dos Búzios
          </h3>
          <div className="rios-card-grid">
            {trails
              .filter(trail => trail.cidade === 'Armação dos Búzios')
              .map(trail => {
                const eta = getETA(trail.id);
                const photo = getPlaceImage(trail.id);
                const enriched = photo ? { ...trail, imageUrl: trail.imageUrl ?? photo.src, imageCredit: trail.imageCredit ?? photo.credit } : trail;
                return (
                  <TrailCard
                    key={trail.id}
                    trail={enriched}
                    walkingMinutes={eta?.walkingMinutes || null}
                    drivingMinutes={eta?.drivingMinutes || null}
                    currentMode={currentMode}
                    isFallback={eta?.isFallback}
                    originAddress={origin?.address}
                  />
                );
              })}
          </div>
        </div>

      {/* Botão PDF */}
        <div className="flex justify-center mt-8">
          <Button
            variant="secondary"
            size="lg"
            className="gap-2"
            onClick={() => {
              // TODO: Implementar geração de PDF
              console.log('Gerar PDF das trilhas');
            }}
          >
            <Download className="h-5 w-5" />
            Baixar PDF das Trilhas
          </Button>
        </div>
      </GuideSection>

      {/* Foto-spots */}
      <GuideSection id="fotospots" number="08" label="Melhores ângulos" title={t("section.photospots")} printBreak>
        <div className="flex flex-col gap-6 mb-8">
          <p className="text-lg text-muted-foreground">
            {t("photospots.intro")}
          </p>
          
          {/* Botões do mapa */}
          <div className="flex flex-wrap gap-3 justify-center no-print">
            <Button
              variant={showPhotoSpotsMap ? "default" : "outline"}
              size="lg"
              onClick={() => setShowPhotoSpotsMap(!showPhotoSpotsMap)}
              className="gap-2"
            >
              <MapIcon className="h-5 w-5" />
              {showPhotoSpotsMap ? t("common.hideMap") : t("common.showMap")}
            </Button>
          </div>
        </div>

        {/* Mapa */}
        {showPhotoSpotsMap && (
          <div className="mb-8">
            <PhotoSpotsMap spots={photospots} />
          </div>
        )}

        {/* Cabo Frio */}
        <div className="mb-12">
          <h3 className="text-2xl font-semibold text-primary mb-6 flex items-center gap-2">
            <Camera className="h-6 w-6" />
            Cabo Frio
          </h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {photospots
              .filter(spot => spot.city === 'Cabo Frio')
              .map(spot => {
                const eta = getETA(spot.id);
                return (
                  <PhotoSpotCard
                    key={spot.id}
                    name={spot.name}
                    city={spot.city}
                    bairro={spot.bairro}
                    bestWindow={spot.bestWindow}
                    angle={spot.angle}
                    tip={spot.tip}
                    mapsUrl={spot.mapsUrl}
                    walkingMinutes={eta?.walkingMinutes || null}
                    drivingMinutes={eta?.drivingMinutes || null}
                    currentMode={currentMode}
                    isFallback={eta?.isFallback}
                    originAddress={origin?.address}
                  />
                );
              })}
          </div>
        </div>

        {/* Arraial do Cabo */}
        <div className="mb-12">
          <h3 className="text-2xl font-semibold text-primary mb-6 flex items-center gap-2">
            <Waves className="h-6 w-6" />
            Arraial do Cabo
          </h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {photospots
              .filter(spot => spot.city === 'Arraial do Cabo')
              .map(spot => {
                const eta = getETA(spot.id);
                return (
                  <PhotoSpotCard
                    key={spot.id}
                    name={spot.name}
                    city={spot.city}
                    bairro={spot.bairro}
                    bestWindow={spot.bestWindow}
                    angle={spot.angle}
                    tip={spot.tip}
                    mapsUrl={spot.mapsUrl}
                    walkingMinutes={eta?.walkingMinutes || null}
                    drivingMinutes={eta?.drivingMinutes || null}
                    currentMode={currentMode}
                    isFallback={eta?.isFallback}
                    originAddress={origin?.address}
                  />
                );
              })}
          </div>
        </div>

        {/* Búzios */}
        <div className="mb-12">
          <h3 className="text-2xl font-semibold text-primary mb-6 flex items-center gap-2">
            <Palmtree className="h-6 w-6" />
            Armação dos Búzios
          </h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {photospots
              .filter(spot => spot.city === 'Armação dos Búzios')
              .map(spot => {
                const eta = getETA(spot.id);
                return (
                  <PhotoSpotCard
                    key={spot.id}
                    name={spot.name}
                    city={spot.city}
                    bairro={spot.bairro}
                    bestWindow={spot.bestWindow}
                    angle={spot.angle}
                    tip={spot.tip}
                    mapsUrl={spot.mapsUrl}
                    walkingMinutes={eta?.walkingMinutes || null}
                    drivingMinutes={eta?.drivingMinutes || null}
                    currentMode={currentMode}
                    isFallback={eta?.isFallback}
                    originAddress={origin?.address}
                  />
                );
              })}
          </div>
        </div>

      </GuideSection>

      {/* Rotas para correr/pedalar */}
      <GuideSection id="rotas" number="09" label="Corrida e bike" title={t("section.routes")} printBreak>
        <p className="text-lg text-muted-foreground mb-8">
          {t("routes.intro")}
        </p>

        {/* Cabo Frio - Rotas principais */}
        <div className="mb-12">
          <h3 className="text-2xl font-semibold text-primary mb-6 flex items-center gap-2">
            <Route className="h-6 w-6" />
            {t("routes.mainRoutes")}
          </h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {runningRoutes.map(route => {
              const eta = getETA(route.id);
              return (
                <RouteCard
                  key={route.id}
                  name={route.name}
                  city={route.city}
                  distance_km={route.distance_km}
                  gain_m={route.gain_m}
                  surface={route.surface}
                  description={route.description}
                  startName={route.start.name}
                  startMapsUrl={route.start.mapsUrl}
                  hydrationPoints={route.hydrationPoints}
                  recommendedTime={route.recommendedTime}
                  warnings={route.warnings}
                  walkingMinutes={eta?.walkingMinutes || null}
                  drivingMinutes={eta?.drivingMinutes || null}
                  currentMode={currentMode}
                  isFallback={eta?.isFallback}
                  originAddress={origin?.address}
                />
              );
            })}
          </div>
        </div>

        {/* Extensões - Arraial e Búzios */}
        <div className="mb-12">
          <h3 className="text-2xl font-semibold text-primary mb-6 flex items-center gap-2">
            <Navigation className="h-6 w-6" />
            Extensões — Arraial do Cabo & Búzios
          </h3>
          <div className="rios-card-grid">
            {extensionRoutes.map(route => {
              const eta = getETA(route.id);
              return (
                <RouteCard
                  key={route.id}
                  name={route.name}
                  city={route.city}
                  distance_km={route.distance_km}
                  gain_m={route.gain_m}
                  surface={route.surface}
                  description={route.description}
                  startName={route.start.name}
                  startMapsUrl={route.start.mapsUrl}
                  hydrationPoints={route.hydrationPoints}
                  recommendedTime={route.recommendedTime}
                  warnings={route.warnings}
                  walkingMinutes={eta?.walkingMinutes || null}
                  drivingMinutes={eta?.drivingMinutes || null}
                  currentMode={currentMode}
                  isFallback={eta?.isFallback}
                  originAddress={origin?.address}
                />
              );
            })}
          </div>
        </div>
      </GuideSection>

      {/* Sobre Nós */}
      <GuideSection id="sobre" number="10" label="A gente por trás do guia" title={t("section.about")} printBreak>
        <div className="bg-card p-8 rounded-lg border border-border text-center max-w-3xl mx-auto">
          <img src={riosLogoFooter} alt="Rios Logo" className="mx-auto mb-6 h-16 object-contain" />
          <p className="text-lg text-muted-foreground mb-6">
            {t("about.description")}
          </p>
          <div className="flex justify-center">
            <Button asChild variant="outline" size="lg">
              <a href="https://www.airbnb.com.br" target="_blank" rel="noopener noreferrer">
                <ExternalLink className="mr-2 h-5 w-5" /> {t("common.seeOnAirbnb")}
              </a>
            </Button>
          </div>
        </div>
      </GuideSection>

      {/* Chatbot */}
      <TouristChatbot />

      {/* Footer */}
      <RiosFooter />
    </div>
  );
};

export default Index;
