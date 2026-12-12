/**
 * Arma el `llms.txt` (formato de llmstxt.org) a partir del contenido publicado,
 * para que nunca quede viejo ni con descripciones cortadas (T-26). Función pura:
 * la ruta `/llms.txt` le pasa el origen, la cabecera y los grupos de páginas.
 */
export type EntradaLlms = { path: string; title: string; description: string };
export type GrupoLlms = { titulo: string; entradas: EntradaLlms[] };
export type CabeceraLlms = { nombre: string; resumen: string; contacto: string };

const unaLinea = (texto: string): string => texto.replace(/\s+/g, ' ').trim();

export function armarLlms(origen: string, cabecera: CabeceraLlms, grupos: GrupoLlms[]): string {
  const url = (path: string) => `${origen}${path.startsWith('/') ? path : `/${path}`}`;
  const lineas = [
    `# ${cabecera.nombre}`,
    '',
    `> ${unaLinea(cabecera.resumen)}`,
    '',
    `Sitio: ${url('/')}  ·  Contacto: ${cabecera.contacto}`,
  ];
  for (const grupo of grupos) {
    if (grupo.entradas.length === 0) continue;
    lineas.push('', `## ${grupo.titulo}`, '');
    for (const e of grupo.entradas) {
      lineas.push(`- [${unaLinea(e.title)}](${url(e.path)}): ${unaLinea(e.description)}`);
    }
  }
  return `${lineas.join('\n')}\n`;
}
