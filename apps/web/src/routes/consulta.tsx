import type { MetaDescriptor } from 'react-router';
import { FIRM_NAME, whatsappUrl } from '@/constants/brand';

/**
 * Destino de los formularios cuando el navegador los envía sin JavaScript
 * (T-8). Los formularios van por POST: nada viaja en la URL. Este destino no
 * lee ni guarda lo que llega: solo explica que la consulta no salió y ofrece
 * WhatsApp. Con JavaScript, el formulario envía al CRM y nunca llega acá.
 */
export function action() {
  return { recibido: false };
}

export function loader() {
  return null;
}

export function meta(): MetaDescriptor[] {
  return [{ title: `Tu consulta no se envió | ${FIRM_NAME}` }, { name: 'robots', content: 'noindex' }];
}

export default function ConsultaSinEnviar() {
  return (
    <main className="doc-page">
      <section className="doc-hero">
        <div className="container doc-hero-inner">
          <h1>Tu consulta <em>no se envió</em></h1>
          <p className="doc-lead">Para enviar el formulario hace falta que el navegador tenga JavaScript activado. Tus datos no se guardaron. Podés escribirnos por WhatsApp y te respondemos ahí.</p>
          <div className="hero-actions">
            <a className="button button-whatsapp" href={whatsappUrl()} data-ubicacion="consulta-sin-js" target="_blank" rel="noopener noreferrer">Escribinos por WhatsApp</a>
            <a className="button button-dark" href="/#contacto">Volver al formulario</a>
          </div>
        </div>
      </section>
    </main>
  );
}
