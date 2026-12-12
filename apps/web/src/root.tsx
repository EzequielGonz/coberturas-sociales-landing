import {
	data,
	isRouteErrorResponse,
	useRouteLoaderData,
	Links,
	Meta,
	Outlet,
	Scripts,
	ScrollRestoration,
	useLocation,
} from 'react-router';
import type { Route } from './+types/root';
import stylesheet from '@/index.css?url';
import articulosStylesheet from '@/styles/articulos.css?url';
// Ajustes del 21/10 (CTA por sección, WhatsApp, nombre de la firma). Va último para prevalecer.
import ajustesStylesheet from '@/styles/ajustes.css?url';
// Fuentes propias (sin Google Fonts) y pulido visual del 09/11. Van al final para prevalecer.
import fuentesStylesheet from '@/styles/fuentes.css?url';
import pulidoStylesheet from '@/styles/pulido.css?url';
// Rediseño premium del 09/11: pino, lima y niebla. Va último para prevalecer.
import premiumStylesheet from '@/styles/premium.css?url';
import { publicOrigin } from '@/lib/site-origin.server';
import { SIN_ANALITICA, configAnalitica, esHostDeProduccion } from '@/lib/analitica';
import { AnaliticaHead, MedicionCliente } from '@/components/medicion';
import { FIRM_NAME, SITE_URL, VERIFICATION, whatsappUrl } from '@/constants/brand';
import { HorizonsPreviewScripts } from './horizons-preview-scripts';
import { useEffect } from 'react';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { WhatsAppAction } from '@/components/whatsapp-action';

const logo = '/logo-marca.png';

// Se vuelve a ejecutar en cada cambio de página: si no, al volver a la home con
// la navegación interna, las secciones con animación quedaban invisibles.
function RevealObserver() {
	const { pathname } = useLocation();
	useEffect(() => {
		const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); } }), { threshold: 0.08 });
		document.querySelectorAll('.reveal:not(.is-visible)').forEach(element => observer.observe(element));
		return () => observer.disconnect();
	}, [pathname]);
	return null;
}

export const links: Route.LinksFunction = () => [
	{ rel: 'stylesheet', href: stylesheet },
	{ rel: 'stylesheet', href: articulosStylesheet },
	{ rel: 'stylesheet', href: ajustesStylesheet },
	{ rel: 'preload', href: '/fonts/manrope-normal-latin-58ee19.woff2', as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' },
	{ rel: 'stylesheet', href: fuentesStylesheet },
	{ rel: 'stylesheet', href: pulidoStylesheet },
	{ rel: 'stylesheet', href: premiumStylesheet },
	{ rel: 'icon', href: logo, type: 'image/png' },
	{ rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
];

/**
 * Publishes the site's public origin, which `seo()` reads to build canonical and
 * `og:url` tags, and advertises the sitemap to crawlers that read response
 * headers rather than HTML.
 *
 * A `meta` export can only reach server data through `matches`, and the `headers`
 * export cannot see loader data at all, so both have to travel this way.
 */
export function loader({ request }: Route.LoaderArgs) {
	const origin = publicOrigin(request);
	// Analítica y verificaciones: solo lo que esté cargado en las variables de
	// entorno (NEXT_PUBLIC_*); los códigos de brand.ts quedan como respaldo.
	// GA4, GTM y el píxel solo en el dominio de producción, nunca en vistas previas ni en local.
	const analitica = configAnalitica(
		{
			NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION: VERIFICATION.google,
			NEXT_PUBLIC_BING_SITE_VERIFICATION: VERIFICATION.bing,
			...Object.fromEntries(Object.entries(process.env).filter(([, valor]) => valor)),
		},
		esHostDeProduccion(new URL(request.url).host, SITE_URL),
	);

	return data(
		{ origin, analitica },
		{ headers: { Link: `<${origin}/sitemap.xml>; rel="sitemap"; type="application/xml"` } },
	);
}

/**
 * A page route that exports `headers` replaces this one, so merge `parentHeaders`
 * there rather than returning only that route's own headers.
 */
export function headers({ loaderHeaders }: Route.HeadersArgs) {
	return loaderHeaders;
}

export function Layout({ children }: { children: React.ReactNode }) {
	const analitica = useRouteLoaderData<typeof loader>('root')?.analitica ?? SIN_ANALITICA;
	return (
		<html lang="es-AR">
			<head>
				<meta charSet="utf-8" />
				<meta name="viewport" content="width=device-width, initial-scale=1" />
				<Meta />
				<Links />
				<AnaliticaHead config={analitica} />
				<HorizonsPreviewScripts />
			</head>
			<body>
				<div id="root">{children}</div>
				<ScrollRestoration />
				<Scripts />
			</body>
		</html>
	);
}

export default function App() {
	return <><RevealObserver /><SiteHeader /><main><Outlet /></main><SiteFooter /><WhatsAppAction className="floating-whatsapp" label="Consultar por WhatsApp" ubicacion="flotante" /><MedicionCliente /></>;
}

/**
 * Páginas de error en español (T-9): título propio, noindex, y salida a la
 * portada y a WhatsApp. El detalle técnico solo se ve en desarrollo.
 */
export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
	const noEncontrada = isRouteErrorResponse(error) && error.status === 404;
	const titulo = noEncontrada ? 'No encontramos esta página' : 'Algo salió mal';
	const detalle = noEncontrada
		? 'Puede que el enlace esté mal escrito o que la página ya no exista.'
		: 'Tuvimos un problema al mostrar esta página. Probá de nuevo en un rato o escribinos por WhatsApp.';
	const stack = !isRouteErrorResponse(error) && import.meta.env.DEV && error instanceof Error ? error.stack : undefined;

	return (
		<main className="doc-page">
			<title>{`${titulo} | ${FIRM_NAME}`}</title>
			<meta name="robots" content="noindex" />
			<section className="doc-hero">
				<div className="container doc-hero-inner">
					<h1>{titulo}</h1>
					<p className="doc-lead">{detalle}</p>
					<div className="hero-actions">
						<a className="button button-dark" href="/">Ir al inicio</a>
						<a className="button button-whatsapp" href={whatsappUrl()} data-ubicacion="pagina-de-error" target="_blank" rel="noopener noreferrer">Escribinos por WhatsApp</a>
					</div>
					{stack ? (
						<pre>
							<code>{stack}</code>
						</pre>
					) : null}
				</div>
			</section>
		</main>
	);
}
