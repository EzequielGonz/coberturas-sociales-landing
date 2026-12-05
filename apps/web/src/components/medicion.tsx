import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';
import { type ConfigAnalitica, scriptGa, scriptGaLibreria, scriptGtm, scriptPixel } from '@/lib/analitica';
import { capturarLlegada, enlaceConOrigen, esEnlaceWhatsapp, llegadaActual } from '@/lib/atribucion';
import { track } from '@/lib/track';
import { FRASE_ORIGEN_WEB } from '@/constants/brand';

/**
 * Verificaciones y analítica en el <head>. Cada etiqueta aparece solo si su
 * variable de entorno está cargada y con formato válido (ver lib/analitica.ts).
 */
export function AnaliticaHead({ config }: { config: ConfigAnalitica }) {
	return (
		<>
			{config.googleVerification && <meta name="google-site-verification" content={config.googleVerification} />}
			{config.bingVerification && <meta name="msvalidate.01" content={config.bingVerification} />}
			{config.metaDomainVerification && <meta name="facebook-domain-verification" content={config.metaDomainVerification} />}
			{config.gtmId && <script dangerouslySetInnerHTML={{ __html: scriptGtm(config.gtmId) }} />}
			{config.gaId && <script dangerouslySetInnerHTML={{ __html: scriptGa(config.gaId) + scriptGaLibreria(config.gaId) }} />}
			{config.metaPixelId && <script dangerouslySetInnerHTML={{ __html: scriptPixel(config.metaPixelId) }} />}
		</>
	);
}

/**
 * En el navegador:
 *  - guarda de qué red llegó la visita (utm_source, fbclid o sitio de origen);
 *  - en cada clic a WhatsApp deja la frase de origen y «(llegué desde …)» en el
 *    mensaje, para que el CRM sepa que vino de la web y de qué red, y registra
 *    click_whatsapp (si el botón ya lo registró, no se cuenta dos veces);
 *  - avisa al píxel de Meta cada cambio de página interno (GA4 lo toma solo).
 */
export function MedicionCliente() {
	const { pathname } = useLocation();
	const primera = useRef(true);

	useEffect(() => {
		capturarLlegada();
		const alClic = (evento: MouseEvent) => {
			const destino = evento.target instanceof Element ? evento.target.closest('a[href]') : null;
			if (!(destino instanceof HTMLAnchorElement) || !esEnlaceWhatsapp(destino.href)) return;
			destino.href = enlaceConOrigen(destino.href, FRASE_ORIGEN_WEB, llegadaActual()?.red ?? null);
			if (evento.type === 'click' || evento.button === 1) track('click_whatsapp', { origen: window.location.pathname });
		};
		document.addEventListener('click', alClic);
		document.addEventListener('auxclick', alClic);
		return () => {
			document.removeEventListener('click', alClic);
			document.removeEventListener('auxclick', alClic);
		};
	}, []);

	useEffect(() => {
		if (primera.current) {
			primera.current = false;
			return;
		}
		const w = window as Window & { fbq?: (...args: unknown[]) => void };
		if (typeof w.fbq === 'function') w.fbq('track', 'PageView');
	}, [pathname]);

	return null;
}
