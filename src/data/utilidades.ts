// Utilidades do dia a dia (farmácia, mercado, padaria, pet). Mesmo motivo de
// restaurantes.ts: dado fora da página.

export type TipoUtilidade = 'pharmacy' | 'supermarket' | 'bakery' | 'petshop' | 'store';

export interface Utilidade {
  id: string;
  name: string;
  description: string;
  address: string;
  neighborhood: string;
  hours: string;
  phone: string;
  website?: string;
  tips?: string;
  type: TipoUtilidade;
  grupo: string;
}

export const utilidades: Utilidade[] = [
  {
    id: "droga-raia",
    name: "Droga Raia",
    description: "Rede nacional com atendimento ágil e produtos de saúde, beleza e perfumaria. Ideal para compras de última hora.",
    address: "Av. Henrique Terra, 1700 - Shopping Park Lagos",
    neighborhood: "Palmeiras",
    hours: "Diariamente 8h-22h",
    phone: "(22) 2648-3400",
    website: "https://www.drogaraia.com.br",
    tips: "Delivery disponível. Aceita principais cartões e tem programa de fidelidade.",
    type: "pharmacy",
    grupo: "Farmácias",
  },
  {
    id: "drogaria-pacheco",
    name: "Drogaria Pacheco",
    description: "Farmácia completa com setor de manipulação, cosméticos e conveniência. Atendimento profissional.",
    address: "Av. Assunção, 850 - Centro",
    neighborhood: "Centro",
    hours: "Seg-Sáb 7h-22h, Dom 8h-20h",
    phone: "(22) 2645-7100",
    website: "https://www.drogariaspacheco.com.br",
    tips: "Programa de descontos para idosos. Estacionamento próprio.",
    type: "pharmacy",
    grupo: "Farmácias",
  },
  {
    id: "supermercado-carone",
    name: "Supermercado Carone",
    description: "Supermercado regional com boa variedade de produtos, açougue próprio e seção de hortifruti. Preços competitivos.",
    address: "Av. Júlia Kubitschek, 550 - Braga",
    neighborhood: "Braga",
    hours: "Seg-Sáb 7h-21h, Dom 7h-20h",
    phone: "(22) 2647-5200",
    website: "https://www.carone.com.br",
    tips: "Estacionamento amplo. Delivery disponível via app próprio.",
    type: "supermarket",
    grupo: "Supermercados & Hortifruti",
  },
  {
    id: "supermercado-extra",
    name: "Supermercado Extra",
    description: "Hipermercado com grande variedade de produtos alimentícios, eletrodomésticos e utilidades. Compras grandes.",
    address: "Av. Henrique Terra, 1580 - Novo Portinho",
    neighborhood: "Novo Portinho",
    hours: "Seg-Sáb 7h-22h, Dom 7h-21h",
    phone: "(22) 2649-7800",
    website: "https://www.paodeacucar.com",
    tips: "Praça de alimentação interna. Cartão fidelidade com descontos.",
    type: "supermarket",
    grupo: "Supermercados & Hortifruti",
  },
  {
    id: "supermercado-princesa",
    name: "Supermercado Princesa",
    description: "Mercado de bairro com atendimento familiar e produtos frescos. Ótimo para compras rápidas do dia a dia.",
    address: "Rua Jorge Lóssio, 245 - Vila Nova",
    neighborhood: "Vila Nova",
    hours: "Seg-Sáb 7h-20h, Dom 7h-13h",
    phone: "(22) 2643-2100",
    tips: "Aceita encomendas de pães e bolos. Entrega local.",
    type: "supermarket",
    grupo: "Supermercados & Hortifruti",
  },
  {
    id: "hortifruti-green",
    name: "Hortifruti Green Fruit",
    description: "Especializado em frutas, verduras e legumes orgânicos e convencionais. Produtos sempre frescos e de qualidade.",
    address: "Av. Assunção, 1120 - Centro",
    neighborhood: "Centro",
    hours: "Seg-Sáb 6h-20h, Dom 6h-14h",
    phone: "(22) 2645-9300",
    tips: "Delivery rápido na região. Sucos naturais feitos na hora.",
    type: "supermarket",
    grupo: "Supermercados & Hortifruti",
  },
  {
    id: "lojas-americanas",
    name: "Lojas Americanas",
    description: "Loja de departamentos com eletrônicos, utilidades, cosméticos, brinquedos e alimentos. Resolve emergências.",
    address: "Av. Henrique Terra, 1700 - Shopping Park Lagos",
    neighborhood: "Palmeiras",
    hours: "Seg-Sáb 10h-22h, Dom 14h-20h",
    phone: "(22) 2648-5700",
    website: "https://www.americanas.com.br",
    tips: "Aceita cartões de todas as bandeiras. App com descontos exclusivos.",
    type: "store",
    grupo: "Variedades & Conveniência",
  },
  {
    id: "padaria-remmar",
    name: "Padaria Remmar",
    description: "Padaria tradicional de Cabo Frio desde 1987. Pães artesanais, bolos decorados e café da manhã com mesas. Ambiente acolhedor.",
    address: "Rua Henrique Terra, 820 - Braga",
    neighborhood: "Braga",
    hours: "Diariamente 5h30-21h",
    phone: "(22) 2647-2200",
    tips: "Experimente o pão francês quentinho e os sonhos recheados. Estacionamento na rua.",
    type: "bakery",
    grupo: "Padarias & Confeitarias",
  },
  {
    id: "padaria-dupao",
    name: "Padaria Dupão",
    description: "Padaria moderna com grande variedade de pães frescos, doces, salgados e café expresso. Atendimento rápido.",
    address: "Av. Júlia Kubitschek, 720 - Braga",
    neighborhood: "Braga",
    hours: "Diariamente 5h-21h30",
    phone: "(22) 2645-8800",
    tips: "Promoções diárias no período da tarde. Wi-Fi gratuito.",
    type: "bakery",
    grupo: "Padarias & Confeitarias",
  },
  {
    id: "pes-e-patas",
    name: "Pés e Patas",
    description: "Rede especializada em pet shop com rações, acessórios, brinquedos e produtos veterinários. Atendimento especializado.",
    address: "Av. Assunção, 950 - Centro",
    neighborhood: "Centro",
    hours: "Seg-Sáb 8h-18h",
    phone: "(22) 2645-3100",
    website: "https://www.redepesepatas.com.br",
    tips: "Programa de fidelidade. Entrega grátis acima de R$ 100.",
    type: "petshop",
    grupo: "Pet Shops",
  },
  {
    id: "racoes-e-cia",
    name: "Rações & Cia",
    description: "Pet shop completo com grande variedade de rações Premium, medicamentos e acessórios. Preços competitivos.",
    address: "Rua Henrique Terra, 1450 - Portinho",
    neighborhood: "Portinho",
    hours: "Seg-Sex 8h-19h, Sáb 8h-17h",
    phone: "(22) 2649-4200",
    tips: "Aceita todas as formas de pagamento. Estacionamento fácil.",
    type: "petshop",
    grupo: "Pet Shops",
  },
];
