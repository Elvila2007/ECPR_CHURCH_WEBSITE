const setMeta = (selector, attr, value, name = 'name') => {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(name, attr);
    document.head.appendChild(el);
  }
  el.setAttribute('content', value || '');
};

export const setPageMeta = ({ title, description, path = window.location.pathname, type = 'website', image } = {}) => {
  const site = 'ECPR · Eglise Chretienne de Pentecote au Rwanda';
  const fullTitle = title ? `${title} | ECPR` : site;
  document.title = fullTitle;
  setMeta('meta[name="description"]', 'description', description || 'ECPR is a Pentecostal Christian Church and development-oriented organization serving communities in Rwanda.');
  setMeta('meta[property="og:title"]', 'og:title', fullTitle, 'property');
  setMeta('meta[property="og:description"]', 'og:description', description || 'Proclaiming the Gospel, Serving Communities', 'property');
  setMeta('meta[property="og:type"]', 'og:type', type, 'property');
  setMeta('meta[property="og:url"]', 'og:url', `${window.location.origin}${path}`, 'property');
  if (image) setMeta('meta[property="og:image"]', 'og:image', image, 'property');
  setMeta('meta[name="twitter:card"]', 'twitter:card', 'summary_large_image');
  let canonical = document.head.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.appendChild(canonical);
  }
  canonical.href = `${window.location.origin}${path}`;
};

export const setJsonLd = (id, data) => {
  let script = document.getElementById(id);
  if (!script) {
    script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = id;
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(data);
};
