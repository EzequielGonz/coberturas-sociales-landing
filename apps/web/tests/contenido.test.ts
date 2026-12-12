import { test } from 'node:test';
import assert from 'node:assert/strict';
import { armarLlms } from '../src/lib/llms';

test('T-26: el llms.txt lista cada página con su title y su description completos, en una línea', () => {
  const texto = armarLlms(
    'https://ejemplo.test',
    { nombre: 'Marca de prueba', resumen: 'Resumen\n  en dos líneas.', contacto: 'WhatsApp 11 0000-0000' },
    [
      { titulo: 'Grupo', entradas: [{ path: '/a', title: 'Título A', description: 'Una descripción larga que no se corta a mitad de palabra.' }] },
      { titulo: 'Vacío', entradas: [] },
    ],
  );
  assert.match(texto, /^# Marca de prueba\n\n> Resumen en dos líneas\.\n/);
  assert.ok(texto.includes('- [Título A](https://ejemplo.test/a): Una descripción larga que no se corta a mitad de palabra.'));
  assert.ok(!texto.includes('## Vacío'), 'los grupos vacíos no aparecen');
});
