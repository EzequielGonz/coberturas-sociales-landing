import { Link } from 'react-router';
import type { Route } from './+types/privacidad';
import { EMAIL, FIRM_NAME, whatsappUrl } from '@/constants/brand';
import { withBrand } from '@/lib/page-meta';
import { PRIVACIDAD_META } from '@/lib/paginas-meta';
import { seo } from '@/lib/seo';

const PATH = '/privacidad';

/**
 * Política de privacidad (Ley 25.326 de Protección de los Datos Personales),
 * pedida en los tickets T-3/T-8. Texto genérico y correcto para Compara Tu Obra Social. Lo
 * marcado «[completar: …]» es un dato que tiene que pasar el dueño: no se
 * inventa. Fecha de la última revisión del texto en ACTUALIZADA.
 */
const ACTUALIZADA = '12 de diciembre de 2026';

export function meta({ matches, location }: Route.MetaArgs) {
  return seo({ matches, location }, {
    title: withBrand(PRIVACIDAD_META.title),
    description: PRIVACIDAD_META.description,
    path: PATH,
  });
}

export default function PrivacidadPage() {
  const email = EMAIL;
  return (
    <main className="doc-page">
      <section className="doc-hero">
        <div className="container doc-hero-inner">
          <Link className="doc-volver" to="/">← Inicio</Link>
          <h1>Política de <em>privacidad</em></h1>
          <p className="doc-lead">Qué datos nos dejás cuando nos consultás, para qué los usamos y cómo podés pedir que los corrijamos o los borremos.</p>
        </div>
      </section>
      <div className="doc-body">
        <div className="container">
          <article className="doc-article">
            <h2>Quién guarda tus datos</h2>
            <p>
              El responsable de los datos es {FIRM_NAME} ([completar: nombre o razón social del titular] · CUIT [completar: CUIT]), con domicilio en [completar: domicilio legal].
              {email && <> Para cualquier consulta sobre tus datos podés escribirnos a <a href={`mailto:${email}`}>{email}</a>.</>}
            </p>

            <h3>Qué datos pedimos</h3>
            <p>Cuando completás el formulario: nombre, apellido, teléfono, email, qué estás buscando, para quién es la cobertura, cuántas personas la necesitan, si ya tenés una cobertura y lo que nos cuentes. Cuando nos escribís por WhatsApp: tu número y lo que nos escribas.</p>
            <p>Además registramos datos que no te identifican: la página desde la que escribiste y, si llegaste desde una red social o un buscador, cuál fue.</p>

            <h3>Para qué los usamos</h3>
            <p>Solo para responder tu consulta, comparar coberturas y contactarte por WhatsApp, teléfono o email. No los vendemos ni los cedemos a terceros para publicidad.</p>
            <p>[completar: si para cotizar o tramitar el alta se comparten datos con prepagas u obras sociales, con cuáles y con qué alcance; si no se comparten, borrar esta línea].</p>

            <h3>Datos de salud</h3>
            <p>El formulario no te pide datos de salud. Si nos contás algo sobre tu salud o la de tu grupo familiar (por ejemplo, una enfermedad, un tratamiento o un embarazo) para que te orientemos mejor, es un dato sensible: lo usamos solo para eso, lo tratamos con reserva y no estás obligado a darlo (artículos 2 y 7 de la Ley 25.326). Si nos das datos de otras personas de tu grupo familiar, hacelo con su conformidad.</p>

            <h3>Quién más los procesa</h3>
            <p>Los datos se guardan en el sistema de gestión de consultas de Compara Tu Obra Social y en servicios de alojamiento y mensajería que usamos para atenderte (por ejemplo, el servidor de la web y WhatsApp). Solo los usan para prestarnos ese servicio. Solo los compartimos con otros si una ley o un juez nos lo exige.</p>

            <h3>Cuánto tiempo los guardamos</h3>
            <p>Mientras haga falta para atender tu consulta y acompañarte en el cambio o el alta de la cobertura, y el tiempo que exigen las obligaciones legales. Si no seguimos adelante, podés pedirnos que los borremos.</p>

            <h3>Tus derechos</h3>
            <p>Podés pedir gratis acceder a tus datos, corregirlos, actualizarlos o que los borremos. Escribinos{email && <> a <a href={`mailto:${email}`}>{email}</a> o</>} por <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer">WhatsApp</a>. Respondemos los pedidos de acceso dentro de los 10 días corridos y los de corrección o borrado dentro de los 5 días hábiles, como fija la Ley 25.326.</p>
            <p>El titular de los datos personales tiene la facultad de ejercer el derecho de acceso a los mismos en forma gratuita a intervalos no inferiores a seis meses, salvo que se acredite un interés legítimo al efecto conforme lo establecido en el artículo 14, inciso 3 de la Ley N.º 25.326.</p>
            <p>La Agencia de Acceso a la Información Pública, en su carácter de Órgano de Control de la Ley N.º 25.326, tiene la atribución de atender las denuncias y reclamos que interpongan quienes resulten afectados en sus derechos por incumplimiento de las normas vigentes en materia de protección de datos personales.</p>

            <h3>Medición de visitas</h3>
            <p>Para saber qué páginas sirven, medimos las visitas de forma agregada con Google Analytics y guardamos en tu navegador, por 30 minutos, de qué red o campaña llegaste. Esa información no incluye tu nombre, tu teléfono ni lo que nos contás.</p>

            <h3>Registro de la base de datos</h3>
            <p>[completar: número de inscripción de la base de datos en el Registro Nacional de Bases de Datos de la Agencia de Acceso a la Información Pública, si corresponde].</p>

            <p><small>Última actualización: {ACTUALIZADA}.</small></p>
          </article>
        </div>
      </div>
    </main>
  );
}
