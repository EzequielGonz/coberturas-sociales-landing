import { EVENTO_META } from '@/lib/analitica';
import { referenciaActual } from '@/lib/atribucion';

type Ventana = Window & {
  __medicion?: 'ga' | 'gtm';
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  fbq?: (...args: unknown[]) => void;
};

/** Último envío de cada evento con su ubicación, para no contar dos veces el mismo clic. */
const ultimos = new Map<string, number>();
const VENTANA_DUPLICADO_MS = 1000;

/**
 * Registra conversiones (click_llamar, click_whatsapp, lead_enviado):
 *  - con GA4 directo: `gtag('event', …)`;
 *  - con Google Tag Manager (o sin nada cargado): en `dataLayer`;
 *  - en el píxel de Meta (Contact o Lead) si está cargado.
 * Suma la referencia de la visita (`ref`, por ejemplo IG-ART-0112). Nunca
 * recibe nombre, teléfono ni el texto de la consulta. Sin analítica cargada,
 * el evento queda en `dataLayer` y no sale del navegador.
 */
export function track(event: string, params: Record<string, string> = {}): void {
  if (typeof window === 'undefined') return;
  const clave = `${event}|${params.ubicacion ?? ''}`;
  const ahora = Date.now();
  if (ahora - (ultimos.get(clave) ?? 0) < VENTANA_DUPLICADO_MS) return;
  ultimos.set(clave, ahora);

  const datos = { ...params, ref: referenciaActual() };
  const w = window as Ventana;
  if (w.__medicion === 'ga' && typeof w.gtag === 'function') {
    // Con gtag directo no se empuja el objeto a dataLayer: GA4 lo contaría dos veces.
    w.gtag('event', event, datos);
  } else {
    w.dataLayer = w.dataLayer || [];
    w.dataLayer.push({ event, ...datos });
  }
  const meta = EVENTO_META[event];
  if (meta && typeof w.fbq === 'function') w.fbq('track', meta, { content_name: datos.ref });
}
