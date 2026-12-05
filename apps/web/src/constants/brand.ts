import { mensajeConOrigen } from '@/lib/atribucion';

/* ============================================================================
 * DATOS DEL NEGOCIO — ÚNICO LUGAR PARA COMPLETAR
 * Home, artículos, header, footer, botones y datos para Google leen de acá.
 * Si un valor queda vacío, ese botón o dato no se muestra.
 * ========================================================================== */

export const FIRM_NAME = 'Compara Tu Obra Social';
/** Imágenes servidas desde el propio sitio (el CDN de Hostinger dejó de responder). */
export const LOGO_URL = '/logo-marca.png';
/** Imagen para compartir el enlace (WhatsApp, redes): 1200 × 630. */
export const SHARE_IMAGE_URL = '/img/og-compartir.jpg';
export const HERO_IMAGE_URL = '/img/familia-cobertura.webp';

/** Dominio definitivo con https y sin barra final. Ej: 'https://www.comparatuobrasocial.com.ar'. */
export const SITE_URL = 'https://www.comparatuobrasocial.com';
/** Logo con dominio completo, para los datos estructurados. */
export const LOGO_ABSOLUTE_URL = `${SITE_URL}${LOGO_URL}`;

/** Teléfono como se muestra, ej. '(011) 4000-0000', y en formato internacional para marcar, ej. '+541140000000'. */
export const PHONE = '11 7290-0587';
export const PHONE_E164 = '+5491172900587';

/** WhatsApp: solo números, con 549. Ej: '5491140000000'. Mientras esté vacío, los botones llevan al formulario. */
export const WHATSAPP_NUMBER = '5491172900587';
export const WHATSAPP_DEFAULT_MESSAGE = 'Hola, quiero asesoramiento para elegir una cobertura médica.';

export const EMAIL = 'comparatuobrasocial@hotmail.com';
export const INSTAGRAM_URL = 'https://www.instagram.com/comparatuobrasocial/';
export const INSTAGRAM_HANDLE = '@comparatuobrasocial';
export const FACEBOOK_URL = 'https://www.facebook.com/profile.php?id=61594606546289';
export const TIKTOK_URL = '';
export const LINKEDIN_URL = '';

/** Dirección de atención (opcional; conviene que coincida con Google Business Profile). */
export const ADDRESS = { street: '', locality: '', region: 'Ciudad Autónoma de Buenos Aires', postalCode: '', country: 'AR' };

/** Códigos de verificación de Google Search Console y Bing Webmaster Tools. */
export const VERIFICATION = { google: '', bing: '' };

/** Clave de IndexNow (32 letras/números) para indexación rápida en Bing y otros. */
export const INDEXNOW_KEY = 'ef7f42934dfc998c957427d80fe1036c';

/* ======================= Derivados — no hace falta editar ======================= */

/**
 * Frase con la que el CRM reconoce que la consulta vino de esta web (Ajustes del
 * rubro › identificadores de origen). Se suma sola a todos los mensajes de
 * WhatsApp. Si se cambia acá, hay que cambiarla también en el panel.
 */
export const FRASE_ORIGEN_WEB = 'vengo de la web de Compara Tu Obra Social';

/** Siempre lleva la frase de origen; la red de llegada se suma al hacer clic (components/medicion.tsx). */
export function whatsappUrl(message: string = WHATSAPP_DEFAULT_MESSAGE): string {
  return WHATSAPP_NUMBER ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(mensajeConOrigen(message, FRASE_ORIGEN_WEB))}` : '';
}

export const PHONE_URL = PHONE_E164 ? `tel:${PHONE_E164}` : PHONE ? `tel:${PHONE.replace(/[^\d+]/g, '')}` : '';

export const SOCIAL_LINKS = [
  { label: INSTAGRAM_HANDLE || 'Instagram', url: INSTAGRAM_URL },
  { label: 'Facebook', url: FACEBOOK_URL },
  { label: 'TikTok', url: TIKTOK_URL },
  { label: 'LinkedIn', url: LINKEDIN_URL },
].filter(link => link.url);
