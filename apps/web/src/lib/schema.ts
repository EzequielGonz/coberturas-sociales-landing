/** Datos estructurados (JSON-LD): no se ven, le explican a Google qué es el sitio y cada página. */
import { ADDRESS, EMAIL, FIRM_NAME, LOGO_ABSOLUTE_URL, PHONE, PHONE_E164, SOCIAL_LINKS } from '@/constants/brand';

const CONTEXT = 'https://schema.org';
export const firmId = (origin: string) => `${origin}/#asesor`;

const AMBA = [
  { '@type': 'City', name: 'Ciudad Autónoma de Buenos Aires' },
  { '@type': 'AdministrativeArea', name: 'Gran Buenos Aires' },
  ...['Vicente López', 'San Isidro', 'San Fernando', 'Tigre', 'Pilar', 'Escobar', 'Morón', 'Ituzaingó', 'Hurlingham', 'Tres de Febrero', 'San Martín', 'La Matanza', 'Lomas de Zamora', 'Almirante Brown', 'Esteban Echeverría', 'Lanús', 'Avellaneda', 'Quilmes'].map(name => ({ '@type': 'AdministrativeArea', name: `Partido de ${name}` })),
];

/** Servicios con página propia en el sitio (no se suma nada que el sitio no muestre). */
const SERVICIOS = [
  { name: 'Comparación de prepagas en CABA y GBA', path: '/prepagas' },
  { name: 'Asesoramiento para elegir o cambiar de obra social', path: '/obras-sociales' },
  { name: 'Derivación de aportes a prepaga', path: '/obras-sociales/derivacion-de-aportes-a-prepaga' },
];

export function businessSchema(origin: string) {
  const hasAddress = Boolean(ADDRESS.street && ADDRESS.locality);
  return {
    '@context': CONTEXT,
    '@type': 'InsuranceAgency',
    '@id': firmId(origin),
    name: FIRM_NAME,
    description: 'Asesoramiento para comparar y contratar prepagas y obras sociales en CABA y el AMBA.',
    url: `${origin}/`,
    logo: LOGO_ABSOLUTE_URL,
    image: LOGO_ABSOLUTE_URL,
    telephone: PHONE_E164 || PHONE || undefined,
    email: EMAIL || undefined,
    knowsLanguage: 'es-AR',
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer service',
      telephone: PHONE_E164 || PHONE || undefined,
      email: EMAIL || undefined,
      availableLanguage: 'es-AR',
      areaServed: 'AR',
    },
    address: hasAddress
      ? { '@type': 'PostalAddress', streetAddress: ADDRESS.street, addressLocality: ADDRESS.locality, addressRegion: ADDRESS.region, postalCode: ADDRESS.postalCode || undefined, addressCountry: ADDRESS.country }
      : undefined,
    areaServed: AMBA,
    knowsAbout: ['Prepagas', 'Obras sociales', 'Comparar prepagas', 'Derivación de aportes', 'Cambio de obra social', 'Planes de salud familiares'],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: `Servicios de ${FIRM_NAME}`,
      itemListElement: SERVICIOS.map(servicio => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: servicio.name, url: `${origin}${servicio.path}`, areaServed: AMBA, provider: { '@id': firmId(origin) } },
      })),
    },
    sameAs: SOCIAL_LINKS.length ? SOCIAL_LINKS.map(link => link.url) : undefined,
  };
}

export function websiteSchema(origin: string) {
  return { '@context': CONTEXT, '@type': 'WebSite', '@id': `${origin}/#sitio`, url: `${origin}/`, name: FIRM_NAME, inLanguage: 'es-AR', publisher: { '@id': firmId(origin) } };
}

export function breadcrumbSchema(origin: string, items: { name: string; path: string }[]) {
  return {
    '@context': CONTEXT,
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({ '@type': 'ListItem', position: index + 1, name: item.name, item: `${origin}${item.path}` })),
  };
}

export function articleSchema(origin: string, article: { path: string; title: string; description: string; updated: string; published: string }) {
  const url = `${origin}${article.path}`;
  return {
    '@context': CONTEXT,
    '@type': 'Article',
    '@id': `${url}#articulo`,
    mainEntityOfPage: url,
    headline: article.title.slice(0, 110),
    description: article.description,
    inLanguage: 'es-AR',
    datePublished: article.published,
    dateModified: article.updated,
    image: LOGO_ABSOLUTE_URL,
    author: { '@id': firmId(origin) },
    publisher: { '@id': firmId(origin) },
  };
}

export function faqSchema(faqs: { q: string; a: string }[]) {
  return {
    '@context': CONTEXT,
    '@type': 'FAQPage',
    mainEntity: faqs.map(faq => ({ '@type': 'Question', name: faq.q, acceptedAnswer: { '@type': 'Answer', text: faq.a.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') } })),
  };
}
