import { lazy, ReactNode, Suspense, useMemo, useState } from "react";
import { Route, Sun, Sunrise, Thermometer, Umbrella, Waves } from "lucide-react";
import { LanguageSelector } from "@/components/LanguageSelector";
import { useLanguage } from "@/contexts/LanguageContext";
import { descricaoTempo, estadoDoMar, pontoCardeal, useBoletim, type Boletim } from "@/hooks/useBoletim";
import { proximosEventos } from "@/data/eventos";
import { gravura, gravuraDaCozinha, gravuraDoLugar } from "@/data/gravuras";
import { arraialPlaces, buziosPlaces, touristPlaces } from "@/data/places";
import { textoDoLugar } from "@/data/lugaresTexto";
import { restaurantes } from "@/data/restaurantes";
import { trails } from "@/data/trails";
import { photospots } from "@/data/photospots";
import riosLogo from "@/assets/rios-logo-mono.png";

// three.js só baixa quando a capa aparece
const MarAgora = lazy(() => import("@/components/jornal/MarAgora"));

export interface ItemIndice {
  id: string;
  numero: string;
  titulo: string;
}

interface CapaProps {
  indice: ItemIndice[];
  onNavigate: (id: string) => void;
  onBuildItinerary: () => void;
  /** Bloco "de onde você sai" (cálculo de distâncias). */
  servico?: ReactNode;
}

type Lang = "pt" | "en" | "es";

const T: Record<Lang, Record<string, string>> = {
  pt: {
    edicao: "Edição nº",
    apresenta: "apresenta",
    titulo: "Guia de|Cabo Frio",
    lema: "Praias, mesa boa, mercado da esquina, trilhas e os passeios a Arraial do Cabo e Búzios. Escrito por quem mora aqui.",
    ultimas: "Agora",
    buscando: "Buscando o boletim de agora em Cabo Frio…",
    marAgora: "O mar agora",
    legendaMar: "A gravura se mexe com os dados do momento: a altura das ondas, o vento e a posição do sol são os de Cabo Frio neste instante.",
    legendaSemDados: "Gravura em movimento do mar de Cabo Frio.",
    hoje: "Hoje na região",
    vento: "Vento",
    mar: "Mar",
    agua: "Água",
    sol: "Sol",
    uv: "UV",
    chuva: "chance de chuva",
    periodo: "ondas a cada",
    maxmin: "máx {a}° · mín {b}°",
    fonte: "Dados: Open-Meteo. Ondas medidas em mar aberto.",
    indisponivel: "Boletim indisponível agora. Tente de novo em instantes.",
    agenda: "Agenda",
    agoraSelo: "agora",
    roteiro: "Montar meu roteiro",
    nestaEdicao: "Nesta edição",
    verCaderno: "Ler no caderno",
    mesa: "Mesa do dia",
    trilha: "Trilha da vez",
    clique: "Clique do dia",
    praiaDoDia: "Praia do dia",
    linhaSol: "Mar {estado} e {temp}° agora. Dia bom para pegar a estrada da praia.",
    linhaPadrao: "A escolha de hoje de quem mora aqui.",
    marAgitado: "Mar agitado",
    linhaMar: "Com ondas de {ondas} m em mar aberto, hoje é dia de água abrigada: enseada, lagoa e canal.",
    tempoFechado: "Tempo fechado",
    linhaChuva: "Com chuva no radar, o dia pede passeio a pé e mesa boa. A praia fica para amanhã.",
    hojeANoite: "Hoje à noite",
    linhaNoite: "O sol já se pôs. A noite na região é de mesa na calçada, música ao vivo e passeio a pé.",
    dica: "Dica de quem mora aqui",
  },
  en: {
    edicao: "Issue no.",
    apresenta: "presents",
    titulo: "Cabo Frio|Guide",
    lema: "Beaches, good food, the corner market, trails and day trips to Arraial do Cabo and Búzios. Written by people who live here.",
    ultimas: "Now",
    buscando: "Fetching the latest report for Cabo Frio…",
    marAgora: "The sea right now",
    legendaMar: "This engraving moves with live data: wave height, wind and the position of the sun are Cabo Frio’s at this moment.",
    legendaSemDados: "Moving engraving of the sea at Cabo Frio.",
    hoje: "Today in the region",
    vento: "Wind",
    mar: "Sea",
    agua: "Water",
    sol: "Sun",
    uv: "UV",
    chuva: "chance of rain",
    periodo: "waves every",
    maxmin: "high {a}° · low {b}°",
    fonte: "Data: Open-Meteo. Waves measured offshore.",
    indisponivel: "Report unavailable right now. Try again shortly.",
    agenda: "What’s on",
    agoraSelo: "now",
    roteiro: "Build my itinerary",
    nestaEdicao: "In this issue",
    verCaderno: "Read in section",
    mesa: "Table of the day",
    trilha: "Trail of the day",
    clique: "Shot of the day",
    praiaDoDia: "Beach of the day",
    linhaSol: "{estado} and {temp}° right now. A good day to hit the beach road.",
    linhaPadrao: "Today’s pick from people who live here.",
    marAgitado: "Rough sea",
    linhaMar: "With {ondas} m waves offshore, today calls for sheltered water: coves, lagoon and canal.",
    tempoFechado: "Grey skies",
    linhaChuva: "With rain on the radar, today is for a walk and a good table. The beach can wait.",
    hojeANoite: "Tonight",
    linhaNoite: "The sun is down. Evenings here mean sidewalk tables, live music and a stroll.",
    dica: "Local tip",
  },
  es: {
    edicao: "Edición n.º",
    apresenta: "presenta",
    titulo: "Guía de|Cabo Frio",
    lema: "Playas, buena mesa, el mercado de la esquina, senderos y los paseos a Arraial do Cabo y Búzios. Escrito por quienes viven aquí.",
    ultimas: "Ahora",
    buscando: "Buscando el parte de ahora en Cabo Frio…",
    marAgora: "El mar ahora",
    legendaMar: "El grabado se mueve con los datos del momento: la altura de las olas, el viento y la posición del sol son los de Cabo Frio en este instante.",
    legendaSemDados: "Grabado en movimiento del mar de Cabo Frio.",
    hoje: "Hoy en la región",
    vento: "Viento",
    mar: "Mar",
    agua: "Agua",
    sol: "Sol",
    uv: "UV",
    chuva: "prob. de lluvia",
    periodo: "olas cada",
    maxmin: "máx {a}° · mín {b}°",
    fonte: "Datos: Open-Meteo. Olas medidas en mar abierto.",
    indisponivel: "Parte no disponible ahora. Intente de nuevo en un momento.",
    agenda: "Agenda",
    agoraSelo: "ahora",
    roteiro: "Armar mi itinerario",
    nestaEdicao: "En esta edición",
    verCaderno: "Leer en la sección",
    mesa: "Mesa del día",
    trilha: "Sendero del día",
    clique: "Foto del día",
    praiaDoDia: "Playa del día",
    linhaSol: "{estado} y {temp}° ahora. Buen día para tomar la ruta de la playa.",
    linhaPadrao: "La elección de hoy de quienes viven aquí.",
    marAgitado: "Mar agitado",
    linhaMar: "Con olas de {ondas} m en mar abierto, hoy toca agua resguardada: ensenada, laguna y canal.",
    tempoFechado: "Tiempo cerrado",
    linhaChuva: "Con lluvia en el radar, el día pide paseo a pie y buena mesa. La playa queda para mañana.",
    hojeANoite: "Esta noche",
    linhaNoite: "El sol ya se puso. La noche aquí es de mesa en la vereda, música en vivo y paseo a pie.",
    dica: "Consejo de quien vive aquí",
  },
};

const LOCALE: Record<Lang, string> = { pt: "pt-BR", en: "en-US", es: "es-ES" };

const diaDoAno = (d: Date) =>
  Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(d.getFullYear(), 0, 0)) / 86400000);

const troca = (texto: string, valores: Record<string, string | number>) =>
  texto.replace(/\{(\w+)\}/g, (_, k) => String(valores[k] ?? ""));

// Lugares candidatos à manchete, por motivo
const ABRIGADAS = ["ilha-do-japones", "praia-do-forno", "praia-ferradura", "praia-dos-anjos"];
const A_PE = ["forte-sao-mateus", "bairro-passagem", "rua-das-pedras", "orla-bardot"];
const DE_NOITE = ["bairro-passagem", "rua-das-pedras", "porto-da-barra"];
const DE_SOL = [
  "praia-do-forte", "pero-conchas", "prainhas-pontal-atalaia", "praia-geribá", "ilha-do-japones",
  "praia-joao-fernandes", "praia-grande-arraial", "reserva-do-pero", "praia-azeda",
];

const LUGARES = [
  ...touristPlaces.map((p) => ({ ...p, caderno: "praias", cidade: "Cabo Frio" })),
  ...arraialPlaces.map((p) => ({ ...p, caderno: "arraial", cidade: "Arraial do Cabo" })),
  ...buziosPlaces.map((p) => ({ ...p, caderno: "buzios", cidade: "Búzios" })),
];

function escolherManchete(b: Boletim | undefined, n: number, t: Record<string, string>, fmt: (x: number) => string, lang: Lang) {
  let lista = DE_SOL;
  let chapeu = t.praiaDoDia;
  let linha = t.linhaPadrao;
  if (b) {
    if (!b.dia) {
      lista = DE_NOITE;
      chapeu = t.hojeANoite;
      linha = t.linhaNoite;
    } else if (b.codigoTempo >= 51) {
      lista = A_PE;
      chapeu = t.tempoFechado;
      linha = t.linhaChuva;
    } else if (b.ondas !== null && b.ondas >= 1.5) {
      lista = ABRIGADAS;
      chapeu = t.marAgitado;
      linha = troca(t.linhaMar, { ondas: fmt(b.ondas) });
    } else {
      const estado = estadoDoMar(b.ondas, lang) || descricaoTempo(b.codigoTempo, lang);
      linha = troca(t.linhaSol, { estado, temp: Math.round(b.temperatura) });
    }
  }
  const id = lista[n % lista.length];
  const lugar = LUGARES.find((p) => p.id === id) ?? LUGARES[0];
  return { lugar, chapeu, linha };
}

export const Capa = ({ indice, onNavigate, onBuildItinerary, servico }: CapaProps) => {
  const { language, t: tr } = useLanguage();
  const lang = (["pt", "en", "es"].includes(language) ? language : "pt") as Lang;
  const t = T[lang];
  const locale = LOCALE[lang];
  const { data: b, isError } = useBoletim();
  const [semWebgl, setSemWebgl] = useState(false);

  const hoje = useMemo(() => new Date(), []);
  const n = diaDoAno(hoje);
  const fmt = (x: number, casas = 1) =>
    x.toLocaleString(locale, { minimumFractionDigits: casas, maximumFractionDigits: casas });
  const hora = (d: Date) => d.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" });

  const dataExtenso = hoje.toLocaleDateString(locale, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const agora = Date.now();
  // pré-visualização: ?capa=dia | tarde | noite força a hora da gravura
  const forcar = useMemo(() => new URLSearchParams(window.location.search).get("capa"), []);
  const progressoReal = b ? (agora - b.nascer.getTime()) / (b.por.getTime() - b.nascer.getTime()) : 0.35;
  const progressoSol = forcar === "dia" ? 0.4 : forcar === "tarde" ? 0.96 : progressoReal;
  const eDia = forcar === "dia" || forcar === "tarde" ? true : forcar === "noite" ? false : b ? b.dia : true;

  const manchete = escolherManchete(b, n, t, (x) => fmt(x), lang);
  const textoManchete = textoDoLugar[manchete.lugar.id];
  const fotoManchete = gravuraDoLugar(manchete.lugar.id);
  const cadernoManchete = indice.find((i) => i.id === manchete.lugar.caderno);

  const eventos = useMemo(() => proximosEventos(3), []);

  // as três chamadas giram a cada dia
  const mesas = restaurantes.filter((r) => r.cidade === "cabo-frio");
  const mesa = mesas[n % mesas.length];
  const trilha = trails[n % trails.length];
  const clique = photospots[n % photospots.length];
  const janela: Record<string, string> = {
    "golden-sunrise": tr("photospots.goldenSunrise"),
    "golden-sunset": tr("photospots.goldenSunset"),
    "blue-hour": tr("photospots.blueHour"),
    "golden-morning": tr("photospots.goldenMorning"),
  };

  const uvRotulo = (uv: number) =>
    lang === "en"
      ? uv >= 8 ? "very high" : uv >= 6 ? "high" : uv >= 3 ? "moderate" : "low"
      : lang === "es"
        ? uv >= 8 ? "muy alto" : uv >= 6 ? "alto" : uv >= 3 ? "moderado" : "bajo"
        : uv >= 8 ? "muito alto" : uv >= 6 ? "alto" : uv >= 3 ? "moderado" : "baixo";

  const letreiro: ReactNode[] = [];
  if (b) {
    letreiro.push(<><b>{Math.round(b.temperatura)}°</b> {descricaoTempo(b.codigoTempo, lang)}</>);
    letreiro.push(<>{t.vento} <b>{pontoCardeal(b.direcaoVento)}</b> {Math.round(b.vento)} km/h</>);
    if (b.ondas !== null) letreiro.push(<>{t.mar}: <b>{fmt(b.ondas)} m</b> · {estadoDoMar(b.ondas, lang)}</>);
    if (b.aguaTemp !== null) letreiro.push(<>{t.agua} <b>{fmt(b.aguaTemp)}°</b></>);
    letreiro.push(<>{t.sol} <b>{hora(b.nascer)}</b> – <b>{hora(b.por)}</b></>);
    if (b.uv !== null) letreiro.push(<>{t.uv} <b>{Math.round(b.uv)}</b> · {uvRotulo(b.uv)}</>);
  }
  if (eventos[0]) {
    letreiro.push(
      <>
        {t.agenda}: <b>{eventos[0].event.title[lang] || eventos[0].event.title.pt}</b> ·{" "}
        {eventos[0].start.toLocaleDateString(locale, { day: "numeric", month: "short" })}
      </>,
    );
  }

  const [tituloA, tituloB] = t.titulo.split("|");
  const destaqueNoFim = lang !== "en";

  return (
    <header className="capa" id="capa">
      <div className="miolo">
        <div className="capa-faixa entra">
          <time dateTime={hoje.toISOString().slice(0, 10)}>{dataExtenso}</time>
          <span className="so-largo">
            {t.edicao} {n} · Cabo Frio, RJ
          </span>
          <LanguageSelector />
        </div>
        <hr className="fio-duplo" />

        <div className="capa-cabecalho">
          <span className="capa-assina entra">
            <img src={riosLogo} alt="RIOS Hospedagens" />
            {t.apresenta}
          </span>
          <h1 className="capa-titulo">
            {destaqueNoFim ? (
              <>
                {tituloA} <em>{tituloB}</em>
              </>
            ) : (
              <>
                <em>{tituloA}</em> {tituloB}
              </>
            )}
          </h1>
          <p className="capa-lema entra e2">{t.lema}</p>
        </div>

        <div className="letreiro entra e3" aria-label={t.ultimas}>
          <span className="letreiro-selo">{t.ultimas}</span>
          {letreiro.length > 1 ? (
            <div className="letreiro-trilho">
              {[0, 1].map((copia) => (
                <div key={copia} className="flex" aria-hidden={copia === 1 ? true : undefined}>
                  {letreiro.map((item, i) => (
                    <span key={i} className="letreiro-item">
                      {item}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          ) : (
            <span className="letreiro-item">{isError ? t.indisponivel : t.buscando}</span>
          )}
        </div>

        <div className="capa-grade">
          <div className="min-w-0">
            <figure className="capa-mar entra e3">
              <div className="capa-mar-quadro">
                <span className="capa-mar-selo">
                  <i aria-hidden />
                  {t.marAgora}
                </span>
                {semWebgl ? (
                  <img src={gravura("praia-do-forte")?.src} alt="Praia do Forte, Cabo Frio" />
                ) : (
                  <Suspense fallback={<div />}>
                    <MarAgora
                      ondas={b?.ondas ?? null}
                      vento={b?.vento ?? null}
                      dia={eDia}
                      progressoSol={progressoSol}
                      aoFalhar={() => setSemWebgl(true)}
                    />
                  </Suspense>
                )}
              </div>
              <figcaption className="legenda">
                <b>{t.marAgora}.</b>{" "}
                {b && b.ondas !== null
                  ? `${estadoDoMar(b.ondas, lang)}: ${fmt(b.ondas)} m, ${t.vento.toLowerCase()} ${pontoCardeal(b.direcaoVento)} ${Math.round(b.vento)} km/h${b.aguaTemp !== null ? `, ${t.agua.toLowerCase()} ${fmt(b.aguaTemp)}°` : ""}. `
                  : ""}
                {b ? t.legendaMar : t.legendaSemDados}
              </figcaption>
            </figure>

            <section className="manchete entra e4" aria-labelledby="manchete-titulo">
              <hr className="fio" />
              <div className="pt-3">
                <span className="chapeu">
                  {manchete.chapeu} · {manchete.lugar.cidade}
                </span>
                <h2 className="manchete-titulo" id="manchete-titulo">
                  <a
                    href={`#${manchete.lugar.caderno}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(manchete.lugar.caderno);
                    }}
                  >
                    {manchete.lugar.name}
                  </a>
                </h2>
                <p className="manchete-linha-fina">{manchete.linha}</p>
              </div>
              <div className="manchete-corpo">
                <div>
                  <p className="manchete-texto">{textoManchete?.description}</p>
                  {textoManchete?.tips && (
                    <p className="materia-dica">
                      <b>{t.dica}</b>
                      {textoManchete.tips}
                    </p>
                  )}
                  <div className="materia-acoes">
                    <button type="button" className="link-seta" onClick={() => onNavigate(manchete.lugar.caderno)}>
                      {t.verCaderno} {cadernoManchete?.titulo ?? ""}
                      <span aria-hidden>→</span>
                    </button>
                  </div>
                </div>
                {fotoManchete && (
                  <figure className="manchete-foto">
                    <img src={fotoManchete.src} alt={manchete.lugar.name} width={800} height={600} />
                    <figcaption className="legenda">{fotoManchete.credit}</figcaption>
                  </figure>
                )}
              </div>
            </section>
          </div>

          <aside className="capa-lateral entra e4 min-w-0">
            <h2 className="caixa-titulo">{t.hoje}</h2>
            {b ? (
              <>
                <div className="boletim-agora">
                  <span className="boletim-temp">
                    {Math.round(b.temperatura)}
                    <sup>°</sup>
                  </span>
                  <div className="boletim-resumo">
                    {descricaoTempo(b.codigoTempo, lang)}
                    <small>{troca(t.maxmin, { a: Math.round(b.maxima), b: Math.round(b.minima) })}</small>
                  </div>
                </div>
                <ul className="boletim-lista">
                  <li>
                    <span
                      className="bussola"
                      style={{ ["--giro" as string]: `${b.direcaoVento}deg` }}
                      aria-hidden
                    />
                    <span className="boletim-rotulo">{t.vento}</span>
                    <span className="boletim-valor">
                      {pontoCardeal(b.direcaoVento)} · {Math.round(b.vento)} km/h
                    </span>
                  </li>
                  {b.ondas !== null && (
                    <li>
                      <Waves aria-hidden />
                      <span className="boletim-rotulo">{t.mar}</span>
                      <span className="boletim-valor">
                        {fmt(b.ondas)} m · {estadoDoMar(b.ondas, lang)}
                        {b.periodoOndas !== null && (
                          <small>
                            {t.periodo} {Math.round(b.periodoOndas)} s
                          </small>
                        )}
                      </span>
                    </li>
                  )}
                  {b.aguaTemp !== null && (
                    <li>
                      <Thermometer aria-hidden />
                      <span className="boletim-rotulo">{t.agua}</span>
                      <span className="boletim-valor">{fmt(b.aguaTemp)}°C</span>
                    </li>
                  )}
                  <li>
                    <Sunrise aria-hidden />
                    <span className="boletim-rotulo">{t.sol}</span>
                    <span className="boletim-valor">
                      {hora(b.nascer)} – {hora(b.por)}
                    </span>
                  </li>
                  {b.uv !== null && (
                    <li>
                      <Sun aria-hidden />
                      <span className="boletim-rotulo">{t.uv}</span>
                      <span className="boletim-valor">
                        {Math.round(b.uv)} · {uvRotulo(b.uv)}
                      </span>
                    </li>
                  )}
                  {b.chanceChuva !== null && (
                    <li>
                      <Umbrella aria-hidden />
                      <span className="boletim-rotulo">{lang === "pt" ? "Chuva" : lang === "es" ? "Lluvia" : "Rain"}</span>
                      <span className="boletim-valor">
                        {Math.round(b.chanceChuva)}%<small>{t.chuva}</small>
                      </span>
                    </li>
                  )}
                </ul>
                <p className="boletim-fonte">{t.fonte}</p>
              </>
            ) : (
              <p className="legenda">{isError ? t.indisponivel : t.buscando}</p>
            )}

            <h2 className="caixa-titulo mt-7">{t.agenda}</h2>
            <ul className="agenda">
              {eventos.map(({ event, start, emAndamento }) => (
                <li key={event.id}>
                  <div className="agenda-data" aria-hidden>
                    <b>{start.getDate()}</b>
                    <span>{start.toLocaleDateString(locale, { month: "short" }).replace(".", "")}</span>
                  </div>
                  <div className="min-w-0">
                    <div className="agenda-nome">
                      {event.title[lang] || event.title.pt}
                      {emAndamento && <span className="agenda-agora">{t.agoraSelo}</span>}
                    </div>
                    <div className="agenda-onde">
                      {start.toLocaleDateString(locale, { day: "numeric", month: "long" })} · {event.location}
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <button type="button" className="btn-terra w-full mt-6" onClick={onBuildItinerary}>
              <Route className="h-4 w-4" aria-hidden />
              {t.roteiro}
            </button>
          </aside>
        </div>

        <div className="chamadas">
          <button type="button" className="chamada" onClick={() => onNavigate("gastronomia")}>
            <img src={gravuraDaCozinha(mesa.category)?.src} alt="" loading="lazy" width={96} height={96} />
            <span>
              <span className="chapeu azul">
                {t.mesa} · {mesa.category}
              </span>
              <span className="chamada-titulo block">{mesa.name}</span>
              <p>{mesa.description}</p>
            </span>
          </button>
          <button type="button" className="chamada" onClick={() => onNavigate("trilhas")}>
            <img src={gravuraDoLugar(trilha.id)?.src} alt="" loading="lazy" width={96} height={96} />
            <span>
              <span className="chapeu azul">
                {t.trilha} · {trilha.difficulty}
              </span>
              <span className="chamada-titulo block">{trilha.name}</span>
              <p>{trilha.reward}</p>
            </span>
          </button>
          <button type="button" className="chamada" onClick={() => onNavigate("fotospots")}>
            <img src={gravuraDoLugar(clique.id)?.src} alt="" loading="lazy" width={96} height={96} />
            <span>
              <span className="chapeu azul">
                {t.clique} · {janela[clique.bestWindow] || clique.bestWindow}
              </span>
              <span className="chamada-titulo block">{clique.name}</span>
              <p>{clique.tip}</p>
            </span>
          </button>
        </div>

        <nav className="indice" aria-label={t.nestaEdicao}>
          <span className="rot">{t.nestaEdicao}</span>
          <ol className="indice-lista">
            {indice.map((item) => (
              <li key={item.id}>
                <button type="button" onClick={() => onNavigate(item.id)}>
                  <span>{item.numero}</span>
                  {item.titulo}
                </button>
              </li>
            ))}
          </ol>
        </nav>

        {servico}
      </div>
    </header>
  );
};
