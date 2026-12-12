import type { Route } from './+types/home';
import { seo, siteOriginFrom } from '@/lib/seo';
import { FIRM_NAME, SHARE_IMAGE_URL } from '@/constants/brand';
import { businessSchema, websiteSchema } from '@/lib/schema';
import { Hero } from '@/components/home/hero';
import { Aportes } from '@/components/home/aportes';
import { Comparacion } from '@/components/home/comparacion';
import { Situaciones } from '@/components/home/situaciones';
import { Proceso } from '@/components/home/proceso';
import { Movimiento } from '@/components/home/movimiento';
import { ContactForm } from '@/components/home/contact-form';
import { Faq } from '@/components/home/faq';
import { HOME_META } from '@/lib/paginas-meta';

export function meta({ matches, location }: Route.MetaArgs) {
  const origin = siteOriginFrom(matches);
  return seo({ matches, location }, {
    title: `${HOME_META.title} | ${FIRM_NAME}`,
    description: HOME_META.description,
    image: SHARE_IMAGE_URL,
    jsonLd: [businessSchema(origin), websiteSchema(origin)],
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
