import { lazy, Suspense, useState, useMemo, useRef, useEffect, ReactNode } from "react";
import {
  Camera, Clock, ExternalLink, Filter, Info, Map as MapIcon, MapPin, Mountain, Navigation,
  Palmtree, Phone, Route, Utensils, Waves,
} from "lucide-react";
import { Capa, type ItemIndice } from "@/components/jornal/Capa";
import { GuideSection } from "@/components/GuideSection";
import { RestaurantCard } from "@/components/RestaurantCard";
import { UtilityCard } from "@/components/UtilityCard";
import { TouristCard } from "@/components/TouristCard";
import { TrailCard } from "@/components/TrailCard";
import { PhotoSpotCard } from "@/components/PhotoSpotCard";
import { RouteCard } from "@/components/RouteCard";
import { DistanceWidget } from "@/components/DistanceWidget";
import { DistanceBadge } from "@/components/DistanceBadge";
import { TouristChatbot } from "@/components/TouristChatbot";
import { RiosFooter } from "@/components/RiosFooter";
import { StickyCategoryNav } from "@/components/StickyCategoryNav";
import { useLanguage } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";
import { distanceService, ETAResult } from "@/services/distance.service";
import { allPlaces, touristPlaces, arraialPlaces, buziosPlaces } from "@/data/places";
import { textoDoLugar } from "@/data/lugaresTexto";
import { restaurantes, type Restaurante } from "@/data/restaurantes";
import { utilidades } from "@/data/utilidades";
import { trails, type Trail } from "@/data/trails";
import { photospots } from "@/data/photospots";
import { runningRoutes, extensionRoutes } from "@/data/routes";
import { gravura, gravuraDoLugar } from "@/data/gravuras";

// Peças pesadas (mapa, PDF do roteiro) só baixam quando são usadas
const PhotoSpotsMap = lazy(() => import("@/components/PhotoSpotsMap").then((m) => ({ default: m.PhotoSpotsMap })));
const ItineraryBuilder = lazy(() =>
  import("@/components/ItineraryBuilder").then((m) => ({ default: m.ItineraryBuilder })),
);

// ---------- Filtros de trilha: dentro de um grupo vale qualquer opção
// marcada; entre grupos, todas as condições.
type TrailFilterState = Record<string, Set<string>>;

const TRAIL_FILTER_GROUPS: {
  key: string;
  label: string;
  options: { label: string; value: string }[];
  get: (t: Trail) => string;
}[] = [
  {
    key: "cidade", label: "Cidade", get: (t) => t.cidade,
    options: [
      { label: "Cabo Frio", value: "Cabo Frio" },
      { label: "Arraial do Cabo", value: "Arraial do Cabo" },
      { label: "Búzios", value: "Armação dos Búzios" },
    ],
  },
  {
    key: "nivel", label: "Nível", get: (t) => t.difficulty,
    options: ["Fácil", "Fácil-Moderado", "Moderado"].map((v) => ({ label: v, value: v })),
  },
  {
    key: "duracao", label: "Duração", get: (t) => t.duration,
    options: [
      { label: "Até 1h", value: "curta" },
      { label: "1 a 2h", value: "média" },
      { label: "2 a 4h", value: "longa" },
    ],
  },
  {
    key: "vista", label: "Vista", get: (t) => t.viewType,
    options: ["Mirante", "Costão", "Piscinas", "Dunas", "Praia"].map((v) => ({ label: v, value: v })),
  },
];

const trailMatches = (trail: Trail, active: TrailFilterState) =>
  TRAIL_FILTER_GROUPS.every((g) => {
    const set = active[g.key];
    return !set || set.size === 0 || set.has(g.get(trail));
  });

const TrailFilters = ({
  active,
  onChange,
  total,
}: {
  active: TrailFilterState;
  onChange: (next: TrailFilterState) => void;
  total: number;
}) => {
  const toggle = (group: string, value: string) => {
    const set = new Set(active[group] ?? []);
    if (set.has(value)) set.delete(value);
    else set.add(value);
    onChange({ ...active, [group]: set });
  };
  const anyActive = Object.values(active).some((s) => s.size > 0);
  return (
    <div className="nota mb-8 space-y-4 no-print">
      <div className="flex items-center justify-between gap-3">
        <h3>
          <Filter aria-hidden />
          Filtrar trilhas
        </h3>
        <div className="flex items-center gap-3 text-sm font-extrabold text-tinta-suave">
          <span aria-live="polite">
            {total} {total === 1 ? "trilha" : "trilhas"}
          </span>
          {anyActive && (
            <button type="button" onClick={() => onChange({})} className="link-seta">
              Limpar
            </button>
          )}
        </div>
      </div>
      {TRAIL_FILTER_GROUPS.map((group) => (
        <div key={group.key}>
          <p className="rot mb-2">{group.label}</p>
          <div className="rios-chip-row">
            {group.options.map((opt) => {
              const on = active[group.key]?.has(opt.value) ?? false;
              return (
                <button
                  key={opt.value}
                  type="button"
                  className="rios-chip"
                  data-active={on ? "true" : "false"}
                  aria-pressed={on}
                  onClick={() => toggle(group.key, opt.value)}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};

// ---------- Onde comer: famílias de cozinha para os filtros
const familiaDaCozinha = (categoria: string): string => {
  const c = categoria.toLowerCase();
  if (c.includes("ital") || c.includes("mediterr")) return "Italiano e mediterrâneo";
  if (c.includes("japon") || c.includes("tailand")) return "Asiático";
  if (c.includes("pub") || c.includes("boteco") || c.includes("bar")) return "Bares e música";
  if (c.includes("churras") || c.includes("brasil")) return "Brasileiro e churrasco";
  if (c.includes("mar")) return "Frutos do mar";
  if (c.includes("hamb")) return "Hambúrguer";
  if (c.includes("saud")) return "Leve";
  if (c.includes("caf") || c.includes("confeit") || c.includes("doce") || c.includes("crepe")) return "Cafés e doces";
  return "Contemporâneo";
};

/** Fila de filtros de uma opção só (com "Todos"). */
const Filtros = ({
  opcoes,
  atual,
  onChange,
  rotulo,
}: {
  opcoes: { valor: string; total: number }[];
  atual: string | null;
  onChange: (v: string | null) => void;
  rotulo: string;
}) => (
  <div className="filtros no-print" role="group" aria-label={rotulo}>
    <button type="button" className="rios-chip" data-active={atual === null} aria-pressed={atual === null} onClick={() => onChange(null)}>
      Todos
    </button>
    {opcoes.map((o) => (
      <button
        key={o.valor}
        type="button"
        className="rios-chip"
        data-active={atual === o.valor}
        aria-pressed={atual === o.valor}
        onClick={() => onChange(atual === o.valor ? null : o.valor)}
      >
        {o.valor} <small>{o.total}</small>
      </button>
    ))}
  </div>
);

const contar = (valores: string[]) => {
  const mapa = new Map<string, number>();
  valores.forEach((v) => mapa.set(v, (mapa.get(v) ?? 0) + 1));
  return [...mapa.entries()].map(([valor, total]) => ({ valor, total }));
};

const Intertitulo = ({ children, icon: Icon }: { children: ReactNode; icon?: typeof Waves }) => (
  <h3 className="intertitulo">
    {Icon && <Icon aria-hidden />}
    {children}
  </h3>
);

const Index = () => {
  const { t } = useLanguage();

  const [origin, setOrigin] = useState<{ lat: number; lng: number; address: string } | null>(null);
  const [etas, setEtas] = useState<ETAResult[]>([]);
  const [currentMode, setCurrentMode] = useState<"walking" | "driving">("driving");
  const [isLoading, setIsLoading] = useState(false);
  const [sortByTime, setSortByTime] = useState(false);
  const [itineraryBuilderOpen, setItineraryBuilderOpen] = useState(false);
  const [showPhotoSpotsMap, setShowPhotoSpotsMap] = useState(false);
  const [trailFilter, setTrailFilter] = useState<TrailFilterState>({});
  const [cozinha, setCozinha] = useState<string | null>(null);
  const [tipoUtil, setTipoUtil] = useState<string | null>(null);

  const [itineraryCount, setItineraryCount] = useState(0);
  const [fabPulse, setFabPulse] = useState(false);
  const prevCountRef = useRef(0);

  useEffect(() => {
    if (itineraryCount > prevCountRef.current) {
      setFabPulse(true);
      const timer = setTimeout(() => setFabPulse(false), 700);
      prevCountRef.current = itineraryCount;
      return () => clearTimeout(timer);
    }
    prevCountRef.current = itineraryCount;
  }, [itineraryCount]);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (!element) return;
    const y = element.getBoundingClientRect().top + window.scrollY - 56;
    window.scrollTo({ top: y, behavior: "smooth" });
  };

  const handleOriginSet = async (newOrigin: { lat: number; lng: number; address: string }) => {
    setOrigin(newOrigin);
    setIsLoading(true);
    try {
      const results = await distanceService.batchCalculateETAs(newOrigin, allPlaces);
      setEtas(results);
    } catch (error) {
      console.error("Erro ao calcular distâncias:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const etaPorId = useMemo(() => new Map(etas.map((e) => [e.placeId, e])), [etas]);

  /** Selo de tempo até o lugar, quando há ponto de partida definido. */
  const selo = (id?: string) => {
    const eta = id ? etaPorId.get(id) : undefined;
    if (!eta || !origin) return undefined;
    return (
      <DistanceBadge
        walkingMinutes={eta.walkingMinutes}
        drivingMinutes={eta.drivingMinutes}
        currentMode={currentMode}
        isFallback={eta.isFallback}
        originAddress={origin.address}
      />
    );
  };
  /** Props de tempo para os cartões que montam o próprio selo. */
  const tempo = (id: string) => {
    const eta = etaPorId.get(id);
    return {
      walkingMinutes: eta?.walkingMinutes ?? null,
      drivingMinutes: eta?.drivingMinutes ?? null,
      currentMode,
      isFallback: eta?.isFallback,
      originAddress: origin?.address,
    };
  };

  /** Ordena pelo tempo até o lugar, quando o hóspede pediu e há ponto de partida. */
  const ordenar = useMemo(() => {
    const minutos = (id?: string) => {
      const eta = id ? etaPorId.get(id) : undefined;
      if (!eta) return Number.POSITIVE_INFINITY;
      return (currentMode === "walking" ? eta.walkingMinutes : eta.drivingMinutes) ?? Number.POSITIVE_INFINITY;
    };
    return <T,>(lista: T[], id: (item: T) => string | undefined): T[] =>
      sortByTime && origin ? [...lista].sort((a, b) => minutos(id(a)) - minutos(id(b))) : lista;
  }, [sortByTime, origin, etaPorId, currentMode]);

  const praias = useMemo(() => ordenar(touristPlaces, (p) => p.id), [ordenar]);

  const mesasCaboFrio = useMemo(() => restaurantes.filter((r) => r.cidade === "cabo-frio"), []);
  const familias = useMemo(() => contar(mesasCaboFrio.map((r) => familiaDaCozinha(r.category))), [mesasCaboFrio]);
  const mesasVisiveis = useMemo(
    () => ordenar(mesasCaboFrio.filter((r) => !cozinha || familiaDaCozinha(r.category) === cozinha), (r) => r.etaId),
    [mesasCaboFrio, cozinha, ordenar],
  );

  const gruposUtil = useMemo(() => contar(utilidades.map((u) => u.grupo)), []);
  const utilVisiveis = useMemo(
    () => ordenar(utilidades.filter((u) => !tipoUtil || u.grupo === tipoUtil), (u) => u.id),
    [tipoUtil, ordenar],
  );

  const filteredTrails = useMemo(() => trails.filter((tr) => trailMatches(tr, trailFilter)), [trailFilter]);

  const cadernos: (ItemIndice & { nav: string; rotulo: string })[] = [
    { id: "praias", numero: "01", titulo: t("section.beaches"), nav: t("nav.beaches"), rotulo: "Litoral" },
    { id: "utilidades", numero: "02", titulo: "Utilidades do dia a dia", nav: t("nav.utilities"), rotulo: "Serviço" },
    { id: "shopping", numero: "03", titulo: t("section.shopping"), nav: "Shopping", rotulo: "Resolve tudo num lugar só" },
    { id: "gastronomia", numero: "04", titulo: "Onde a gente come", nav: t("nav.gastronomy"), rotulo: "Mesa" },
    { id: "arraial", numero: "05", titulo: t("section.arraial"), nav: t("nav.arraial"), rotulo: "Vale o passeio" },
    { id: "buzios", numero: "06", titulo: t("section.buzios"), nav: t("nav.buzios"), rotulo: "Charme e agito" },
    { id: "trilhas", numero: "07", titulo: t("section.trails"), nav: t("nav.trails"), rotulo: "Aventura a pé" },
    { id: "fotospots", numero: "08", titulo: t("section.photospots"), nav: t("nav.photospots"), rotulo: "Melhores ângulos" },
    { id: "rotas", numero: "09", titulo: t("section.routes"), nav: t("nav.routes"), rotulo: "Corrida e bike" },
    { id: "sobre", numero: "10", titulo: t("section.about"), nav: t("nav.about"), rotulo: "Quem faz o guia" },
  ];
  const cad = (id: string) => cadernos.find((c) => c.id === id)!;

  const cartaoLugar = (place: (typeof touristPlaces)[number], cidade: string, abre = false) => (
    <TouristCard
      key={place.id}
      name={place.name}
      description={textoDoLugar[place.id]?.description || place.description || ""}
      location={place.bairro || cidade}
      city={cidade}
      tips={textoDoLugar[place.id]?.tips}
      type={place.category as "beach" | "landmark" | "viewpoint" | "island"}
      imagem={gravuraDoLugar(place.id)}
      distanceBadge={selo(place.id)}
      abre={abre}
    />
  );

  const cartaoMesa = (r: Restaurante, cidade: string) => (
    <RestaurantCard
      key={r.id}
      name={r.name}
      description={r.description}
      address={r.address}
      hours={r.hours}
      priceRange={r.priceRange}
      category={r.category}
      city={cidade}
      distanceBadge={selo(r.etaId)}
    />
  );

  const cidadesTrilha = [
    { cidade: "Cabo Frio", icon: Mountain },
    { cidade: "Arraial do Cabo", icon: Waves },
    { cidade: "Armação dos Búzios", icon: Palmtree },
  ];

  return (
    <div className="min-h-screen">
      <Capa
        indice={cadernos}
        onNavigate={scrollToSection}
        onBuildItinerary={() => setItineraryBuilderOpen(true)}
        servico={
          <section className="servico no-print" aria-labelledby="servico-titulo">
            <span className="chapeu">Serviço</span>
            <h2 className="servico-titulo" id="servico-titulo">
              De onde você sai?
            </h2>
            <p className="servico-texto">
              Diga o endereço da sua hospedagem e o guia mostra, em cada lugar, quanto tempo leva a pé ou de carro.
            </p>
            <DistanceWidget
              onOriginSet={handleOriginSet}
              onModeChange={setCurrentMode}
              onSortByTime={() => setSortByTime((v) => !v)}
              currentMode={currentMode}
              isLoading={isLoading}
            />
          </section>
        }
      />

      <StickyCategoryNav items={cadernos.map((c) => ({ id: c.id, label: c.nav }))} />

      {/* Botão flutuante do roteiro */}
      <button
        onClick={() => setItineraryBuilderOpen(true)}
        aria-label={t("common.buildItinerary")}
        className={cn(
          "fixed right-5 bottom-5 md:right-8 md:bottom-8 z-50 no-print",
          "h-14 w-14 rounded-full bg-secondary text-secondary-foreground",
          "shadow-lg hover:bg-secondary/90 transition-colors",
          "inline-flex items-center justify-center",
          fabPulse && "rios-pulse-once",
        )}
      >
        <Route className="h-6 w-6" />
        {itineraryCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[22px] h-[22px] px-1.5 rounded-full bg-primary text-primary-foreground text-[11px] font-semibold inline-flex items-center justify-center border-2 border-background">
            {itineraryCount}
          </span>
        )}
      </button>

      <Suspense fallback={null}>
      <ItineraryBuilder
        open={itineraryBuilderOpen}
        onOpenChange={setItineraryBuilderOpen}
        currentOrigin={origin}
        currentEtas={etas.reduce(
          (acc, eta) => {
            acc[eta.placeId] = { walking: eta.walkingMinutes, driving: eta.drivingMinutes, isFallback: eta.isFallback };
            return acc;
          },
          {} as { [key: string]: { walking: number; driving: number; isFallback?: boolean } },
        )}
        currentMode={currentMode}
        onItemCountChange={setItineraryCount}
      />
      </Suspense>

      <main>
        {/* 01 · Praias */}
        <GuideSection id="praias" number="01" label={cad("praias").rotulo} title={cad("praias").titulo} printBreak>
          <div className="grade">{praias.map((place, i) => cartaoLugar(place, "Cabo Frio", i === 0 && !sortByTime))}</div>
        </GuideSection>

        {/* 02 · Utilidades */}
        <GuideSection
          id="utilidades"
          number="02"
          label={cad("utilidades").rotulo}
          title={cad("utilidades").titulo}
          intro={t("utilities.intro")}
          printBreak
        >
          <Filtros opcoes={gruposUtil} atual={tipoUtil} onChange={setTipoUtil} rotulo="Tipo de serviço" />
          <div className="grade">
            {utilVisiveis.map((u) => (
              <UtilityCard
                key={u.id}
                name={u.name}
                description={u.description}
                address={u.address}
                neighborhood={u.neighborhood}
                hours={u.hours}
                phone={u.phone}
                website={u.website}
                tips={u.tips}
                type={u.type}
                distanceBadge={selo(u.id)}
              />
            ))}
          </div>
        </GuideSection>

        {/* 03 · Shopping Park Lagos */}
        <GuideSection
          id="shopping"
          number="03"
          label={cad("shopping").rotulo}
          title={cad("shopping").titulo}
          intro={t("shopping.intro")}
          printBreak
        >
          <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] items-start">
            <figure className="materia-foto m-0">
              <img src={gravura("shopping")?.src} alt="Ilustração de shopping" loading="lazy" width={800} height={600} />
            </figure>
            <div className="grid gap-4">
              <div className="nota">
                <h3>
                  <MapPin aria-hidden /> Endereço
                </h3>
                <p>Av. Henrique Terra, 1.700, Palmeiras</p>
                <a
                  href="https://www.google.com/maps/search/Shopping+Park+Lagos+Cabo+Frio"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-seta mt-2"
                >
                  Como chegar <span aria-hidden>→</span>
                </a>
              </div>
              <div className="nota">
                <h3>
                  <Clock aria-hidden /> Horários
                </h3>
                <ul>
                  <li>Lojas: de segunda a sábado, das 10h às 22h; domingo, das 14h às 20h</li>
                  <li>Praça de alimentação: todos os dias, das 10h às 22h</li>
                  <li>Cinema: conforme a programação</li>
                </ul>
              </div>
              <div className="nota">
                <h3>
                  <Info aria-hidden /> O que resolve aqui
                </h3>
                <p>
                  Farmácia 24h, supermercado, bancos e caixas eletrônicos, lojas de conveniência, livraria, fast-food e
                  restaurantes.
                </p>
              </div>
            </div>
          </div>
        </GuideSection>

        {/* 04 · Gastronomia */}
        <GuideSection
          id="gastronomia"
          number="04"
          label={cad("gastronomia").rotulo}
          title={cad("gastronomia").titulo}
          intro={t("gastronomy.intro")}
          printBreak
        >
          <Filtros opcoes={familias} atual={cozinha} onChange={setCozinha} rotulo="Tipo de cozinha" />
          <div className="grade">{mesasVisiveis.map((r) => cartaoMesa(r, "Cabo Frio"))}</div>
        </GuideSection>

        {/* 05 · Arraial do Cabo */}
        <GuideSection
          id="arraial"
          number="05"
          label={cad("arraial").rotulo}
          title={cad("arraial").titulo}
          intro={`${t("arraial.subtitle")}. ${t("arraial.intro")}`}
          printBreak
        >
          <Intertitulo icon={Waves}>{t("arraial.beachesTitle")}</Intertitulo>
          <div className="grade">{arraialPlaces.map((place, i) => cartaoLugar(place, "Arraial do Cabo", i === 0))}</div>

          <Intertitulo icon={Utensils}>{t("arraial.gastroTitle")}</Intertitulo>
          <div className="grade">
            {restaurantes.filter((r) => r.cidade === "arraial").map((r) => cartaoMesa(r, "Arraial do Cabo"))}
            <div className="nota self-start">
              <p>
                <strong>{t("common.note")}:</strong> {t("arraial.fixiNote")}
              </p>
            </div>
          </div>

          <Intertitulo icon={MapPin}>{t("arraial.itinerariesTitle")}</Intertitulo>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="nota">
              <h4>
                <Mountain aria-hidden /> {t("arraial.classicVisual")}
              </h4>
              <ul>
                <li><span aria-hidden>☀️</span><span>{t("arraial.cv.morning")}</span></li>
                <li><span aria-hidden>🏖️</span><span>{t("arraial.cv.afternoon")}</span></li>
                <li><span aria-hidden>🌅</span><span>{t("arraial.cv.lateAfternoon")}</span></li>
                <li><span aria-hidden>🍽️</span><span>{t("arraial.cv.night")}</span></li>
              </ul>
            </div>
            <div className="nota">
              <h4>
                <Waves aria-hidden /> {t("arraial.seaTrail")}
              </h4>
              <ul>
                <li><span aria-hidden>🥾</span><span>{t("arraial.st.morning")}</span></li>
                <li><span aria-hidden>🤿</span><span>{t("arraial.st.noon")}</span></li>
                <li><span aria-hidden>⛵</span><span>{t("arraial.st.afternoon")}</span></li>
              </ul>
            </div>
          </div>
        </GuideSection>

        {/* 06 · Búzios */}
        <GuideSection
          id="buzios"
          number="06"
          label={cad("buzios").rotulo}
          title={cad("buzios").titulo}
          intro={`${t("buzios.subtitle")}. ${t("buzios.intro")}`}
          printBreak
        >
          <Intertitulo icon={Palmtree}>Praias e pontos turísticos</Intertitulo>
          <div className="grade">{buziosPlaces.map((place, i) => cartaoLugar(place, "Búzios", i === 0))}</div>

          <Intertitulo icon={Utensils}>{t("buzios.gastroTitle")}</Intertitulo>
          <div className="grid gap-4 md:grid-cols-2 mb-8">
            <div className="nota">
              <h4>
                <MapPin aria-hidden /> Porto da Barra
              </h4>
              <p className="mb-3">{t("buzios.portoBarra")}</p>
              <ul>
                <li><Clock className="h-4 w-4 mt-0.5 text-terra-forte" aria-hidden /><span>{t("buzios.portoBarra.arrive")}</span></li>
                <li><Phone className="h-4 w-4 mt-0.5 text-terra-forte" aria-hidden /><span>{t("buzios.portoBarra.reserve")}</span></li>
              </ul>
            </div>
            <div className="nota">
              <h4>
                <MapPin aria-hidden /> Rua das Pedras
              </h4>
              <p className="mb-3">{t("buzios.ruaDasPedras")}</p>
              <ul>
                <li><span aria-hidden>🍽️</span><span>{t("buzios.rdp.profiles")}</span></li>
                <li><span aria-hidden>🌙</span><span>{t("buzios.rdp.crowded")}</span></li>
              </ul>
            </div>
          </div>
          <div className="grade">{restaurantes.filter((r) => r.cidade === "buzios").map((r) => cartaoMesa(r, "Búzios"))}</div>

          <Intertitulo icon={MapPin}>{t("buzios.itinerariesTitle")}</Intertitulo>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="nota">
              <h4>
                <Mountain aria-hidden /> {t("buzios.classicPostcard")}
              </h4>
              <ul>
                <li><span aria-hidden>☀️</span><span>{t("buzios.cp.morning")}</span></li>
                <li><span aria-hidden>🚶</span><span>{t("buzios.cp.afternoon")}</span></li>
                <li><span aria-hidden>🌙</span><span>{t("buzios.cp.night")}</span></li>
              </ul>
            </div>
            <div className="nota">
              <h4>
                <Waves aria-hidden /> Pôr do sol em Manguinhos
              </h4>
              <ul>
                <li><span aria-hidden>🏖️</span><span><strong>Manhã e meio-dia:</strong> Geribá ou Ferradurinha</span></li>
                <li><span aria-hidden>🌅</span><span><strong>Fim de tarde:</strong> pôr do sol no Porto da Barra</span></li>
                <li><span aria-hidden>🍽️</span><span><strong>Noite:</strong> jantar no Porto da Barra</span></li>
              </ul>
            </div>
          </div>
        </GuideSection>

        {/* 07 · Trilhas */}
        <GuideSection
          id="trilhas"
          number="07"
          label={cad("trilhas").rotulo}
          title={cad("trilhas").titulo}
          intro={t("trails.intro")}
          printBreak
        >
          <TrailFilters active={trailFilter} onChange={setTrailFilter} total={filteredTrails.length} />

          <div className="nota mb-8">
            <h3>
              <Info aria-hidden /> Praia do Farol: só de barco
            </h3>
            <p className="mb-2">
              A Praia do Farol, na Ilha do Farol, não tem acesso por terra. A visita é controlada pela Marinha e feita só
              em passeios de barco autorizados, que saem da Marina dos Anjos.
            </p>
            <a
              href="https://www.google.com/maps?q=Marina+dos+Anjos+Arraial+do+Cabo"
              target="_blank"
              rel="noopener noreferrer"
              className="link-seta"
            >
              Ver ponto de embarque <ExternalLink className="h-3 w-3" aria-hidden />
            </a>
          </div>

          {cidadesTrilha.map(({ cidade, icon }) => {
            const lista = filteredTrails.filter((trail) => trail.cidade === cidade);
            if (lista.length === 0) return null;
            return (
              <div key={cidade}>
                <Intertitulo icon={icon}>{cidade}</Intertitulo>
                <div className="grade">
                  {lista.map((trail) => (
                    <TrailCard key={trail.id} trail={trail} imagem={gravuraDoLugar(trail.id)} {...tempo(trail.id)} />
                  ))}
                </div>
              </div>
            );
          })}
          {filteredTrails.length === 0 && (
            <div className="nota">
              Nenhuma trilha com esses filtros.{" "}
              <button type="button" className="link-seta" onClick={() => setTrailFilter({})}>
                Limpar filtros
              </button>
            </div>
          )}
        </GuideSection>

        {/* 08 · Foto-spots */}
        <GuideSection
          id="fotospots"
          number="08"
          label={cad("fotospots").rotulo}
          title={cad("fotospots").titulo}
          intro={t("photospots.intro")}
          printBreak
        >
          <div className="mb-6 no-print">
            <button type="button" className="btn-fio" onClick={() => setShowPhotoSpotsMap((v) => !v)}>
              <MapIcon className="h-4 w-4" aria-hidden />
              {showPhotoSpotsMap ? t("common.hideMap") : t("common.showMap")}
            </button>
          </div>
          {showPhotoSpotsMap && (
            <div className="mb-8 border border-noite">
              <Suspense fallback={<div className="h-[360px]" />}>
                <PhotoSpotsMap spots={photospots} />
              </Suspense>
            </div>
          )}

          {cidadesTrilha.map(({ cidade, icon }) => {
            const lista = photospots.filter((spot) => spot.city === cidade);
            if (lista.length === 0) return null;
            return (
              <div key={cidade}>
                <Intertitulo icon={cidade === "Cabo Frio" ? Camera : icon}>{cidade}</Intertitulo>
                <div className="grade">
                  {lista.map((spot) => (
                    <PhotoSpotCard
                      key={spot.id}
                      name={spot.name}
                      city={spot.city}
                      bairro={spot.bairro}
                      bestWindow={spot.bestWindow}
                      angle={spot.angle}
                      tip={spot.tip}
                      mapsUrl={spot.mapsUrl}
                      imagem={gravuraDoLugar(spot.id)}
                      {...tempo(spot.id)}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </GuideSection>

        {/* 09 · Rotas para correr e pedalar */}
        <GuideSection
          id="rotas"
          number="09"
          label={cad("rotas").rotulo}
          title={cad("rotas").titulo}
          intro={t("routes.intro")}
          printBreak
        >
          {[
            { titulo: t("routes.mainRoutes"), icon: Route, lista: runningRoutes },
            { titulo: "Extensões: Arraial do Cabo e Búzios", icon: Navigation, lista: extensionRoutes },
          ].map(({ titulo, icon, lista }) => (
            <div key={titulo}>
              <Intertitulo icon={icon}>{titulo}</Intertitulo>
              <div className="grade">
                {lista.map((route) => (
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
                    imagem={gravuraDoLugar(route.id)}
                    {...tempo(route.id)}
                  />
                ))}
              </div>
            </div>
          ))}
        </GuideSection>

        {/* 10 · Sobre */}
        <GuideSection id="sobre" number="10" label={cad("sobre").rotulo} title={cad("sobre").titulo} printBreak>
          <div className="grid gap-8 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] items-start">
            <div>
              <p className="manchete-texto">{t("about.description")}</p>
              <a
                href="https://www.airbnb.com.br/users/profile/1465782997269992090"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-terra mt-6"
              >
                {t("common.seeOnAirbnb")}
                <ExternalLink className="h-4 w-4" aria-hidden />
              </a>
            </div>
            <ul className="numeros">
              {[
                { valor: "11 anos", rotulo: "em Cabo Frio" },
                { valor: "60", rotulo: "imóveis cuidados" },
                { valor: "2.500", rotulo: "estadias por ano" },
                { valor: "+3.000", rotulo: "avaliações no Airbnb" },
              ].map((n) => (
                <li key={n.rotulo}>
                  <b>{n.valor}</b>
                  <span>{n.rotulo}</span>
                </li>
              ))}
            </ul>
          </div>
        </GuideSection>
      </main>

      <TouristChatbot />
      <RiosFooter />
    </div>
  );
};

export default Index;
