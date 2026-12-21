/* The static publisher leaves this fallback only on an empty Spanish index. */
(() => {
  'use strict';
  const cfg = window.BUSCO_CONFIG || {};
  const status = document.getElementById('status');
  const results = document.getElementById('results');
  const more = document.getElementById('more');
  const lang = document.documentElement.lang;
  const t = (es, en, ca) => ({es, en, ca})[lang] || es;
  let page = 0;

  function element(tag, value) {
    const node = document.createElement(tag);
    node.textContent = value;
    return node;
  }

  function add(item) {
    if (item.status !== 'published' || !Number.isFinite(Date.parse(item.verified)) ||
        !(Date.parse(item.published) <= Date.now())) return;
    const text = item.translations?.[lang] || (item.lang === lang && item);
    if (!text) return;
    const card = document.createElement('article');
    card.className = 'rbox';
    const date = new Date(item.published).toLocaleDateString(lang);
    card.append(element('small', [item.category, item.source, date].filter(Boolean).join(' · ')),
      element('h2', text.title), element('p', text.summary || text.body));
    if (text.uses) card.append(element('p', text.uses));
    if (URL.canParse(item.url) && new URL(item.url).protocol === 'https:') {
      const link = element('a', t('Consultar fuente original ↗','View original source ↗','Consulta la font original ↗'));
      link.href = item.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      card.append(link);
    }
    results.append(card);
  }

  async function load() {
    if (more.disabled) return;
    more.disabled = true;
    status.textContent = t('Cargando publicaciones…','Loading posts…','S’estan carregant les publicacions…');
    try {
      const base = String(cfg.supabaseUrl || '').replace(/\/$/, '');
      if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(base) || !cfg.publishableKey) throw Error();
      const response = await fetch(base + '/rest/v1/rpc/radar_feed', {
        method: 'POST',
        headers: {apikey: cfg.publishableKey, 'Content-Type': 'application/json'},
        body: JSON.stringify({page_no: page}),
        signal: AbortSignal.timeout(10000)
      });
      if (!response.ok) throw Error();
      const data = await response.json();
      if (!Array.isArray(data)) throw Error();
      data.forEach(add);
      page++;
      more.hidden = data.length < 50;
      const count = results.childElementCount;
      status.textContent = count === 1 ? t('1 publicación disponible','1 post available','1 publicació disponible') :
        count ? count + t(' publicaciones disponibles',' posts available',' publicacions disponibles') : t('Todavía no hay publicaciones aprobadas. Vuelve pronto.','No approved posts yet. Check back soon.','Encara no hi ha publicacions aprovades. Torna aviat.');
    } catch {
      status.textContent = t('No se han podido cargar las publicaciones. Inténtalo más tarde.','Could not load posts. Try again later.','No s’han pogut carregar les publicacions. Torna-ho a provar més tard.');
      more.hidden = true;
    } finally {
      more.disabled = false;
    }
  }
  more.addEventListener('click', load);
  load();
})();

