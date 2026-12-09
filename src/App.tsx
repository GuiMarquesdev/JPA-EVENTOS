import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { ServiceMarquee } from './components/ServiceMarquee';
import { WhatsAppIcon } from './components/WhatsAppIcon';
import { HeroSection } from './components/HeroSection';
import { GalleryStrip } from './components/GalleryStrip';
import { CatalogSection } from './components/CatalogSection';
import { StorySection } from './components/StorySection';
import { CorporatePartnersSection } from './components/CorporatePartnersSection';
import { ReviewsAndFaqSection } from './components/ReviewsAndFaqSection';
import { ToolcraftBuilder } from './components/ToolcraftBuilder';
import { SocialAndFooter } from './components/SocialAndFooter';
import { ClickSpark } from './components/reactbits/ClickSpark';
import { SmoothScroll } from './components/SmoothScroll';
import { SOCIAL_LINKS } from './data/jpaData';
import {
  ROUTES_META,
  getRoutePath,
  getViewFromPathname,
  type PageView,
} from './config/routes';

function syncDocumentSeoMeta(view: PageView) {
  const meta = ROUTES_META[view];
  document.title = meta.title;

  const setMeta = (selector: string, attr: 'content' | 'href', value: string) => {
    const el = document.querySelector(selector);
    if (el) {
      el.setAttribute(attr, value);
    }
  };

  setMeta('meta[name="description"]', 'content', meta.description);
  setMeta('meta[property="og:title"]', 'content', meta.title);
  setMeta('meta[property="og:description"]', 'content', meta.description);
  setMeta('meta[property="og:url"]', 'content', meta.canonicalUrl);
  setMeta('meta[name="twitter:title"]', 'content', meta.title);
  setMeta('meta[name="twitter:description"]', 'content', meta.description);
  setMeta('link[rel="canonical"]', 'href', meta.canonicalUrl);
}

export default function App() {
  const [activeView, setActiveView] = useState<PageView>(() =>
    typeof window !== 'undefined' ? getViewFromPathname(window.location.pathname) : 'inicio'
  );
  const [selectedQuantities, setSelectedQuantities] = useState<Record<string, number>>({});

  useEffect(() => {
    syncDocumentSeoMeta(activeView);
  }, [activeView]);

  useEffect(() => {
    const handlePopState = () => {
      setActiveView(getViewFromPathname(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleSelectView = useCallback((view: PageView) => {
    const targetPath = getRoutePath(view);
    if (typeof window !== 'undefined' && window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
    setActiveView(view);
    if (typeof window !== 'undefined') {
      window.scrollTo(0, 0);
    }
  }, []);

  const selectedIds = useMemo(
    () => Object.keys(selectedQuantities).filter((id) => (selectedQuantities[id] ?? 0) > 0),
    [selectedQuantities]
  );

  const handleToggleItem = (id: string) => {
    setSelectedQuantities((prev) => {
      const next = { ...prev };
      if ((next[id] ?? 0) > 0) {
        delete next[id];
      } else {
        next[id] = 1;
      }
      return next;
    });
  };

  const handleSetQuantity = (id: string, qty: number) => {
    setSelectedQuantities((prev) => {
      const next = { ...prev };
      if (qty <= 0) {
        delete next[id];
      } else {
        next[id] = qty;
      }
      return next;
    });
  };

  const handleApplyPreset = (itemIds: string[]) => {
    const next: Record<string, number> = {};
    for (const id of itemIds) {
      next[id] = 1;
    }
    setSelectedQuantities(next);
  };

  const handleResetAll = () => {
    setSelectedQuantities({});
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#fffbfa] text-[#241f2e]">
      <SmoothScroll viewKey={activeView} />
      <ClickSpark />
      <Navbar
        activeView={activeView}
        onSelectView={handleSelectView}
        selectedCount={selectedIds.length}
      />
      <ServiceMarquee />

      <main className="flex-1">
        {activeView !== 'inicio' && (
          <div className="bg-white border-b border-[#f3d9e6]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
              <a
                href={getRoutePath('inicio')}
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                    e.preventDefault();
                    handleSelectView('inicio');
                  }
                }}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#5c5868] hover:text-[#241f2e] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                Voltar para a página inicial
              </a>

              <a
                href={SOCIAL_LINKS.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#25d366] hover:text-[#1aa34f] transition-colors"
              >
                <WhatsAppIcon className="w-4 h-4" />
                Solicitar orçamento direto no WhatsApp
              </a>
            </div>
          </div>
        )}

        {activeView === 'inicio' && (
          <>
            <HeroSection onNavigate={handleSelectView} />
            <GalleryStrip />
            <CatalogSection
              selectedIds={selectedIds}
              onToggleItem={handleToggleItem}
              onNavigate={handleSelectView}
            />
            <StorySection onNavigate={handleSelectView} />
            <CorporatePartnersSection onNavigate={handleSelectView} />
            <ReviewsAndFaqSection />
            <ToolcraftBuilder
              selectedQuantities={selectedIds.length > 0 ? selectedQuantities : selectedQuantities}
              onSetQuantity={handleSetQuantity}
              onApplyPreset={handleApplyPreset}
              onResetAll={handleResetAll}
            />
          </>
        )}

        {activeView === 'catalogo' && (
          <CatalogSection
            selectedIds={selectedIds}
            onToggleItem={handleToggleItem}
            onNavigate={handleSelectView}
            isStandalonePage
          />
        )}

        {activeView === 'empresas' && (
          <CorporatePartnersSection onNavigate={handleSelectView} isStandalonePage />
        )}

        {activeView === 'historia' && (
          <StorySection onNavigate={handleSelectView} isStandalonePage />
        )}

        {activeView === 'avaliacoes' && <ReviewsAndFaqSection isStandalonePage />}

        {activeView === 'toolcraft' && (
          <ToolcraftBuilder
            selectedQuantities={selectedQuantities}
            onSetQuantity={handleSetQuantity}
            onApplyPreset={handleApplyPreset}
            onResetAll={handleResetAll}
            isStandalonePage
          />
        )}
      </main>

      <SocialAndFooter onNavigate={handleSelectView} />
    </div>
  );
}

