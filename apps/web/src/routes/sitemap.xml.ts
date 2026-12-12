import type { Route } from './+types/sitemap.xml';
import { publicOrigin } from '@/lib/site-origin.server';
import { FECHA_CONTENIDO, FECHA_PORTADA, fechaMasReciente } from '@/lib/fechas';
import { sitemapEntries } from '@/content/index.server';

type SitemapEntry = {
	path: string;
	lastmod?: string;
};

const STATIC_PATHS = ['/', '/privacidad'];

function escapeXml(value: string): string {
	return value
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;')
		.replaceAll("'", '&apos;');
}

function toLoc(origin: string, path: string): string {
	return `${origin}${path.startsWith('/') ? path : `/${path}`}`;
}

function serializeSitemap(origin: string, entries: SitemapEntry[]): string {
	const urls = entries
		.map(entry => {
			const loc = escapeXml(toLoc(origin, entry.path));
			const lastmod = entry.lastmod
				? `\n\t\t<lastmod>${escapeXml(entry.lastmod)}</lastmod>`
				: '';

			return `\t<url>\n\t\t<loc>${loc}</loc>${lastmod}\n\t</url>`;
		})
		.join('\n');

	return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

/**
 * Public dynamic URLs (blog posts, PDPs, articles).
 * Return `{ path, lastmod }` in the same change that adds a collection.
 * Return `[]` only while the site has no public records; clear those URLs
 * again in the same change that removes the collection.
 */
async function getDynamicEntries(): Promise<SitemapEntry[]> {
	// Silos SEO: prepagas, obras sociales y guías (solo páginas publicadas).
	return sitemapEntries();
}

export async function loader({ request }: Route.LoaderArgs) {
	const origin = publicOrigin(request);
	// lastmod real: la fecha del último cambio del archivo (commit) o la del build,
	// y nunca anterior a la fecha de revisión que declara cada página.
	const entries: SitemapEntry[] = [
		...STATIC_PATHS.map(path => ({ path, lastmod: fechaMasReciente(FECHA_PORTADA) })),
		...(await getDynamicEntries()).map(entry => ({ ...entry, lastmod: fechaMasReciente(entry.lastmod, FECHA_CONTENIDO) })),
	];

	return new Response(serializeSitemap(origin, entries), {
		headers: {
			'Content-Type': 'application/xml; charset=utf-8',
			'Cache-Control': 'public, max-age=3600',
			'Access-Control-Allow-Origin': '*',
		},
	});
}
