// Agenda da região: eventos que se repetem todo ano.
// Carnaval e Semana Santa mudam de data a cada ano (dependem da Páscoa), por
// isso são calculados; os demais têm dia fixo. `month` é 0-11.

export type EventCategory = "festival" | "music" | "gastronomy" | "culture" | "sports" | "religious";

export type LocalEvent = {
  id: string;
  title: Record<string, string>;
  description: Record<string, string>;
  /** Data móvel, calculada a partir da Páscoa do ano. */
  movel?: "carnaval" | "semana-santa";
  month: number;
  day: number;
  endMonth?: number;
  endDay?: number;
  time?: string;
  location: string;
  category: EventCategory;
};

/** Domingo de Páscoa (algoritmo de Meeus/Jones/Butcher). */
export function pascoa(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31) - 1;
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month, day);
}

const maisDias = (base: Date, dias: number, h: number, min: number, s: number) =>
  new Date(base.getFullYear(), base.getMonth(), base.getDate() + dias, h, min, s);

/** Datas reais de um evento no ano pedido. */
export function resolveEventDates(event: LocalEvent, year: number) {
  if (event.movel === "carnaval") {
    const p = pascoa(year);
    // de sábado a terça-feira de Carnaval
    return { start: maisDias(p, -50, 12, 0, 0), end: maisDias(p, -47, 23, 59, 59) };
  }
  if (event.movel === "semana-santa") {
    const p = pascoa(year);
    // de quinta-feira santa ao domingo de Páscoa
    return { start: maisDias(p, -3, 12, 0, 0), end: maisDias(p, 0, 23, 59, 59) };
  }
  const start = new Date(year, event.month, event.day, 12, 0, 0);
  const end =
    event.endMonth !== undefined && event.endDay !== undefined
      ? new Date(year, event.endMonth, event.endDay, 23, 59, 59)
      : new Date(year, event.month, event.day, 23, 59, 59);
  return { start, end };
}

export interface EventoResolvido {
  event: LocalEvent;
  start: Date;
  end: Date;
  emAndamento: boolean;
}

/** Próximos eventos a partir de hoje, em ordem, um por evento. */
export function proximosEventos(limite = 4, hoje = new Date()): EventoResolvido[] {
  const dia = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
  const todos: EventoResolvido[] = [];
  for (const event of annualEvents) {
    for (const y of [dia.getFullYear(), dia.getFullYear() + 1]) {
      const { start, end } = resolveEventDates(event, y);
      if (end >= dia) {
        todos.push({ event, start, end, emAndamento: start <= hoje && end >= dia });
        break;
      }
    }
  }
  return todos.sort((a, b) => a.start.getTime() - b.start.getTime()).slice(0, limite);
}

// Eventos recorrentes anuais da Região dos Lagos
export const annualEvents: LocalEvent[] = [
  {
    id: "carnaval",
    title: {
      pt: "Carnaval de Cabo Frio",
      en: "Cabo Frio Carnival",
      es: "Carnaval de Cabo Frio",
    },
    description: {
      pt: "Blocos de rua, shows na Praia do Forte e desfile de escolas de samba.",
      en: "Street parades, shows at Praia do Forte and samba school parades.",
      es: "Desfiles callejeros, shows en Praia do Forte y desfile de escuelas de samba.",
    },
    movel: "carnaval",
    month: 1,
    day: 14,
    location: "Praia do Forte e Centro - Cabo Frio",
    category: "festival",
  },
  {
    id: "semana-santa",
    title: {
      pt: "Semana Santa em Cabo Frio",
      en: "Holy Week in Cabo Frio",
      es: "Semana Santa en Cabo Frio",
    },
    description: {
      pt: "Procissões, missas e celebrações religiosas na Semana Santa. Alta temporada de visitantes.",
      en: "Processions, masses and religious celebrations during Holy Week. High tourist season.",
      es: "Procesiones, misas y celebraciones religiosas en Semana Santa. Alta temporada de visitantes.",
    },
    movel: "semana-santa",
    month: 3,
    day: 2,
    location: "Centro Histórico - Cabo Frio",
    category: "religious",
  },
  {
    id: "festa-junina",
    title: {
      pt: "Festa Junina",
      en: "June Festival",
      es: "Fiesta de Junio",
    },
    description: {
      pt: "Quadrilhas, forró, comidas típicas e fogueiras. Tradição cultural em toda a região.",
      en: "Square dances, forró music, traditional food and bonfires. Cultural tradition across the region.",
      es: "Cuadrillas, forró, comidas típicas y fogatas. Tradición cultural en toda la región.",
    },
    month: 5, // Junho
    day: 13,
    endMonth: 5,
    endDay: 29,
    location: "Cabo Frio, Arraial do Cabo e Búzios",
    category: "festival",
  },
  {
    id: "sao-pedro",
    title: {
      pt: "Festa de São Pedro dos Pescadores",
      en: "St. Peter of the Fishermen Festival",
      es: "Fiesta de San Pedro de los Pescadores",
    },
    description: {
      pt: "Procissão marítima em homenagem ao padroeiro dos pescadores na Lagoa de Araruama.",
      en: "Maritime procession honoring the patron saint of fishermen on Araruama Lagoon.",
      es: "Procesión marítima en honor al patrono de los pescadores en la Laguna de Araruama.",
    },
    month: 5, // Junho
    day: 29,
    location: "Arraial do Cabo e Cabo Frio",
    category: "religious",
  },
  {
    id: "assuncao",
    title: {
      pt: "Festa de N. Sra. da Assunção",
      en: "Our Lady of the Assumption Festival",
      es: "Fiesta de Ntra. Sra. de la Asunción",
    },
    description: {
      pt: "Padroeira de Cabo Frio. Procissões, missas e festividades religiosas no centro histórico.",
      en: "Patron saint of Cabo Frio. Processions, masses and festivities at the historic center.",
      es: "Patrona de Cabo Frio. Procesiones, misas y festividades en el centro histórico.",
    },
    month: 7, // Agosto
    day: 15,
    location: "Igreja Matriz - Centro Histórico",
    category: "religious",
  },
  {
    id: "aniversario-cabo-frio",
    title: {
      pt: "Aniversário de Cabo Frio",
      en: "Cabo Frio Anniversary",
      es: "Aniversario de Cabo Frio",
    },
    description: {
      pt: "Fundação de Cabo Frio em 13 de novembro de 1615. Shows, eventos culturais e comemorações.",
      en: "Founding of Cabo Frio on November 13, 1615. Shows, cultural events and celebrations.",
      es: "Fundación de Cabo Frio el 13 de noviembre de 1615. Shows, eventos culturales y celebraciones.",
    },
    month: 10, // Novembro
    day: 13,
    location: "Cabo Frio",
    category: "festival",
  },
  {
    id: "reveillon",
    title: {
      pt: "Réveillon na Praia do Forte",
      en: "New Year’s Eve at Praia do Forte",
      es: "Año Nuevo en Praia do Forte",
    },
    description: {
      pt: "Queima de fogos na orla da Praia do Forte. A cidade lota: vá a pé se puder e chegue cedo.",
      en: "Fireworks along Praia do Forte. The city gets crowded: walk if you can and arrive early.",
      es: "Fuegos artificiales en Praia do Forte. La ciudad se llena: vaya a pie y llegue temprano.",
    },
    month: 11,
    day: 31,
    location: "Praia do Forte - Cabo Frio",
    category: "festival",
  },
];
