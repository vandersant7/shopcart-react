export interface FooterLink {
  label: string;
  href: string;
}

export const institutionalLinks: FooterLink[] = [
  { label: "Sobre a ShopCart", href: "/sobre" },
  { label: "Privacidade", href: "/privacidade" },
];

export const supportLinks: FooterLink[] = [
  { label: "Ajuda e perguntas frequentes", href: "/ajuda" },
  { label: "Trocas e devoluções", href: "/ajuda#trocas" },
];
