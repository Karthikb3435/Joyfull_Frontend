import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Compass, HeartHandshake, ShieldCheck } from 'lucide-react';
import { useSiteConfig } from '../../context/SiteConfigContext';
import SeoHead from '../../components/common/SeoHead';
import SectionHeader from '../../components/common/SectionHeader';
import aboutFallback from '../../assets/destinations/about.jpg';

export default function AboutPage() {
  const { settings, getWhatsAppUrl } = useSiteConfig();

  return (
    <>
      <SeoHead
        title="About Us"
        description={settings.aboutSection?.description}
        canonicalPath="/about"
      />

      <section className="lux-panel border-b border-gold-line py-16">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2">
          <div>
            <SectionHeader
              label={settings.aboutSection?.eyebrow || 'About Us'}
              title={settings.aboutSection?.heading || 'Travel Planning Made'}
              gold="More Personal"
            />
            <p className="text-sm leading-relaxed text-foreground/90 sm:text-base">
              {settings.aboutSection?.description}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/packages" className="btn-gold">
                Explore Packages <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href={getWhatsAppUrl('Hello JOYFULL HITECH TRAVELS, I would like to discuss a holiday plan.')}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline-gold"
              >
                Talk to Our Team
              </a>
            </div>
          </div>

          <div className="card-gold overflow-hidden">
            <img
              src={settings.aboutSection?.imageUrl || aboutFallback}
              alt="JOYFULL HITECH TRAVELS"
              className="h-80 w-full object-cover sm:h-96"
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="card-gold p-7">
            <span className="icon-ring mb-4">
              <Compass className="h-6 w-6 text-primary" />
            </span>
            <p className="eyebrow">Our Mission</p>
            <h2 className="mt-2 text-2xl font-medium">Crafted Around Every Traveller</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {settings.aboutSection?.mission ||
                'To craft seamless, transparent, and memorable journeys tailored around each traveller’s comfort, budget, and dreams.'}
            </p>
          </div>

          <div className="card-gold p-7">
            <span className="icon-ring mb-4">
              <HeartHandshake className="h-6 w-6 text-primary" />
            </span>
            <p className="eyebrow">Our Vision</p>
            <h2 className="mt-2 text-2xl font-medium">Trusted Across Borders</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {settings.aboutSection?.vision ||
                'To be India’s most trusted travel partner for domestic holidays, international escapes, corporate travel, and sacred pilgrimages.'}
            </p>
          </div>
        </div>

        <div className="mt-14">
          <SectionHeader label="Why Choose Us" title="The JOYFULL" gold="Difference" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {(settings.whyChooseUs?.length
              ? settings.whyChooseUs
              : [
                  { title: 'Personalised Travel Planning', description: 'Tailored suggestions based on your travel needs.' },
                  { title: 'Domestic & International Assistance', description: 'Support for a wide range of destinations.' },
                  { title: 'Convenient Flight & Hotel Enquiries', description: 'Get assistance with flights and accommodation options.' },
                  { title: 'Friendly Travel Support', description: "We're here to help you throughout your planning process." },
                ]
            ).map((item) => (
              <div key={item.title} className="card-gold p-6">
                <CheckCircle2 className="h-6 w-6 text-primary" />
                <h3 className="mt-3 font-sans text-base font-semibold">{item.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{item.description}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="card-gold mt-14 flex flex-col items-center justify-between gap-6 p-8 text-center md:flex-row md:text-left">
          <div className="flex items-center gap-4">
            <span className="icon-ring shrink-0">
              <ShieldCheck className="h-6 w-6 text-primary" />
            </span>
            <div>
              <h3 className="text-xl font-medium">Ready to plan your next trip?</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Reach us at {settings.phoneDisplay} or {settings.email} for personalised recommendations.
              </p>
            </div>
          </div>
          <Link to="/#contact" className="btn-gold shrink-0">
            Send an Enquiry <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
