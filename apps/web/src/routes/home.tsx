import type { Route } from './+types/home';
import { seo, siteOriginFrom } from '@/lib/seo';
import { FIRM_NAME, SHARE_IMAGE_URL } from '@/constants/brand';
import { businessSchema, faqSchema, websiteSchema } from '@/lib/schema';
import { HOME_FAQS } from '@/components/home/faq-data';
import { Hero } from '@/components/home/hero';
import { Aportes } from '@/components/home/aportes';
import { Comparacion } from '@/components/home/comparacion';
import { Situaciones } from '@/components/home/situaciones';
import { Proceso } from '@/components/home/proceso';
import { Movimiento } from '@/components/home/movimiento';
import { ContactForm } from '@/components/home/contact-form';
import { Faq } from '@/components/home/faq';

export function meta({ matches, location }: Route.MetaArgs) {
  const origin = siteOriginFrom(matches);
  return seo({ matches, location }, {
    title: `Comparar prepagas en CABA y GBA | ${FIRM_NAME}`,
    description: 'Compará prepagas y obras sociales en CABA y GBA con un asesor. Derivá tus aportes, sumá a tu familia y elegí tu plan. Consultá por WhatsApp.',
    image: SHARE_IMAGE_URL,
    jsonLd: [
      businessSchema(origin),
      websiteSchema(origin),
      // Solo las preguntas con respuesta completa (la del costo todavía dice «próximamente»).
      faqSchema(HOME_FAQS.filter(([, a]) => !a.includes('próximamente')).map(([q, a]) => ({ q, a }))),
    ],
  });
}
export default function HomePage() {
  return (
    <>
      <Movimiento />
      <Hero />
      <Aportes />
      <Comparacion />
      <Situaciones />
      <Proceso />
      <ContactForm />
      <Faq />
    </>
  );
}
