import { test } from 'node:test';
import assert from 'node:assert/strict';
import { enlaceConOrigen, leerLlegada, mensajeConOrigen, normalizar, redDelReferer } from '../src/lib/atribucion';
import { configAnalitica } from '../src/lib/analitica';

// Copia de la regla del CRM (src/lib/fuente.ts › detectarFuente): la frase y la red.
const FRASE = 'vengo de la web de Compara Tu Obra Social';
function crmDetecta(body: string) {
  const b = normalizar(body);
  const fuente = b.includes(normalizar(FRASE)) ? 'landing' : 'no_informada';
  const red = /llegue desde (instagram|facebook|google|tiktok)/.exec(b)?.[1] ?? null;
  return { fuente, red };
}

test('el mensaje lleva la frase una sola vez y el CRM lo reconoce', () => {
  const m = mensajeConOrigen('Hola, quiero hacer una consulta.', FRASE);
  assert.equal(m, 'Hola, quiero hacer una consulta. (Vengo de la web de Compara Tu Obra Social)');
  assert.equal(mensajeConOrigen(m, FRASE), m);
  assert.deepEqual(crmDetecta(m), { fuente: 'landing', red: null });
});

test('con red de llegada el CRM guarda la red', () => {
  const m = mensajeConOrigen('Hola', FRASE, 'instagram');
  assert.deepEqual(crmDetecta(m), { fuente: 'landing', red: 'instagram' });
  assert.equal(mensajeConOrigen(m, FRASE, 'facebook'), m);
});

test('enlace de WhatsApp: suma frase y red sin romper el número', () => {
  const href = `https://wa.me/5490000000000?text=${encodeURIComponent('Hola, quiero consultar.')}`;
  const nuevo = enlaceConOrigen(href, FRASE, 'tiktok');
  assert.ok(nuevo.startsWith('https://wa.me/5490000000000?text='));
  const texto = new URL(nuevo).searchParams.get('text') ?? '';
  assert.deepEqual(crmDetecta(texto), { fuente: 'landing', red: 'tiktok' });
  assert.ok(!nuevo.includes('+'));
  assert.equal(enlaceConOrigen('https://ejemplo.com/', FRASE, null), 'https://ejemplo.com/');
});

test('llegada: utm_source, fbclid y sitio de origen', () => {
  assert.deepEqual(leerLlegada('?utm_source=ig&utm_campaign=choque&utm_content=r21', '', 'www.sitio.com'), { red: 'instagram', campana: 'choque', pieza: 'r21' });
  assert.equal(leerLlegada('?fbclid=abc', '', 'www.sitio.com')?.red, 'facebook');
  assert.equal(leerLlegada('', 'https://l.instagram.com/', 'www.sitio.com')?.red, 'instagram');
  assert.equal(leerLlegada('', 'https://www.google.com.ar/', 'www.sitio.com')?.red, 'google');
  assert.equal(leerLlegada('', 'https://www.sitio.com/guias', 'www.sitio.com'), null);
  assert.equal(redDelReferer('no es url', 'sitio.com'), null);
});

test('analítica: solo acepta IDs con formato válido', () => {
  const c = configAnalitica({ NEXT_PUBLIC_GA_ID: 'G-ABC123XYZ', NEXT_PUBLIC_META_PIXEL_ID: '<script>' });
  assert.equal(c.gaId, 'G-ABC123XYZ');
  assert.equal(c.metaPixelId, null);
  assert.equal(configAnalitica({ NEXT_PUBLIC_GA_ID: 'G-ABC123XYZ', NEXT_PUBLIC_GTM_ID: 'GTM-ABCD12' }).gaId, null);
});
