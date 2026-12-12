import { MessageCircle } from 'lucide-react';
import { WHATSAPP_DEFAULT_MESSAGE, whatsappUrl } from '@/constants/brand';

/**
 * Botón de WhatsApp de todo el sitio. El número se configura en constants/brand.ts.
 * Mientras no haya número, lleva al formulario (#contacto), igual que antes.
 * `message` permite que cada artículo mande un mensaje precargado propio.
 */
export function WhatsAppAction({ className = '', label = 'Consultar por WhatsApp', message = WHATSAPP_DEFAULT_MESSAGE, ubicacion }: { className?: string; label?: string; message?: string; /** Dónde está el botón, para el evento click_whatsapp (T-7). */ ubicacion?: string }) {
  const link = whatsappUrl(message);
  const available = link.startsWith('https://');
  return <a className={className} href={available ? link : '#contacto'} target={available ? '_blank' : undefined} rel={available ? 'noopener noreferrer' : undefined} aria-label={available ? label : `${label}. Por ahora, completá el formulario de contacto.`} data-ubicacion={ubicacion}><MessageCircle size={18} strokeWidth={1.8} aria-hidden="true" /><span>{label}</span></a>;
}
