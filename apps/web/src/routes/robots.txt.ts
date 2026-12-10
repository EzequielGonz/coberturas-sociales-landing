import type { Route } from './+types/robots.txt';
import { publicOrigin, siteOrigin } from '@/lib/site-origin.server';

/**
 * Hostinger-provided hosts: the editor sandbox preview, and the domain a site is
 * published on before its owner connects one of their own. Neither should reach a
 * search index — the site is not on its final URL yet.
 */
const UNPUBLISHED_HOST_SUFFIXES = [
	'.app-preview.com',
	'.app-preview.io',
	'.hostingersite.com',
	'.hostingersite.dev',
];

/**
 * The assistants and answer engines that fetch a page to answer someone's
 * question and cite the site back. They are listed by name, rather than left to
 * the wildcard group, so the site's stance on AI access is explicit to anyone —
 * or anything — reading the file.
 *
 * Each vendor splits the work the same way: one crawler builds the index the
 * answers are drawn from, another fetches the single page a person just asked
 * about. Meta and Amazon both document that second kind as free to skip
 * robots.txt, since a human asked for the page — naming them records the site's
 * answer, it does not enforce it.
 */
const AI_ANSWER_AGENTS = [
	'OAI-SearchBot',
	'ChatGPT-User',
	'Claude-SearchBot',
	'Claude-User',
	'PerplexityBot',
	'Perplexity-User',
	'DuckAssistBot',
	'MistralAI-User',
	'meta-webindexer',
	'meta-externalfetcher',
	'Amzn-SearchBot',
	'Amzn-User',
];

/**
 * Rastreadores que arman los índices y los modelos de los asistentes de IA
 * (ChatGPT, Claude, Gemini, Apple Intelligence, Meta AI, Alexa, Common Crawl).
 * Orden del dueño (10/12): que las respuestas de IA puedan leer y citar el sitio,
 * así que quedan permitidos. Permitir `Google-Extended` suma el sitio al grounding
 * de Gemini; Google Search y AI Overviews ya lo leían por `Googlebot`.
 */
const AI_TRAINING_AGENTS = [
	'GPTBot',
	'ClaudeBot',
	'Google-Extended',
	'Applebot-Extended',
	'meta-externalagent',
	'Amazonbot',
	'CCBot',
];

/**
 * `Bytespider` (ByteDance) junta datos en masa, no tiene un buscador ni un
 * asistente que se use en la Argentina y no siempre respeta este archivo:
 * sigue bloqueado.
 */
const BLOCKED_AGENTS = ['Bytespider'];

/** Rutas internas que no son contenido (formularios y salud del servidor). */
const PRIVATE_PATHS = ['/api/'];

const allowGroup = (agent: string) => [
	`User-agent: ${agent}`,
	'Allow: /',
	...PRIVATE_PATHS.map(path => `Disallow: ${path}`),
	'',
];

function publishedRules(origin: string): string[] {
	return [
		...allowGroup('*'),
		...AI_ANSWER_AGENTS.flatMap(allowGroup),
		...AI_TRAINING_AGENTS.flatMap(allowGroup),
		...BLOCKED_AGENTS.flatMap(agent => [`User-agent: ${agent}`, 'Disallow: /', '']),
		`Sitemap: ${origin}/sitemap.xml`,
	];
}

export function loader({ request }: Route.LoaderArgs) {
	const origin = siteOrigin(request);
	const { hostname } = new URL(origin);
	const isUnpublished = UNPUBLISHED_HOST_SUFFIXES.some(suffix => hostname.endsWith(suffix));
	const lines = isUnpublished
		? ['User-agent: *', 'Disallow: /']
		: publishedRules(publicOrigin(request));

	return new Response(`${lines.join('\n')}\n`, {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Cache-Control': 'public, max-age=3600',
		},
	});
}
