// Descrição e dica de cada praia e ponto turístico (por id de places.ts).

export const textoDoLugar: Record<string, { description: string; tips?: string }> = {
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
