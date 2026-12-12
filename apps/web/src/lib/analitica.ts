/* ============================================================================
 * ANALÍTICA (20/11, terminada el 12/12): GA4, Google Tag Manager y píxel de Meta.
 *
 * Nada se carga mientras falte la variable de entorno. Se leen en el servidor
 * (loader de root.tsx), así que basta con cargarlas en Vercel y volver a
 * desplegar; no hace falta tocar el código. Ningún ID se escribe en el código.
 *   VITE_GA4_ID o NEXT_PUBLIC_GA_ID      G-XXXXXXXXXX (GA4; solo si no hay GTM)
 *   NEXT_PUBLIC_GTM_ID                   GTM-XXXXXXX  (si está, GA4 va dentro de GTM)
 *   NEXT_PUBLIC_META_PIXEL_ID            solo números
 *   NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION valor «content» de Search Console
 *   NEXT_PUBLIC_BING_SITE_VERIFICATION   valor «content» de Bing (msvalidate.01)
 *   NEXT_PUBLIC_META_DOMAIN_VERIFICATION valor «content» de Meta Business
 *
 * Reglas:
 *  - Cada valor se valida con su formato: lo que no cumple se ignora, así nada
 *    inesperado llega al HTML.
 *  - GA4, GTM y el píxel solo se cargan en el dominio de producción (SITE_URL);
 *    nunca en las vistas previas de Vercel ni en local. Las etiquetas de
 *    verificación sí salen siempre (no miden nada).
 *  - GA4 se carga diferido: el script de Google se pide después de que termina
 *    de cargar la página, así no compite con el contenido.
 *  - Los eventos nunca llevan datos personales.
 * ========================================================================== */

export type ConfigAnalitica = {
  gtmId: string | null;
  gaId: string | null;
  metaPixelId: string | null;
  googleVerification: string | null;
  bingVerification: string | null;
  metaDomainVerification: string | null;
};

const FORMATOS: Record<keyof ConfigAnalitica, { variables: string[]; patron: RegExp }> = {
  gtmId: { variables: ['NEXT_PUBLIC_GTM_ID', 'VITE_GTM_ID'], patron: /^GTM-[A-Z0-9]{4,12}$/ },
  gaId: { variables: ['VITE_GA4_ID', 'NEXT_PUBLIC_GA_ID', 'GA4_ID'], patron: /^G-[A-Z0-9]{4,16}$/ },
  metaPixelId: { variables: ['NEXT_PUBLIC_META_PIXEL_ID', 'VITE_META_PIXEL_ID'], patron: /^\d{8,20}$/ },
  googleVerification: { variables: ['NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION'], patron: /^[A-Za-z0-9_-]{10,100}$/ },
  bingVerification: { variables: ['NEXT_PUBLIC_BING_SITE_VERIFICATION'], patron: /^[A-Za-z0-9_-]{10,100}$/ },
  metaDomainVerification: { variables: ['NEXT_PUBLIC_META_DOMAIN_VERIFICATION'], patron: /^[A-Za-z0-9_-]{10,100}$/ },
};

const MEDICION: (keyof ConfigAnalitica)[] = ['gtmId', 'gaId', 'metaPixelId'];

/**
 * Arma la configuración desde las variables de entorno.
 * `produccion` en false apaga GA4, GTM y el píxel (vistas previas y local).
 */
export function configAnalitica(env: Record<string, string | undefined>, produccion = true): ConfigAnalitica {
  const out = {} as ConfigAnalitica;
  for (const clave of Object.keys(FORMATOS) as (keyof ConfigAnalitica)[]) {
    const { variables, patron } = FORMATOS[clave];
    const valor = variables.map(v => (env[v] ?? '').trim()).find(v => patron.test(v));
    out[clave] = valor ?? null;
  }
  // Con GTM, GA4 se configura dentro de GTM: cargar los dos duplicaría las visitas.
  if (out.gtmId) out.gaId = null;
  if (!produccion) for (const clave of MEDICION) out[clave] = null;
  return out;
}

export const SIN_ANALITICA: ConfigAnalitica = configAnalitica({});

/** ¿El host del pedido es el dominio de producción (con o sin www)? Local y vistas previas: no. */
export function esHostDeProduccion(host: string, siteUrl: string): boolean {
  if (!siteUrl) return false;
  let propio = '';
  try {
    propio = new URL(siteUrl).hostname.toLowerCase();
  } catch {
    return false;
  }
  const limpio = (h: string) => h.toLowerCase().replace(/:\d+$/, '').replace(/^www\./, '');
  return Boolean(host) && limpio(host) === limpio(propio);
}

/** Evento estándar del píxel de Meta para cada evento propio (los demás no se envían a Meta). */
export const EVENTO_META: Record<string, string> = {
  click_whatsapp: 'Contact',
  click_llamar: 'Contact',
  lead_enviado: 'Lead',
};

/** Fragmentos de inicio. Los IDs ya vienen validados por `configAnalitica`. */
export function scriptGtm(id: string): string {
  return `window.__medicion='gtm';(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer',${JSON.stringify(id)});`;
}

/**
 * GA4 diferido: `gtag` existe desde el principio (los eventos quedan en cola) y
 * el script de Google se pide 1,5 s después de que la página terminó de cargar.
 */
export function scriptGa(id: string): string {
  const i = JSON.stringify(id);
  return `window.__medicion='ga';window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config',${i});(function(){var c=function(){var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(${i});document.head.appendChild(s);};if(document.readyState==='complete'){setTimeout(c,1500);}else{window.addEventListener('load',function(){setTimeout(c,1500);},{once:true});}})();`;
}

/** autoConfig desactivado: el píxel no lee botones ni formularios por su cuenta. */
export function scriptPixel(id: string): string {
  return `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('set','autoConfig',false,${JSON.stringify(id)});fbq('init',${JSON.stringify(id)});fbq('track','PageView');`;
}
