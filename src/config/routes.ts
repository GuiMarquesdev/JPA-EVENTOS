export type PageView =
  | 'inicio'
  | 'catalogo'
  | 'empresas'
  | 'historia'
  | 'avaliacoes'
  | 'toolcraft';

export interface RouteMeta {
  id: PageView;
  path: string;
  title: string;
  description: string;
  canonicalUrl: string;
}

export const SITE_ORIGIN = 'https://pja-eventos-salvador.vercel.app';
export const DEFAULT_SOCIAL_IMAGE = `${SITE_ORIGIN}/src/assets/images/hero_slide_1.jpg`;

export const ROUTES_META: Record<PageView, RouteMeta> = {
  inicio: {
    id: 'inicio',
    path: '/',
    title: 'JPA Eventos BA — Festas Infantis e Lanches em Salvador',
    description:
      'Aluguel de pula-pula, piscina de bolinhas, barracas de lanches ao vivo, recreação infantil, garçons e balões em Salvador, BA. Peça seu orçamento!',
    canonicalUrl: `${SITE_ORIGIN}/`,
  },
  catalogo: {
    id: 'catalogo',
    path: '/catalogo',
    title: 'Catálogo de Festas e Lanches ao Vivo | JPA Eventos BA',
    description:
      'Confira brinquedos, barracas de crepe, pipoca, algodão doce, churros, recreação infantil, garçons e arcos de balões em Salvador. Peça seu orçamento!',
    canonicalUrl: `${SITE_ORIGIN}/catalogo`,
  },
  toolcraft: {
    id: 'toolcraft',
    path: '/monte-sua-festa',
    title: 'Monte Sua Festa e Peça Orçamento | JPA Eventos BA',
    description:
      'Monte seu pacote de festa em Salvador combinando pula-pula, lanches ao vivo, animação e equipe. Envie o roteiro completo pelo WhatsApp agora mesmo!',
    canonicalUrl: `${SITE_ORIGIN}/monte-sua-festa`,
  },
  historia: {
    id: 'historia',
    path: '/nossa-historia',
    title: 'Nossa História de 13 Anos em Salvador | JPA Eventos BA',
    description:
      'Conheça a história da JPA Eventos BA em Salvador e a parceria de 7 anos com a Estripulia das Kas, levando alegria de quintais a grandes hotéis!',
    canonicalUrl: `${SITE_ORIGIN}/nossa-historia`,
  },
  avaliacoes: {
    id: 'avaliacoes',
    path: '/avaliacoes',
    title: 'Avaliações 5 Estrelas e Dúvidas | JPA Eventos BA',
    description:
      'Veja depoimentos reais de clientes em Salvador e tire dúvidas sobre frete, tomadas 127V, brinquedos para apartamento, pagamento e Nota Fiscal!',
    canonicalUrl: `${SITE_ORIGIN}/avaliacoes`,
  },
  empresas: {
    id: 'empresas',
    path: '/empresas-atendidas',
    title: 'Empresas Atendidas e Eventos B2B | JPA Eventos BA',
    description:
      'Eventos corporativos em Salvador com contrato e Nota Fiscal. Veja atendimentos para Chevrolet, SUS e Novotel Salvador com equipe uniformizada!',
    canonicalUrl: `${SITE_ORIGIN}/empresas-atendidas`,
  },
};

export function getRoutePath(view: PageView): string {
  return ROUTES_META[view].path;
}

export function getViewFromPathname(pathname: string): PageView {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  const match = (Object.values(ROUTES_META) as RouteMeta[]).find(
    (route) => route.path === normalized
  );
  return match ? match.id : 'inicio';
}
