import type { Route } from './+types/llms.txt';
import { publicOrigin } from '@/lib/site-origin.server';
import { armarLlms, type GrupoLlms } from '@/lib/llms';
import { llmsGroups } from '@/content/index.server';
import { GUIAS_META, HOME_META, PRIVACIDAD_META } from '@/lib/paginas-meta';

/** Título de cada silo en el llms.txt. */
const TITULO_SILO: Record<string, string> = {
	'prepagas': 'Prepagas en CABA y GBA: compará planes y asesorate',
	'obras-sociales': 'Obras sociales en CABA y GBA: cambio, afiliación y aportes',
	'guias': 'Guías sobre prepagas y obras sociales',
};

/**
 * `/llms.txt` armado desde el mismo contenido que el sitemap (T-26): las mismas
 * URL, con su title y su description completos. Reemplaza al archivo fijo que
 * estaba en `public/` (archivado en `archivo/llms-fijo/`).
 */
export async function loader({ request }: Route.LoaderArgs) {
	const origen = publicOrigin(request);
	const grupos: GrupoLlms[] = [
		{ titulo: 'Inicio', entradas: [{ path: '/', ...HOME_META }] },
		...llmsGroups().map(({ silo, entradas }) => ({
			titulo: TITULO_SILO[silo] ?? silo,
			entradas: silo === 'guias' ? [...entradas, { path: '/guias', ...GUIAS_META }] : entradas,
		})),
		{ titulo: 'Legales', entradas: [{ path: '/privacidad', ...PRIVACIDAD_META }] },
	];
	const texto = armarLlms(
		origen,
		{
			nombre: 'Compara Tu Obra Social',
			resumen:
				'Asesoramiento para comparar prepagas y obras sociales en CABA y el AMBA: derivación de aportes, planes individuales y familiares. No recomendamos una prepaga en particular: comparamos opciones y la persona decide.',
			contacto: 'WhatsApp 11 7290-0587',
		},
		grupos,
	);
	return new Response(texto, {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Cache-Control': 'public, max-age=3600',
		},
	});
}
