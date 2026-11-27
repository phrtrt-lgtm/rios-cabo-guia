import { useQuery } from '@tanstack/react-query';

// Boletim da capa: tempo e mar de agora em Cabo Frio.
// Fonte: Open-Meteo (previsão e API marinha), sem chave e sem dado do visitante;
// só as coordenadas da cidade vão na consulta.

const LAT = -22.8794;
const LNG = -42.0186;
// ponto no mar, em frente à Praia do Forte
const MAR_LAT = -22.9;
const MAR_LNG = -41.98;

export interface Boletim {
  temperatura: number;
  codigoTempo: number;
  vento: number; // km/h
  direcaoVento: number; // graus, de onde vem
  dia: boolean;
  nascer: Date;
  por: Date;
  maxima: number;
  minima: number;
  uv: number | null;
  chanceChuva: number | null;
  ondas: number | null; // metros
  periodoOndas: number | null; // segundos
  aguaTemp: number | null;
  atualizadoEm: Date;
}

async function buscar(): Promise<Boletim> {
  const tempoUrl =
    `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LNG}` +
    `&current=temperature_2m,weather_code,wind_speed_10m,wind_direction_10m,is_day` +
    `&daily=sunrise,sunset,temperature_2m_max,temperature_2m_min,uv_index_max,precipitation_probability_max` +
    `&timezone=America%2FSao_Paulo&forecast_days=1`;
  const marUrl =
    `https://marine-api.open-meteo.com/v1/marine?latitude=${MAR_LAT}&longitude=${MAR_LNG}` +
    `&current=wave_height,wave_period,sea_surface_temperature&timezone=America%2FSao_Paulo`;

  const [tempoRes, marRes] = await Promise.allSettled([fetch(tempoUrl), fetch(marUrl)]);
  if (tempoRes.status !== 'fulfilled' || !tempoRes.value.ok) throw new Error('tempo indisponível');
  const tempo = await tempoRes.value.json();

  // o mar é um extra: se falhar, o boletim sai sem ele
  let mar: { current?: Record<string, number> } | null = null;
  if (marRes.status === 'fulfilled' && marRes.value.ok) {
    mar = await marRes.value.json().catch(() => null);
  }

  const c = tempo.current;
  const d = tempo.daily;
  return {
    temperatura: c.temperature_2m,
    codigoTempo: c.weather_code,
    vento: c.wind_speed_10m,
    direcaoVento: c.wind_direction_10m,
    dia: c.is_day === 1,
    nascer: new Date(d.sunrise[0]),
    por: new Date(d.sunset[0]),
    maxima: d.temperature_2m_max[0],
    minima: d.temperature_2m_min[0],
    uv: d.uv_index_max?.[0] ?? null,
    chanceChuva: d.precipitation_probability_max?.[0] ?? null,
    ondas: mar?.current?.wave_height ?? null,
    periodoOndas: mar?.current?.wave_period ?? null,
    aguaTemp: mar?.current?.sea_surface_temperature ?? null,
    atualizadoEm: new Date(),
  };
}

export function useBoletim() {
  return useQuery({
    queryKey: ['boletim-cabo-frio'],
    queryFn: buscar,
    staleTime: 15 * 60 * 1000,
    refetchInterval: 30 * 60 * 1000,
    retry: 1,
  });
}

const PONTOS = ['N', 'NE', 'L', 'SE', 'S', 'SO', 'O', 'NO'];
/** Graus → ponto cardeal em português (L = leste, O = oeste). */
export const pontoCardeal = (graus: number) => PONTOS[Math.round(graus / 45) % 8];

const TEMPO_PT: Record<number, string> = {
  0: 'Céu limpo', 1: 'Poucas nuvens', 2: 'Parcialmente nublado', 3: 'Nublado',
  45: 'Neblina', 48: 'Neblina',
  51: 'Chuvisco', 53: 'Chuvisco', 55: 'Chuvisco forte',
  61: 'Chuva leve', 63: 'Chuva', 65: 'Chuva forte',
  80: 'Pancadas de chuva', 81: 'Pancadas de chuva', 82: 'Pancadas fortes',
  95: 'Trovoada', 96: 'Trovoada', 99: 'Trovoada forte',
};
const TEMPO_EN: Record<number, string> = {
  0: 'Clear sky', 1: 'Mostly clear', 2: 'Partly cloudy', 3: 'Overcast',
  45: 'Fog', 48: 'Fog',
  51: 'Drizzle', 53: 'Drizzle', 55: 'Heavy drizzle',
  61: 'Light rain', 63: 'Rain', 65: 'Heavy rain',
  80: 'Showers', 81: 'Showers', 82: 'Heavy showers',
  95: 'Thunderstorm', 96: 'Thunderstorm', 99: 'Severe thunderstorm',
};
const TEMPO_ES: Record<number, string> = {
  0: 'Cielo despejado', 1: 'Poco nublado', 2: 'Parcialmente nublado', 3: 'Nublado',
  45: 'Niebla', 48: 'Niebla',
  51: 'Llovizna', 53: 'Llovizna', 55: 'Llovizna fuerte',
  61: 'Lluvia ligera', 63: 'Lluvia', 65: 'Lluvia fuerte',
  80: 'Chubascos', 81: 'Chubascos', 82: 'Chubascos fuertes',
  95: 'Tormenta', 96: 'Tormenta', 99: 'Tormenta fuerte',
};
export function descricaoTempo(codigo: number, lang: string): string {
  const mapa = lang === 'en' ? TEMPO_EN : lang === 'es' ? TEMPO_ES : TEMPO_PT;
  return mapa[codigo] ?? mapa[3];
}

/** Leitura do mar em uma palavra, para quem não lê altura de onda. */
export function estadoDoMar(ondas: number | null, lang: string): string {
  if (ondas === null) return '';
  const i = ondas < 0.5 ? 0 : ondas < 1 ? 1 : ondas < 1.75 ? 2 : 3;
  const mapa =
    lang === 'en' ? ['Flat sea', 'Calm sea', 'Moderate sea', 'Rough sea']
    : lang === 'es' ? ['Mar plano', 'Mar tranquilo', 'Mar moderado', 'Mar agitado']
    : ['Mar liso', 'Mar calmo', 'Mar mexido', 'Mar agitado'];
  return mapa[i];
}
