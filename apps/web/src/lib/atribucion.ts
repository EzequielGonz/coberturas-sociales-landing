/* ============================================================================
 * ATRIBUCIÓN WEB → WHATSAPP → CRM (05/12)
 *
 * El CRM marca un contacto como «vino de la web» si su primer mensaje trae la
 * frase de origen del rubro (tabla `rubros.source_identifiers` del panel) y,
 * si además dice «(llegué desde Instagram|Facebook|Google|TikTok)», guarda la
 * red de llegada. Este archivo arma esos textos.
 *
 *  - La frase va en TODOS los mensajes prellenados (también sin JavaScript).
 *  - La red se deduce al llegar (utm_source, fbclid o el sitio de origen) y se
 *    guarda solo en esta pestaña (sessionStorage) mientras dure la visita.
 *
 * Nunca se guarda ni se envía nombre, teléfono ni el texto de la consulta.
 * ========================================================================== */

export type Red = 'instagram' | 'facebook' | 'google' | 'tiktok';

/** Las únicas redes que reconoce el CRM en «(llegué desde …)». */
export const NOMBRE_RED: Record<Red, string> = {
  instagram: 'Instagram',
  facebook: 'Facebook',
  google: 'Google',
  tiktok: 'TikTok',
};

export type Llegada = { red: Red | null; campana: string; pieza: string };

const CLAVE = 'llegada_visita';

/** Igual que el CRM: sin tildes, sin mayúsculas y con espacios simples. */
export function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

const RED_POR_ETIQUETA: Record<string, Red> = {
  instagram: 'instagram', ig: 'instagram',
  facebook: 'facebook', fb: 'facebook', meta: 'facebook',
  google: 'google',
  tiktok: 'tiktok', tt: 'tiktok',
};

/** Red del sitio de origen de la visita (solo sitios externos conocidos). */
export function redDelReferer(referer: string, hostPropio: string): Red | null {
  let host = '';
  try {
    host = new URL(referer).hostname.toLowerCase();
  } catch {
    return null;
  }
  const propio = hostPropio.toLowerCase().replace(/^www\./, '');
  if (!host || host.replace(/^www\./, '') === propio) return null;
  const es = (dominio: string) => host === dominio || host.endsWith(`.${dominio}`);
  if (es('instagram.com')) return 'instagram';
  if (es('facebook.com') || es('fb.com') || es('fb.me')) return 'facebook';
  if (es('tiktok.com')) return 'tiktok';
  if (/(^|\.)google\.[a-z.]+$/.test(host)) return 'google';
  return null;
}

/** Etiqueta corta de campaña o pieza: letras, números y guiones, hasta 40. */
function etiqueta(valor: string | null): string {
  return (valor ?? '').replace(/[^\p{L}\p{N}_-]/gu, '').slice(0, 40);
}

/** Datos de llegada a partir de la URL y del sitio de origen. */
export function leerLlegada(search: string, referer: string, hostPropio: string): Llegada | null {
  const p = new URLSearchParams(search);
  const fuente = (p.get('utm_source') ?? '').trim().toLowerCase();
  const campana = etiqueta(p.get('utm_campaign'));
  const pieza = etiqueta(p.get('utm_content'));
  const red = RED_POR_ETIQUETA[fuente] ?? (p.get('fbclid') ? 'facebook' : redDelReferer(referer, hostPropio));
  if (!red && !campana && !pieza) return null;
  return { red, campana, pieza };
}

/** Pone en mayúscula la primera letra. */
function capital(texto: string): string {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

/**
 * Suma al mensaje, una sola vez cada cosa:
 *   «… (Vengo de la web de MARCA)» y, si se conoce, «(llegué desde Instagram)».
 */
export function mensajeConOrigen(mensaje: string, frase: string, red: Red | null = null): string {
  let texto = mensaje.trim() || 'Hola, quiero hacer una consulta.';
  if (frase && !normalizar(texto).includes(normalizar(frase))) texto = `${texto} (${capital(frase)})`;
  if (red && !normalizar(texto).includes('llegue desde')) texto = `${texto} (llegué desde ${NOMBRE_RED[red]})`;
  return texto;
}

export function esEnlaceWhatsapp(href: string): boolean {
  try {
    const host = new URL(href).hostname;
    return host === 'wa.me' || host === 'api.whatsapp.com' || host === 'web.whatsapp.com';
  } catch {
    return false;
  }
}

/** El mismo enlace de WhatsApp con la frase de origen y la red en el texto. */
export function enlaceConOrigen(href: string, frase: string, red: Red | null): string {
  if (!esEnlaceWhatsapp(href)) return href;
  const url = new URL(href);
  url.searchParams.set('text', mensajeConOrigen(url.searchParams.get('text') ?? '', frase, red));
  // URLSearchParams escribe los espacios como «+»; se dejan como %20.
  return url.toString().replace(/\+/g, '%20');
}

/* --------------------------------- Navegador -------------------------------- */

function almacen(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.sessionStorage;
  } catch {
    return null;
  }
}

/** Se llama al cargar la página: lo nuevo de la URL reemplaza a lo guardado. */
export function capturarLlegada(): Llegada | null {
  if (typeof window === 'undefined') return null;
  const nueva = leerLlegada(window.location.search, document.referrer, window.location.hostname);
  if (nueva) {
    try {
      almacen()?.setItem(CLAVE, JSON.stringify(nueva));
    } catch {
      // Navegación privada o almacenamiento bloqueado: sigue sin red.
    }
    return nueva;
  }
  return llegadaActual();
}

export function llegadaActual(): Llegada | null {
  try {
    const crudo = almacen()?.getItem(CLAVE);
    if (!crudo) return null;
    const g = JSON.parse(crudo) as Partial<Llegada>;
    const red = g.red && g.red in NOMBRE_RED ? g.red : null;
    return { red, campana: etiqueta(g.campana ?? ''), pieza: etiqueta(g.pieza ?? '') };
  } catch {
    return null;
  }
}
