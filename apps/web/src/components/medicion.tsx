import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';
import { type ConfigAnalitica, scriptGa, scriptGtm, scriptPixel } from '@/lib/analitica';
import { atribucionActual, capturarEnNavegador, enlaceConReferencia, esEnlaceWhatsapp, redDeLlegada, referenciaActual } from '@/lib/atribucion';
import { track } from '@/lib/track';
import { MARCA_WEB } from '@/constants/brand';

/**
 * Etiquetas de verificación y analítica en el <head>. Cada una aparece solo si
 * su variable de entorno está cargada y con formato válido, y GA4, GTM y el
 * píxel solo en el dominio de producción (ver lib/analitica.ts).
 */
export function AnaliticaHead({ config }: { config: ConfigAnalitica }) {
	return (
		<>
			{config.googleVerification && <meta name="google-site-verification" content={config.googleVerification} />}
			{config.bingVerification && <meta name="msvalidate.01" content={config.bingVerification} />}
			{config.metaDomainVerification && <meta name="facebook-domain-verification" content={config.metaDomainVerification} />}
			{config.gtmId && <script dangerouslySetInnerHTML={{ __html: scriptGtm(config.gtmId) }} />}
			{config.gaId && <script dangerouslySetInnerHTML={{ __html: scriptGa(config.gaId) }} />}
			{config.metaPixelId && <script dangerouslySetInnerHTML={{ __html: scriptPixel(config.metaPixelId) }} />}
		</>
	);
}

/** Ubicación del botón para el evento: `data-ubicacion` del enlace o de un contenedor; si no, la sección. */
function ubicacionDe(enlace: HTMLAnchorElement): string {
	const marcado = enlace.closest<HTMLElement>('[data-ubicacion]')?.dataset.ubicacion;
	if (marcado) return marcado;
	const seccion = enlace.closest<HTMLElement>('header, footer, section[id], section[class]');
	if (!seccion) return 'pagina';
	if (seccion.tagName === 'HEADER') return 'cabecera';
	if (seccion.tagName === 'FOOTER') return 'pie';
	return seccion.id || seccion.className.split(' ')[0] || 'seccion';
}

/**
 * Medición en el navegador:
 *  - guarda las etiquetas utm_* y fbclid al llegar (30 minutos);
 *  - en cada clic a WhatsApp (todos los botones, sin excepción) completa el
 *    mensaje prellenado con «los vi en la web», la marca, «(llegué desde …)» si
 *    la visita vino de una red y «(ref: …)», y registra `click_whatsapp` con su
 *    ubicación y la página;
 *  - avisa al píxel de Meta cada cambio de página interno (GA4 lo toma solo).
 */
export function MedicionCliente() {
	const { pathname } = useLocation();
	const primera = useRef(true);

	useEffect(() => {
		capturarEnNavegador();
		const alClic = (evento: MouseEvent) => {
			if (evento.type === 'auxclick' && evento.button !== 1) return;
			const destino = evento.target instanceof Element ? evento.target.closest('a[href]') : null;
			if (!(destino instanceof HTMLAnchorElement) || !esEnlaceWhatsapp(destino.href)) return;
			destino.href = enlaceConReferencia(destino.href, referenciaActual(), { llegada: redDeLlegada(atribucionActual()), marcaWeb: MARCA_WEB });
			const params: Record<string, string> = { ubicacion: ubicacionDe(destino), pagina: window.location.pathname };
			const tipo = destino.dataset.tipo;
			if (tipo) params.tipo = tipo;
			track('click_whatsapp', params);
		};
		document.addEventListener('click', alClic, true);
		document.addEventListener('auxclick', alClic, true);
		return () => {
			document.removeEventListener('click', alClic, true);
			document.removeEventListener('auxclick', alClic, true);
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
