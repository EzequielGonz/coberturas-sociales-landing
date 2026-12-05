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
import { SIN_ANALITICA, configAnalitica } from '@/lib/analitica';
import { AnaliticaHead, MedicionCliente } from '@/components/medicion';
import { VERIFICATION, whatsappUrl } from '@/constants/brand';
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
	// entorno (NEXT_PUBLIC_*, ver lib/analitica.ts); el archivo de datos queda de respaldo.
	const analitica = configAnalitica({
		NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION: VERIFICATION.google,
		NEXT_PUBLIC_BING_SITE_VERIFICATION: VERIFICATION.bing,
		...Object.fromEntries(Object.entries(process.env).filter(([, valor]) => valor)),
	});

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
	return <><RevealObserver /><SiteHeader /><main><Outlet /></main><SiteFooter /><WhatsAppAction className="floating-whatsapp" label="Consultar por WhatsApp" /><MedicionCliente /></>;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
	let message = 'Algo salió mal';
	let details = 'No pudimos mostrar esta página. Probá de nuevo en un rato o escribinos por WhatsApp.';
	let stack: string | undefined;

	if (isRouteErrorResponse(error)) {
		message = error.status === 404 ? 'No encontramos esta página' : 'Algo salió mal';
		details =
			error.status === 404
				? 'Puede que el enlace esté mal o que la página se haya movido. Desde el inicio llegás a todo.'
				: error.statusText || details;
	} else if (import.meta.env.DEV && error && error instanceof Error) {
		details = error.message;
		stack = error.stack;
	}

	// Página de error con salida: volver al inicio o consultar por WhatsApp.
	const enlace = { fontWeight: 700, textDecoration: 'underline', textUnderlineOffset: '4px' } as const;
	return (
		<main style={{ maxWidth: '40rem', margin: '0 auto', padding: '8rem 1.5rem 4rem' }}>
			<h1>{message}</h1>
			<p>{details}</p>
			<p style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', marginTop: '1.5rem' }}>
				<a style={enlace} href="/">Ir al inicio</a>
				<a style={enlace} href={whatsappUrl()} target="_blank" rel="noopener noreferrer">Consultar por WhatsApp</a>
			</p>
			{stack ? (
				<pre>
					<code>{stack}</code>
				</pre>
			) : null}
		</main>
	);
}
