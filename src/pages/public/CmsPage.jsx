import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../../services/api';
import SeoHead from '../../components/common/SeoHead';
import { ErrorState } from '../../components/common/States';

export default function CmsPage() {
  const { slug } = useParams();
  const [page, setPage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    api
      .get(`/site-config/pages/${slug}`)
      .then((res) => setPage(res.data?.data))
      .catch((err) => setError(err?.response?.data?.message || 'Page not found'))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16">
        <div className="card-gold h-64 animate-pulse bg-surface/60" />
      </div>
    );
  }

  if (error || !page) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20">
        <ErrorState message={error || 'Page not found'} />
      </div>
    );
  }

  return (
    <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <SeoHead
        title={page.seo?.metaTitle || page.title}
        description={page.seo?.metaDescription || page.subtitle}
        canonicalPath={`/pages/${page.slug}`}
      />
      <div className="card-gold space-y-6 p-8">
        <div>
          <p className="eyebrow">{page.subtitle || 'Information'}</p>
          <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">{page.title}</h1>
          <div className="gold-hairline mt-4 max-w-[12rem]" />
        </div>

        <div className="space-y-4 text-sm leading-relaxed text-foreground/90 whitespace-pre-line sm:text-base">
          {page.content}
        </div>

        {page.sections?.map((sec, idx) => (
          <div key={idx} className="border-t border-gold-line/40 pt-5">
            <h2 className="text-xl font-medium text-primary">{sec.heading}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{sec.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
