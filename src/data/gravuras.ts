// Gravuras do guia: uma série única de ilustrações em estilo de impressão de
// jornal (azul-noite, terracota e turquesa sobre papel creme).
//
// De onde vêm:
//  - lugares com `foto`: redesenhados a partir de uma foto real do lugar
//    (Wikimedia Commons, licença livre). O crédito do fotógrafo é obrigatório
//    e aparece na legenda de cada matéria.
//  - os demais: desenhados a partir de descrição, no mesmo estilo. São
//    ilustrações de clima, não retratos fiéis do lugar ou do estabelecimento.
//
// Arquivos em src/assets/gravuras/<slug>.webp (800×600).

const arquivos = import.meta.glob('@/assets/gravuras/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

const URLS: Record<string, string> = {};
for (const [caminho, url] of Object.entries(arquivos)) {
  const slug = caminho.split('/').pop()!.replace('.webp', '');
  URLS[slug] = url;
}

export interface Gravura {
  src: string;
  /** Legenda de crédito, pronta para mostrar. */
  credit: string;
}

const CREDITO_ILUSTRA = 'Ilustração RIOS';
const sobreFoto = (autor: string, licenca: string) =>
  `Gravura RIOS sobre foto de ${autor} · ${licenca}`;

/** Fotos que serviram de base, por slug da gravura. */
const FOTO_BASE: Record<string, string> = {
  'praia-do-forte': sobreFoto('Ezarate', 'CC BY-SA 3.0'),
  'ilha-do-japones': sobreFoto('Rodrigo Gadelha', 'CC BY-SA 3.0'),
  'pero-conchas': sobreFoto('Carlos Erbs Jr / MTur', 'domínio público'),
  'reserva-do-pero': sobreFoto('Odemilson', 'CC BY-SA 4.0'),
  'forte-sao-mateus': sobreFoto('Halley Pacheco de Oliveira', 'CC BY-SA 3.0'),
  'morro-da-guia': sobreFoto('Josué Marinho', 'CC BY 3.0'),
  'bairro-passagem': sobreFoto('Newton Paz Peres', 'CC BY-SA 3.0'),
  'praia-grande-arraial': sobreFoto('Luis Eduardo Souza', 'CC BY-SA 4.0'),
  'gruta-azul': sobreFoto('Ezarate', 'CC BY-SA 3.0'),
  'ilha-do-farol': sobreFoto('Ezarate', 'CC BY-SA 3.0'),
  'pontal-atalaia': sobreFoto('Gladstone Peixoto Moraes', 'domínio público'),
  'praia-joao-fernandes': sobreFoto('Halley Pacheco de Oliveira', 'CC BY-SA 3.0'),
  'praia-geriba': sobreFoto('Patrick Montenegro', 'CC0'),
  'praia-ferradura': sobreFoto('Msadp77', 'CC BY-SA 3.0'),
  'morro-pontuda': sobreFoto('Gledson Agra de Carvalho', 'CC BY-SA 4.0'),
  'morro-vigia': sobreFoto('Carlos Erbs Jr / MTur', 'domínio público'),
  'dunas-pero': sobreFoto('Eduardo Cerqueira dos Santos', 'CC BY-SA 3.0'),
};

export function gravura(slug: string | undefined): Gravura | undefined {
  if (!slug || !URLS[slug]) return undefined;
  return { src: URLS[slug], credit: FOTO_BASE[slug] ?? CREDITO_ILUSTRA };
}

/** Lugar, trilha, foto-spot ou rota → slug da gravura. */
const POR_LUGAR: Record<string, string> = {
  // Cabo Frio
  'praia-do-forte': 'praia-do-forte',
  'ilha-do-japones': 'ilha-do-japones',
  'pero-conchas': 'pero-conchas',
  'reserva-do-pero': 'reserva-do-pero',
  'forte-sao-mateus': 'forte-sao-mateus',
  'morro-da-guia': 'morro-da-guia',
  'bairro-passagem': 'bairro-passagem',
  // Arraial do Cabo
  'prainhas-pontal-atalaia': 'prainhas-pontal',
  'praia-do-forno': 'praia-do-forno',
  'praia-do-farol': 'ilha-do-farol',
  'praia-grande-arraial': 'praia-grande-arraial',
  'prainha-arraial': 'prainha-arraial',
  'praia-dos-anjos': 'praia-dos-anjos',
  'gruta-azul-arraial': 'gruta-azul',
  // Búzios
  'praia-geribá': 'praia-geriba',
  'praia-ferradurinha': 'praia-ferradurinha',
  'praia-ferradura': 'praia-ferradura',
  'praia-joao-fernandes': 'praia-joao-fernandes',
  'praia-azeda': 'praia-azeda',
  'praia-tartaruga': 'praia-tartaruga',
  'praia-brava': 'praia-brava',
  'orla-bardot': 'orla-bardot',
  'porto-da-barra': 'porto-da-barra',
  'rua-das-pedras': 'rua-das-pedras',
  // Trilhas
  'morro-vigia-cabo-frio': 'morro-vigia',
  'dunas-pero-cabo-frio': 'dunas-pero',
  'lencois-pero-cabo-frio': 'reserva-do-pero',
  'morro-guia-cabo-frio': 'morro-da-guia',
  'praia-forno-arraial': 'praia-do-forno',
  'praia-brava-arraial': 'trilha-costeira',
  'circuito-atalaia-arraial': 'pontal-atalaia',
  'prainhas-atalaia-arraial': 'prainhas-pontal',
  'serra-emerencias-buzios': 'morro-pontuda',
  'tucuns-jose-goncalves-buzios': 'trilha-costeira',
  'ponta-lagoinha-buzios': 'ponta-lagoinha',
  'pai-vitorio-buzios': 'praia-ferradurinha',
  'olho-de-boi-buzios': 'praia-brava',
  // Foto-spots
  'orla-praia-forte': 'praia-do-forte',
  'canal-itajuru': 'canal-itajuru',
  'morro-vigia-foto': 'morro-vigia',
  'ilha-japones': 'ilha-do-japones',
  'escadaria-prainhas': 'prainhas-pontal',
  'praia-grande-deck': 'praia-grande-arraial',
  'mirantes-pontal': 'pontal-atalaia',
  'porto-barra': 'porto-da-barra',
  'azeda-mirante': 'praia-azeda',
  // Rotas de corrida e bike
  'cf-5k': 'rota-corrida',
  'cf-8k': 'canal-itajuru',
  'cf-12k': 'rota-bike',
  'arraial-6k': 'praia-grande-arraial',
  'buzios-7k': 'orla-bardot',
};

export function gravuraDoLugar(id: string): Gravura | undefined {
  return gravura(POR_LUGAR[id]);
}

/** Categoria de restaurante (texto livre) → gravura do tipo de cozinha. */
export function gravuraDaCozinha(categoria: string): Gravura | undefined {
  const c = (categoria || '').toLowerCase();
  const slug =
    c.includes('colonial') ? 'cafe-colonial'
    : c.includes('ital') ? 'italiano'
    : c.includes('mediterr') ? 'mediterraneo'
    : c.includes('japon') || c.includes('sushi') ? 'japones'
    : c.includes('tailand') || c.includes('thai') ? 'tailandes'
    : c.includes('churras') ? 'churrasco'
    : c.includes('pub') ? 'pub-musica'
    : c.includes('bar') || c.includes('boteco') || c.includes('petisco') ? 'bar-petiscos'
    : c.includes('mar') || c.includes('peixe') ? 'frutos-do-mar'
    : c.includes('hamb') || c.includes('burger') ? 'hamburguer'
    : c.includes('saud') ? 'saudavel'
    : c.includes('confeit') || c.includes('doce') ? 'doces'
    : c.includes('crepe') ? 'crepes'
    : c.includes('caf') ? 'cafe'
    : c.includes('contempor') ? 'contemporaneo'
    : 'brasileiro';
  return gravura(slug);
}

/** Tipo de utilidade → gravura. */
export function gravuraDaUtilidade(tipo: string, nome = ''): Gravura | undefined {
  if (nome.toLowerCase().includes('hortifruti')) return gravura('hortifruti');
  const slug =
    tipo === 'pharmacy' ? 'farmacia'
    : tipo === 'supermarket' ? 'supermercado'
    : tipo === 'bakery' ? 'padaria'
    : tipo === 'petshop' ? 'petshop'
    : 'variedades';
  return gravura(slug);
}
