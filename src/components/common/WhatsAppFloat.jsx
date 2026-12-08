import { MessageCircle } from 'lucide-react';
import { useSiteConfig } from '../../context/SiteConfigContext';

export default function WhatsAppFloat() {
  const { getWhatsAppUrl } = useSiteConfig();

  return (
    <a
      href={getWhatsAppUrl('Hello JOYFULL HITECH TRAVELS, I would like to enquire about a travel package.')}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with JOYFULL HITECH TRAVELS on WhatsApp"
      className="ring-pulse fixed right-5 bottom-5 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-whatsapp text-primary-foreground shadow-lg transition-transform hover:scale-110"
    >
      <MessageCircle className="h-6 w-6" />
    </a>
  );
}
