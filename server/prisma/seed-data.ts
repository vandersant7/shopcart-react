export interface SeedCategory {
  name: string;
  slug: string;
}

export interface SeedProduct {
  slug: string;
  name: string;
  description: string;
  priceCents: number;
  stock: number;
  ratingRate: number;
  ratingCount: number;
  categorySlug: string;
}

export const seedCategories: SeedCategory[] = [
  { name: "Eletrônicos", slug: "eletronicos" },
  { name: "Casa e cozinha", slug: "casa-e-cozinha" },
  { name: "Esporte e lazer", slug: "esporte-e-lazer" },
  { name: "Beleza e cuidados", slug: "beleza-e-cuidados" },
];

export const seedProducts: SeedProduct[] = [
  {
    slug: "fone-bluetooth-aurora",
    name: "Fone Bluetooth Aurora",
    description:
      "Fone sem fio com cancelamento de ruído, estojo de recarga e até 30 horas de bateria.",
    priceCents: 24990,
    stock: 24,
    ratingRate: 4.7,
    ratingCount: 182,
    categorySlug: "eletronicos",
  },
  {
    slug: "teclado-mecanico-vetor",
    name: "Teclado Mecânico Vetor",
    description:
      "Teclado mecânico compacto com switches silenciosos e iluminação ajustável para trabalho e estudo.",
    priceCents: 32990,
    stock: 15,
    ratingRate: 4.8,
    ratingCount: 96,
    categorySlug: "eletronicos",
  },
  {
    slug: "mouse-sem-fio-orbita",
    name: "Mouse Sem Fio Órbita",
    description:
      "Mouse ergonômico sem fio com conexão estável e bateria recarregável via USB-C.",
    priceCents: 12990,
    stock: 40,
    ratingRate: 4.5,
    ratingCount: 231,
    categorySlug: "eletronicos",
  },
  {
    slug: "caixa-de-som-mare",
    name: "Caixa de Som Maré",
    description:
      "Caixa de som portátil resistente a respingos, com som encorpado para ambientes internos e externos.",
    priceCents: 39990,
    stock: 12,
    ratingRate: 4.6,
    ratingCount: 74,
    categorySlug: "eletronicos",
  },
  {
    slug: "cafeteira-compacta-serra",
    name: "Cafeteira Compacta Serra",
    description:
      "Cafeteira elétrica compacta com jarra de vidro, filtro permanente e desligamento automático.",
    priceCents: 21990,
    stock: 18,
    ratingRate: 4.4,
    ratingCount: 143,
    categorySlug: "casa-e-cozinha",
  },
  {
    slug: "jogo-de-panelas-terra",
    name: "Jogo de Panelas Terra",
    description:
      "Conjunto antiaderente com tampas de vidro e cabos que não aquecem, para o uso diário.",
    priceCents: 45990,
    stock: 9,
    ratingRate: 4.8,
    ratingCount: 67,
    categorySlug: "casa-e-cozinha",
  },
  {
    slug: "luminaria-de-mesa-lume",
    name: "Luminária de Mesa Lume",
    description:
      "Luminária articulável com três temperaturas de cor e ajuste de intensidade para leitura.",
    priceCents: 11990,
    stock: 30,
    ratingRate: 4.6,
    ratingCount: 118,
    categorySlug: "casa-e-cozinha",
  },
  {
    slug: "organizador-modular-ninho",
    name: "Organizador Modular Ninho",
    description:
      "Caixas organizadoras empilháveis para armários, escritório e área de serviço.",
    priceCents: 8990,
    stock: 45,
    ratingRate: 4.3,
    ratingCount: 88,
    categorySlug: "casa-e-cozinha",
  },
  {
    slug: "mochila-urbana-trilha",
    name: "Mochila Urbana Trilha",
    description:
      "Mochila resistente à água com compartimento acolchoado para notebook e bolso antifurto.",
    priceCents: 27990,
    stock: 20,
    ratingRate: 4.7,
    ratingCount: 204,
    categorySlug: "esporte-e-lazer",
  },
  {
    slug: "garrafa-termica-cume",
    name: "Garrafa Térmica Cume",
    description:
      "Garrafa de aço inox de 750 ml que mantém a bebida gelada por até 24 horas.",
    priceCents: 7990,
    stock: 60,
    ratingRate: 4.8,
    ratingCount: 312,
    categorySlug: "esporte-e-lazer",
  },
  {
    slug: "tapete-de-yoga-rio",
    name: "Tapete de Yoga Rio",
    description:
      "Tapete antiderrapante de 6 mm com alça de transporte, confortável para prática diária.",
    priceCents: 10990,
    stock: 26,
    ratingRate: 4.5,
    ratingCount: 91,
    categorySlug: "esporte-e-lazer",
  },
  {
    slug: "bola-de-futebol-campo",
    name: "Bola de Futebol Campo",
    description:
      "Bola costurada à máquina para treinos e jogos recreativos em campo de grama.",
    priceCents: 9990,
    stock: 34,
    ratingRate: 4.4,
    ratingCount: 57,
    categorySlug: "esporte-e-lazer",
  },
  {
    slug: "kit-skincare-brisa",
    name: "Kit Skincare Brisa",
    description:
      "Kit de limpeza, hidratação e proteção solar para a rotina diária de cuidados com a pele.",
    priceCents: 16990,
    stock: 22,
    ratingRate: 4.6,
    ratingCount: 129,
    categorySlug: "beleza-e-cuidados",
  },
  {
    slug: "secador-de-cabelo-vento",
    name: "Secador de Cabelo Vento",
    description:
      "Secador leve com três temperaturas, jato frio e bico direcionador removível.",
    priceCents: 18990,
    stock: 16,
    ratingRate: 4.5,
    ratingCount: 83,
    categorySlug: "beleza-e-cuidados",
  },
  {
    slug: "barbeador-eletrico-prisma",
    name: "Barbeador Elétrico Prisma",
    description:
      "Barbeador recarregável resistente à água, com aparador de precisão para acabamento.",
    priceCents: 23990,
    stock: 14,
    ratingRate: 4.6,
    ratingCount: 71,
    categorySlug: "beleza-e-cuidados",
  },
  {
    slug: "perfume-citrico-litoral",
    name: "Perfume Cítrico Litoral",
    description:
      "Fragrância cítrica e fresca de 100 ml, pensada para o dia a dia em clima quente.",
    priceCents: 14990,
    stock: 28,
    ratingRate: 4.7,
    ratingCount: 156,
    categorySlug: "beleza-e-cuidados",
  },
];
