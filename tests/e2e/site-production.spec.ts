import { expect, test, type Page } from '@playwright/test';

const OFFICIAL_WHATSAPP_PREFIX = 'https://wa.me/557196625956';

async function navigateViaMenu(page: Page, labelRegex: RegExp, isMobile: boolean) {
  if (isMobile) {
    const openBtn = page.getByRole('button', { name: 'Abrir menu' });
    if (await openBtn.isVisible()) {
      await openBtn.click();
    }
    const mobileDrawer = page.locator('header > div').nth(1);
    await mobileDrawer.getByRole('link', { name: labelRegex }).click();
    return;
  }

  await page
    .getByRole('navigation', { name: 'Navegação principal' })
    .getByRole('link', { name: labelRegex })
    .click();
}

async function assertHeadingHierarchy(page: Page) {
  const h1Count = await page.locator('h1').count();
  expect(h1Count, `Esperado exatamente 1 <h1> por página, encontrado ${h1Count}`).toBe(1);

  const levels = await page
    .locator('main h1, main h2, main h3, main h4, main h5, main h6')
    .evaluateAll((els) => els.map((el) => Number(el.tagName.slice(1))));
  expect(levels[0]).toBe(1);
  for (let i = 1; i < levels.length; i++) {
    expect(
      levels[i] - levels[i - 1],
      `Hierarquia pulou nível: h${levels[i - 1]} -> h${levels[i]}`
    ).toBeLessThanOrEqual(1);
  }
}

test.describe('JPA Eventos BA — Validação Completa de Produção', () => {
  test('saúde inicial, imagens reais, links de WhatsApp e ausência de overflow', async ({
    page,
    isMobile,
  }) => {
    const runtimeErrors: string[] = [];
    const failedAssets: string[] = [];

    page.on('pageerror', (err) => runtimeErrors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        runtimeErrors.push(msg.text());
      }
    });
    page.on('response', (res) => {
      if (res.status() >= 400 && res.url().startsWith('http://127.0.0.1')) {
        failedAssets.push(`${res.status()} ${res.url()}`);
      }
    });

    await page.goto('/');
    await expect(page.locator('h1')).toContainText('Festas feitas com raiz, alegria e cuidado');

    // Garante que nenhum item vem pré-selecionado para novos usuários em produção
    const menuLabel = isMobile
      ? page.getByRole('button', { name: 'Abrir menu' })
      : page
          .getByRole('navigation', { name: 'Navegação principal' })
          .getByRole('link', { name: 'Monte Sua Festa' });
    await expect(menuLabel).toBeVisible();
    if (!isMobile) {
      await expect(menuLabel).toHaveText('Monte Sua Festa');
    }

    // Verifica ordem exata do menu no desktop, hrefs internos e ausência de quebra de linha
    if (!isMobile) {
      const navLinks = page
        .getByRole('navigation', { name: 'Navegação principal' })
        .locator('a');
      await expect(navLinks).toHaveText([
        'Início',
        'Catálogo',
        'Monte Sua Festa',
        'Nossa História',
        'Avaliação',
        'Empresas Atendidas',
      ]);

      const boxes = await navLinks.evaluateAll((els) =>
        els.map((el) => {
          const rect = el.getBoundingClientRect();
          return {
            text: el.textContent?.trim(),
            href: el.getAttribute('href'),
            height: rect.height,
            right: rect.right,
          };
        })
      );
      for (const box of boxes) {
        expect(box.href?.startsWith('/'), `Link interno sem slug válido: ${box.href}`).toBe(true);
        expect(box.height, `Link "${box.text}" quebrou linha`).toBeLessThan(38);
        expect(box.right, `Link "${box.text}" saiu da tela`).toBeLessThanOrEqual(1440);
      }
    }

    await assertHeadingHierarchy(page);

    // Verifica se as animações dos personagens do Hero aparecem também no mobile
    const heroStage = page.locator('main > section').first();
    const animatedKidSvgs = heroStage.locator('svg[width="136"], svg[width="138"]');
    await expect(animatedKidSvgs.first()).toBeVisible();

    // Confere ausência de overflow horizontal no viewport atual
    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1
    );
    expect(hasOverflow, 'Overflow horizontal detectado').toBe(false);

    // Garante prioridade LCP na imagem principal do Hero
    const heroImg = heroStage.locator('img').last();
    await expect(heroImg).toHaveAttribute('loading', 'eager');
    await expect(heroImg).toHaveAttribute('fetchpriority', 'high');

    // Rola toda a página para acionar loading="lazy" e confere todas as imagens sem erro e com alt descritivo
    await page.evaluate(async () => {
      const total = document.body.scrollHeight;
      for (let y = 0; y <= total; y += 600) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 90));
      }
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(350);

    const imageStatuses = await page.locator('img:visible').evaluateAll((imgs) =>
      imgs.map((img) => {
        const el = img as HTMLImageElement;
        return {
          src: el.getAttribute('src') || '',
          alt: (el.getAttribute('alt') || '').trim(),
          complete: el.complete,
          naturalWidth: el.naturalWidth,
        };
      })
    );
    expect(imageStatuses.length).toBeGreaterThan(5);
    for (const img of imageStatuses) {
      expect(img.alt.length, `Imagem sem alt: ${img.src}`).toBeGreaterThan(5);
      if (img.complete) {
        expect(img.naturalWidth, `Imagem quebrada: ${img.src}`).toBeGreaterThan(0);
      } else {
        const res = await page.request.get(img.src);
        expect(res.status(), `Asset de imagem inacessível: ${img.src}`).toBe(200);
      }
    }

    // Confere que todos os links do WhatsApp apontam para o número oficial
    const whatsappHrefs = await page
      .locator('a[href*="wa.me"]')
      .evaluateAll((links) => links.map((a) => a.getAttribute('href') || ''));
    expect(whatsappHrefs.length).toBeGreaterThan(3);
    for (const href of whatsappHrefs) {
      expect(href.startsWith(OFFICIAL_WHATSAPP_PREFIX), `Número inesperado: ${href}`).toBe(true);
    }

    const llmsResponse = await page.request.get('/llms.txt');
    expect(llmsResponse.status()).toBe(200);
    const llmsContent = await llmsResponse.text();
    expect(llmsContent).toContain('# JPA Eventos BA');
    expect(llmsContent).toContain('https://wa.me/557196625956');

    const robotsResponse = await page.request.get('/robots.txt');
    expect(robotsResponse.status()).toBe(200);
    const robotsContent = await robotsResponse.text();
    expect(robotsContent).toContain('User-agent: *');
    expect(robotsContent).toContain('Allow: /');
    expect(robotsContent).toContain('Sitemap: https://pja-eventos-salvador.vercel.app/sitemap.xml');

    const sitemapResponse = await page.request.get('/sitemap.xml');
    expect(sitemapResponse.status()).toBe(200);
    const sitemapContent = await sitemapResponse.text();
    expect(sitemapContent).toContain('<loc>https://pja-eventos-salvador.vercel.app/</loc>');
    expect(sitemapContent).toContain('<loc>https://pja-eventos-salvador.vercel.app/catalogo</loc>');
    expect(sitemapContent).toContain('<loc>https://pja-eventos-salvador.vercel.app/monte-sua-festa</loc>');
    expect(sitemapContent).toContain('<loc>https://pja-eventos-salvador.vercel.app/empresas-atendidas</loc>');

    // Verifica metadados SEO e Schema.org JSON-LD válidos
    const pageTitle = await page.title();
    expect(pageTitle.length).toBeGreaterThanOrEqual(30);
    expect(pageTitle.length).toBeLessThanOrEqual(60);
    const metaDesc = await page.locator('meta[name="description"]').getAttribute('content');
    expect(metaDesc?.length ?? 0).toBeGreaterThanOrEqual(120);
    expect(metaDesc?.length ?? 0).toBeLessThanOrEqual(160);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      'https://pja-eventos-salvador.vercel.app/'
    );
    const jsonLdRaw = await page.locator('script[type="application/ld+json"]').textContent();
    const jsonLd = JSON.parse(jsonLdRaw || '{}');
    expect(Array.isArray(jsonLd['@graph'])).toBe(true);

    expect(failedAssets).toEqual([]);
    expect(runtimeErrors).toEqual([]);
  });

  test('navegação por todas as páginas e página Empresas Atendidas (Chevrolet, SUS, Novotel Salvador)', async ({
    page,
    isMobile,
  }) => {
    await page.goto('/');

    // 1. Empresas Atendidas
    await navigateViaMenu(page, /Empresas Atendidas/i, isMobile);
    await expect(page).toHaveURL(/\/empresas-atendidas$/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      'https://pja-eventos-salvador.vercel.app/empresas-atendidas'
    );
    await assertHeadingHierarchy(page);
    const empresasSection = page.locator('#empresas-parceiras');
    await expect(empresasSection).toBeVisible();
    await expect(empresasSection.getByRole('heading', { name: 'Chevrolet' })).toBeVisible();
    await expect(
      empresasSection.getByRole('heading', { name: /SUS — Sistema Único de Saúde/i })
    ).toBeVisible();
    await expect(
      empresasSection.getByRole('heading', { name: 'Novotel Salvador' })
    ).toBeVisible();

    // Confirma que os 3 cards de parceiros permanecem sem imagens internas
    await expect(page.locator('#parceiro-chevrolet img')).toHaveCount(0);
    await expect(page.locator('#parceiro-sus img')).toHaveCount(0);
    await expect(page.locator('#parceiro-novo-hotel img')).toHaveCount(0);

    // 2. Nossa História
    await navigateViaMenu(page, /Nossa História/i, isMobile);
    await expect(page).toHaveURL(/\/nossa-historia$/);
    await assertHeadingHierarchy(page);
    await expect(page.locator('#historia')).toBeVisible();
    await expect(page.getByText('Estripulia das Kas: animação que transforma a festa!')).toBeVisible();

    // 3. Avaliação e FAQ
    await navigateViaMenu(page, /Avaliação/i, isMobile);
    await expect(page).toHaveURL(/\/avaliacoes$/);
    await assertHeadingHierarchy(page);
    await expect(page.locator('#avaliacoes')).toBeVisible();
    await expect(page.locator('#duvidas')).toBeVisible();

    // 4. Catálogo standalone
    await navigateViaMenu(page, /Catálogo/i, isMobile);
    await expect(page).toHaveURL(/\/catalogo$/);
    await assertHeadingHierarchy(page);
    await expect(page.locator('#catalogo')).toBeVisible();
    await expect(page.getByRole('link', { name: /Voltar para a página inicial/i })).toBeVisible();

    // Voltar para início
    await page.getByRole('link', { name: /Voltar para a página inicial/i }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator('h1')).toContainText('Festas feitas com raiz');
  });

  test('palco interativo do Hero e Lightbox de imagens', async ({ page }) => {
    await page.goto('/');

    // Seleciona Ato 02 e Ato 03
    await page.getByRole('button', { name: /Ato 02/i }).click();
    await expect(page.getByText('02/03')).toBeVisible();
    await expect(page.getByText('Ato 02 · Sabor & Brincadeira')).toBeVisible();

    await page.getByRole('button', { name: /Ato 03/i }).click();
    await expect(page.getByText('03/03')).toBeVisible();

    // Abre Lightbox, avança foto e fecha
    await page.getByRole('button', { name: 'Expandir foto em tela cheia' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'Próxima foto' }).click();
    await dialog.getByRole('button', { name: 'Fechar imagem ampliada' }).click();
    await expect(dialog).toBeHidden();
  });

  test('catálogo: filtros por categoria, busca, estado vazio e seleção para o roteiro', async ({
    page,
    isMobile,
  }) => {
    await page.goto('/');
    await navigateViaMenu(page, /Catálogo/i, isMobile);

    const catalog = page.locator('#catalogo');

    // Filtrar por Equipe e confirmar que os cards de equipe não renderizam imagens
    await catalog.getByRole('tab', { name: 'Equipe' }).click();
    await expect(catalog.getByText('04. Profissionais & Equipe de Eventos')).toBeVisible();
    await expect(catalog.locator('article img')).toHaveCount(0);

    // Voltar para Todos e buscar "Crepe"
    await catalog.getByRole('tab', { name: /Todos/i }).click();
    const searchInput = catalog.getByRole('searchbox', {
      name: 'Buscar no catálogo de serviços',
    });
    await searchInput.fill('Crepe');
    await expect(
      catalog.getByRole('heading', { name: /Crepe Suíço e Crepe Francês/i })
    ).toBeVisible();

    // Busca sem resultado + botão de reset
    await searchInput.fill('termo-inexistente-999');
    await expect(catalog.getByText(/Nenhum item encontrado/i)).toBeVisible();
    await catalog.getByRole('button', { name: 'Mostrar todos os itens' }).click();
    await expect(searchInput).toHaveValue('');

    // Incluir primeiro item no roteiro e validar atualização
    const firstIncludeBtn = catalog.getByRole('button', { name: 'Incluir' }).first();
    await firstIncludeBtn.click();
    await expect(catalog.getByRole('button', { name: 'No roteiro' }).first()).toBeVisible();
    await expect(catalog.getByRole('link', { name: /Ver Roteiro \(1\)/i })).toBeVisible();
  });

  test('Monte Sua Festa: presets, validação de campos, balões, geração de orçamento e limpeza', async ({
    page,
    isMobile,
  }) => {
    await page.goto('/');
    await navigateViaMenu(page, /Monte Sua Festa/i, isMobile);

    const builder = page.locator('#monte-sua-festa');

    // Validação impede envio vazio
    await builder.getByRole('button', { name: 'Enviar Roteiro no WhatsApp' }).click();
    await expect(
      builder.getByText('Preencha seu nome e WhatsApp para enviarmos o roteiro.')
    ).toBeVisible();

    // Aplica modelo sugerido
    await builder.getByRole('button', { name: /Combo Promo Fest/i }).click();
    await expect(builder.getByText('3 itens', { exact: true })).toBeVisible();

    // Adiciona item de balões e verifica paleta de cores condicional
    await builder
      .getByRole('tablist', { name: 'Categorias do montador de festa' })
      .getByRole('tab', { name: /Balões/i })
      .click();
    await builder.getByRole('button', { name: 'Adicionar' }).first().click();
    await expect(
      builder.getByLabel('Paleta de cores para o seu Arco / Paredão de Balões:')
    ).toBeVisible();

    // Preenche dados obrigatórios e envia roteiro
    await builder.getByLabel(/Seu nome ou empresa/i).fill('Teste Automatizado JPA');
    await builder.getByLabel(/Seu WhatsApp/i).fill('(71) 99999-0000');
    await builder.getByRole('button', { name: 'Enviar Roteiro no WhatsApp' }).click();

    await expect(builder.getByText('WhatsApp aberto com os dados preenchidos')).toBeVisible();
    const sendLink = builder.getByRole('link', { name: 'Enviar no WhatsApp' });
    await expect(sendLink).toHaveAttribute('href', /^https:\/\/wa\.me\/557196625956\?text=/);
    const href = (await sendLink.getAttribute('href')) || '';
    const decoded = decodeURIComponent(href);
    expect(decoded).toContain('Teste Automatizado JPA');
    expect(decoded).toContain('*Serviços selecionados (4 itens):*');
    expect(decoded).not.toContain('Data pretendida: -');
    expect(decoded).not.toContain('Observações: -');

    // Limpa seleção e garante retorno ao zero
    await builder.getByRole('button', { name: 'Limpar Seleção' }).click();
    await expect(builder.getByText('0 itens', { exact: true })).toBeVisible();
  });

  test('FAQ interativo e formulário de contato do rodapé', async ({ page }) => {
    await page.goto('/');

    // FAQ
    const faqSection = page.locator('#duvidas');
    await faqSection.getByRole('tab', { name: 'Pagamento e Contrato' }).click();
    const faqBtn = faqSection.getByRole('button', {
      name: /Quais formas de pagamento vocês aceitam/i,
    });
    await faqBtn.click();
    await expect(faqSection.getByText(/emitimos Nota Fiscal/i)).toBeVisible();

    // Rodapé
    const footer = page.locator('footer#contato');
    await footer.getByRole('button', { name: 'Enviar no WhatsApp' }).click();
    await expect(footer.getByText('Preencha nome e telefone antes de enviar.')).toBeVisible();

    await footer.locator('#footer-nome').fill('Cliente Teste');
    await footer.locator('#footer-whatsapp').fill('(71) 98888-7777');
    await footer.getByRole('button', { name: 'Enviar no WhatsApp' }).click();

    await expect(footer.getByText('WhatsApp aberto com os dados preenchidos')).toBeVisible();
    await expect(footer.getByRole('link', { name: 'Enviar no WhatsApp' })).toHaveAttribute(
      'href',
      /^https:\/\/wa\.me\/557196625956\?text=/
    );
  });
});
