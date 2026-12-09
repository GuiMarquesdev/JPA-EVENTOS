import type { MouseEvent } from 'react';
import { ArrowRight, CheckCircle2, FileCheck2, SlidersHorizontal } from 'lucide-react';
import {
  BRAND_IMAGES,
  CORPORATE_GUARANTEES,
  CORPORATE_PARTNERS,
  SOCIAL_LINKS,
  buildWhatsAppUrl,
  type CorporatePartnerCase,
} from '../data/jpaData';
import { SafeImage } from './SafeImage';
import { WhatsAppIcon } from './WhatsAppIcon';
import { SpotlightCard } from './reactbits/SpotlightCard';
import { Magnet } from './reactbits/Magnet';
import { getRoutePath, type PageView } from '../config/routes';

interface CorporatePartnersSectionProps {
  onNavigate: (view: PageView) => void;
  isStandalonePage?: boolean;
}

function PartnerEmblem({ id }: { id: CorporatePartnerCase['id'] }) {
  if (id === 'chevrolet') {
    return (
      <div
        aria-hidden="true"
        className="w-12 h-12 rounded-[14px] bg-[#241f2e] border border-[#f3d9e6] flex items-center justify-center shrink-0"
      >
        <svg width="30" height="16" viewBox="0 0 36 18" fill="none">
          <path
            d="M2 6.5H12.5L14 2.5H22L23.5 6.5H34L31.5 11.5H23.5L22 15.5H14L12.5 11.5H4.5L2 6.5Z"
            stroke="#fbbf24"
            strokeWidth="1.8"
            strokeLinejoin="round"
            fill="#fbbf24"
            fillOpacity="0.16"
          />
        </svg>
      </div>
    );
  }

  if (id === 'sus') {
    return (
      <div
        aria-hidden="true"
        className="w-12 h-12 rounded-[14px] bg-[#e9f7fc] border border-[#6ec6e3]/50 flex items-center justify-center shrink-0"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path
            d="M9.5 3.5H14.5V9.5H20.5V14.5H14.5V20.5H9.5V14.5H3.5V9.5H9.5V3.5Z"
            fill="#0284c7"
            fillOpacity="0.18"
            stroke="#0284c7"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="w-12 h-12 rounded-[14px] bg-[#ffe6f0] border border-[#f58fc0]/50 flex items-center justify-center shrink-0"
    >
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <path
          d="M4 20V6.5L12 3.5L20 6.5V20M8 20V14.5H16V20M8.5 9.5H10.5M13.5 9.5H15.5M8.5 12H10.5M13.5 12H15.5"
          stroke="#241f2e"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

export function CorporatePartnersSection({
  onNavigate,
  isStandalonePage = false,
}: CorporatePartnersSectionProps) {
  const handleOpenCorporatePage = (e: MouseEvent<HTMLAnchorElement>) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
      e.preventDefault();
      onNavigate('empresas');
      window.scrollTo(0, 0);
    }
  };

  if (!isStandalonePage) {
    return (
      <section
        id="empresas"
        className="py-14 sm:py-18 bg-[#fffbfa] border-b border-[#f3d9e6]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#f3d9e6]">
            <div className="max-w-2xl">
              <p className="text-xs sm:text-sm font-medium text-[#8b8691] tracking-wide">
                Portfólio Corporativo &amp; Institucional <span aria-hidden="true">·</span> Contrato e Nota Fiscal
              </p>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#241f2e] text-balance">
                Grandes empresas e instituições que já confiaram na JPA Eventos BA
              </h2>
            </div>

            <a
              href={getRoutePath('empresas')}
              onClick={handleOpenCorporatePage}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#241f2e] bg-white border border-[#f3d9e6] hover:border-[#241f2e] rounded-[16px] transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start lg:self-auto"
            >
              Ver página de empresas atendidas
              <ArrowRight className="w-4 h-4 text-[#f26b9e]" aria-hidden="true" />
            </a>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            {CORPORATE_PARTNERS.map((partner) => (
              <SpotlightCard
                key={partner.id}
                as="article"
                spotlightColor="rgba(110, 198, 227, 0.14)"
                className="bg-white border border-[#f3d9e6] rounded-[24px] p-6 flex flex-col justify-between gap-5"
              >
                <div>
                  <div className="flex items-center gap-3.5">
                    <PartnerEmblem id={partner.id} />
                    <div>
                      <h3 className="font-display text-xl font-bold text-[#241f2e]">
                        {partner.name}
                      </h3>
                      <p className="text-xs text-[#8b8691]">
                        {partner.sector} <span aria-hidden="true">·</span> {partner.format}
                      </p>
                    </div>
                  </div>

                  <p className="mt-4 text-sm text-[#5c5868] leading-relaxed">
                    {partner.headline}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#f3d9e6] flex items-center justify-between gap-3">
                  <span className="text-xs font-medium text-[#241f2e]">
                    {partner.highlightMetric}
                  </span>
                  <a
                    href={getRoutePath('empresas')}
                    onClick={handleOpenCorporatePage}
                    className="text-xs font-semibold text-[#f26b9e] hover:text-[#241f2e] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Ver detalhes
                  </a>
                </div>
              </SpotlightCard>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="empresas-parceiras" className="py-12 sm:py-16 bg-[#fffbfa]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Page Header / Proposition */}
        <div className="pb-10 border-b border-[#f3d9e6] grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8">
            <p className="text-xs sm:text-sm font-medium text-[#8b8691] tracking-wide">
              Portfólio Corporativo &amp; Institucional <span aria-hidden="true">·</span> Salvador e Região Metropolitana
            </p>
            <h1
              className="mt-3 font-display font-bold tracking-tight text-[#241f2e] leading-[1.08] text-balance"
              style={{ fontSize: 'clamp(2.1rem, 3.8vw, 3.4rem)' }}
            >
              Grandes marcas e instituições que já realizaram eventos com a JPA Eventos BA.
            </h1>
            <p className="mt-4 text-base sm:text-lg text-[#5c5868] max-w-2xl leading-relaxed">
              Dos quintais de Salvador aos grandes pátios automotivos, campanhas de saúde pública e
              salões de hotelaria: levamos pontualidade, equipe uniformizada, contrato formal e
              emissão de Nota Fiscal para empresas e instituições exigentes.
            </p>
          </div>

          <div className="lg:col-span-4 flex lg:justify-end">
            <Magnet strength={0.14}>
              <a
                href={buildWhatsAppUrl(
                  'Olá, equipe JPA Eventos BA! Gostaria de solicitar uma proposta corporativa / institucional com contrato e Nota Fiscal.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-sm sm:text-base font-semibold text-white bg-[#25d366] hover:bg-[#1aa34f] rounded-[22px] transition-colors whitespace-nowrap"
              >
                <WhatsAppIcon className="w-4 h-4" />
                Solicitar Proposta Corporativa
              </a>
            </Magnet>
          </div>
        </div>

        {/* Named Partner Quick Index */}
        <div className="py-6 border-b border-[#f3d9e6] flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs sm:text-sm font-medium text-[#5c5868]">
            Referências em destaque neste portfólio:
          </p>
          <div className="flex flex-wrap items-center gap-6">
            {CORPORATE_PARTNERS.map((partner) => (
              <a
                key={partner.id}
                href={`#parceiro-${partner.id}`}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#241f2e] hover:text-[#f26b9e] transition-colors"
              >
                <span className="font-mono text-xs text-[#f26b9e] tabular-nums">
                  {partner.index}.
                </span>
                <span>{partner.fullName ? `${partner.name} (${partner.fullName})` : partner.name}</span>
              </a>
            ))}
          </div>
        </div>

        {/* 3 Detailed Partner Case Studies */}
        <div className="mt-10 space-y-6">
          {CORPORATE_PARTNERS.map((partner) => {
            const quoteMessage = `Olá, equipe JPA Eventos BA! Vi a página de empresas atendidas (${partner.name}) e gostaria de um orçamento com estrutura parecida para meu evento.`;

            return (
              <article
                key={partner.id}
                id={`parceiro-${partner.id}`}
                className="bg-white border border-[#f3d9e6] rounded-[28px] p-6 sm:p-8 lg:p-10"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
                  <div className="lg:col-span-7">
                    <div className="flex items-center gap-4">
                      <PartnerEmblem id={partner.id} />
                      <div>
                        <p className="text-xs font-medium text-[#8b8691]">
                          <span className="font-mono text-[#f26b9e] tabular-nums">
                            {partner.index}
                          </span>{' '}
                          <span aria-hidden="true">·</span> {partner.sector}{' '}
                          <span aria-hidden="true">·</span> {partner.format}
                        </p>
                        <h2 className="mt-0.5 font-display text-2xl sm:text-3xl font-bold text-[#241f2e]">
                          {partner.fullName
                            ? `${partner.name} — ${partner.fullName}`
                            : partner.name}
                        </h2>
                      </div>
                    </div>

                    <h3 className="mt-5 font-display text-lg sm:text-xl font-semibold text-[#241f2e] leading-snug text-balance">
                      {partner.headline}
                    </h3>

                    <p className="mt-3 text-sm sm:text-base text-[#5c5868] leading-relaxed">
                      {partner.summary}
                    </p>
                  </div>

                  <div className="lg:col-span-5 flex flex-col justify-between gap-6 pt-6 lg:pt-0 border-t lg:border-t-0 border-[#f3d9e6]">
                    <div>
                      <p className="text-xs font-semibold text-[#8b8691] mb-3">
                        Escopo de entrega para este perfil de evento
                      </p>
                      <ul className="space-y-2.5">
                        {partner.servicesProvided.map((service) => (
                          <li
                            key={service}
                            className="flex items-start gap-2.5 text-sm text-[#241f2e]"
                          >
                            <CheckCircle2
                              className="w-4 h-4 text-[#25d366] shrink-0 mt-0.5"
                              aria-hidden="true"
                            />
                            <span>{service}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-5 border-t border-[#f3d9e6] flex flex-wrap items-center justify-between gap-4">
                      <span className="text-xs sm:text-sm font-semibold text-[#241f2e]">
                        {partner.highlightMetric}
                      </span>

                      <a
                        href={buildWhatsAppUrl(quoteMessage)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#241f2e] bg-[#fffbfa] border border-[#f3d9e6] hover:border-[#25d366] hover:text-[#1aa34f] rounded-[14px] transition-colors whitespace-nowrap"
                      >
                        <WhatsAppIcon className="w-4 h-4 text-[#25d366]" />
                        Solicitar estrutura similar
                      </a>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* B2B Operational Guarantees + Real Uniformed Team Proof */}
        <div className="mt-14 pt-12 border-t border-[#f3d9e6]">
          <div className="max-w-2xl">
            <p className="text-xs sm:text-sm font-medium text-[#8b8691]">
              Padrão Operacional Corporativo <span aria-hidden="true">·</span> Documentação e Logística
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#241f2e] text-balance">
              Por que empresas, clínicas e hotéis escolhem a JPA Eventos BA
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {CORPORATE_GUARANTEES.map((item) => (
              <div
                key={item.index}
                className="bg-white border border-[#f3d9e6] rounded-[22px] p-5"
              >
                <p className="font-mono text-xs font-semibold text-[#f26b9e] tabular-nums">
                  {item.index}.
                </p>
                <h3 className="mt-2 font-display text-lg font-bold text-[#241f2e]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm text-[#5c5868] leading-relaxed">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>

          {/* 2-Photo Uniformed Team Evidence */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="relative h-72 sm:h-80 rounded-[24px] overflow-hidden border border-[#f3d9e6]">
              <SafeImage
                src={BRAND_IMAGES.equipeGarconsGravata}
                alt="Garçons em camisa social branca e gravata com recepcionista em evento decorado"
                className="w-full h-full object-cover object-[50%_26%]"
                fallbackTitle="Equipe social · JPA Eventos BA"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#241f2e]/80 via-transparent to-transparent"
              />
              <div className="absolute bottom-0 inset-x-0 p-5">
                <p className="text-xs font-medium text-[#f58fc0]">Traje Social &amp; Recepção</p>
                <p className="mt-0.5 font-display text-base font-bold text-white">
                  Garçons e recepcionistas preparados para eventos corporativos e hotéis
                </p>
              </div>
            </div>

            <div className="relative h-72 sm:h-80 rounded-[24px] overflow-hidden border border-[#f3d9e6]">
              <SafeImage
                src={BRAND_IMAGES.equipe1}
                alt="Equipe da JPA Eventos BA uniformizada com aventais rosa e camisa social em salão decorado"
                className="w-full h-full object-cover object-[50%_28%]"
                fallbackTitle="Equipe padronizada · JPA Eventos BA"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#241f2e]/80 via-transparent to-transparent"
              />
              <div className="absolute bottom-0 inset-x-0 p-5">
                <p className="text-xs font-medium text-[#6ec6e3]">Identificação Visual</p>
                <p className="mt-0.5 font-display text-base font-bold text-white">
                  Equipe própria, pontual e treinada para atender grandes volumes com cordialidade
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Final Corporate Conversion Callout */}
        <div className="mt-14 p-6 sm:p-10 bg-[#241f2e] text-white rounded-[32px] border border-[#241f2e] flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="flex items-start gap-4 max-w-2xl">
            <FileCheck2 className="w-7 h-7 text-[#f58fc0] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white text-balance">
                Sua empresa, hotel ou instituição está planejando o próximo evento em Salvador?
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#f3d9e6] leading-relaxed">
                Fale direto no WhatsApp com nosso atendimento corporativo para receber proposta com
                contrato, Nota Fiscal e cronograma de montagem, ou simule os itens no montador.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={SOCIAL_LINKS.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-semibold text-white bg-[#25d366] hover:bg-[#1aa34f] rounded-[22px] transition-colors whitespace-nowrap"
            >
              <WhatsAppIcon className="w-4 h-4" />
              Pedir Orçamento Corporativo
            </a>
            <a
              href={getRoutePath('toolcraft')}
              onClick={(e: MouseEvent<HTMLAnchorElement>) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                  e.preventDefault();
                  onNavigate('toolcraft');
                }
              }}
              className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-semibold text-[#241f2e] bg-[#fffbfa] hover:bg-white rounded-[22px] transition-colors whitespace-nowrap cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4 text-[#6ec6e3]" aria-hidden="true" />
              Montar Evento
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
