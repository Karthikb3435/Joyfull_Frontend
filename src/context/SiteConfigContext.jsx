import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api from '../services/api';

const DEFAULT_SETTINGS = {
  companyName: 'JOYFULL HITECH TRAVELS',
  tagline: 'DREAM - PLAN - TRAVEL',
  phoneDisplay: '+91 96763 17919',
  phoneTel: '+919676317919',
  whatsappNumber: '919676317919',
  email: 'hitechtravelagency@yahoo.com',
  address: 'Enquiries welcome across India',
  heroEyebrow: 'Explore • Experience • Create Memories',
  heroHeadingLine1: 'Your Journey.',
  heroHeadingLine2: 'Your Story.',
  heroHeadingHighlight: 'Our Expertise.',
  heroDescription:
    'Discover extraordinary destinations with thoughtfully planned holidays, convenient flight bookings, and comfortable stays. Let JOYFULL HITECH TRAVELS help you plan your next journey.',
  aboutSection: {
    eyebrow: 'About Us',
    heading: 'Travel Planning Made More Personal',
    description:
      'At JOYFULL HITECH TRAVELS, we help travellers explore domestic and international destinations, enquire about flights, and find hotel options for their journeys.',
    mission:
      'To craft seamless, transparent, and memorable journeys tailored around each traveller’s comfort, budget, and dreams.',
    vision:
      'To be India’s most trusted travel partner for domestic holidays, international escapes, and sacred pilgrimages.',
  },
  whyChooseUs: [],
  services: [],
  howWeWork: [],
  taxRatePercent: 5,
  currency: 'INR',
};

const SiteConfigContext = createContext(null);

export function SiteConfigProvider({ children }) {
  const [config, setConfig] = useState({
    settings: DEFAULT_SETTINGS,
    banners: [],
    testimonials: [],
    faqs: [],
    categories: [],
    loading: true,
  });

  useEffect(() => {
    let active = true;
    api
      .get('/site-config')
      .then((res) => {
        if (!active) return;
        const payload = res.data?.data || {};
        setConfig({
          settings: { ...DEFAULT_SETTINGS, ...(payload.settings || {}) },
          banners: payload.banners || [],
          testimonials: payload.testimonials || [],
          faqs: payload.faqs || [],
          categories: payload.categories || [],
          loading: false,
        });
      })
      .catch(() => {
        if (!active) return;
        setConfig((prev) => ({ ...prev, loading: false }));
      });
    return () => {
      active = false;
    };
  }, []);

  const value = useMemo(() => {
    const whatsappDigits = String(config.settings.whatsappNumber || '919676317919').replace(/\D/g, '');
    const getWhatsAppUrl = (message = 'Hello JOYFULL HITECH TRAVELS, I would like to plan a trip.') => {
      return `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(message)}`;
    };

    return {
      ...config,
      getWhatsAppUrl,
    };
  }, [config]);

  return <SiteConfigContext.Provider value={value}>{children}</SiteConfigContext.Provider>;
}

export function useSiteConfig() {
  const ctx = useContext(SiteConfigContext);
  if (!ctx) throw new Error('useSiteConfig must be used inside SiteConfigProvider');
  return ctx;
}
