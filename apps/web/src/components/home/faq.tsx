import { ArrowUpRight, Plus } from 'lucide-react';
import { WhatsAppAction } from '@/components/whatsapp-action';
import { HOME_FAQS } from './faq-data';
const faqs = HOME_FAQS;
export function Faq() {
  return <><section className="faq-section section-pad" id="preguntas"><div className="container faq-layout"><div className="reveal"><h2>Preguntas frecuentes</h2><p className="section-lead">Si tenés otra pregunta, estamos para escucharte.</p><WhatsAppAction className="underlined-link" /></div><div className="faq-items reveal">{faqs.map(([question,answer])=><details key={question}><summary><span>{question}</span><Plus size={20} strokeWidth={1.6}/></summary><p>{answer}</p></details>)}</div></div></section><section className="final-cta"><div className="container final-cta-inner reveal"><div><h2>Encontrá una cobertura que se adapte a vos</h2><p>Contanos qué necesitás y te ayudamos a conocer las alternativas disponibles.</p></div><div className="final-actions"><a className="button button-light" href="#contacto">Quiero asesorarme <ArrowUpRight size={18}/></a><WhatsAppAction className="button button-whatsapp" message="Hola, quiero que me ayuden a encontrar una cobertura que se adapte a mí." /></div></div></section></>;
}
