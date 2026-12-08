import { useEffect } from 'react';

export default function SeoHead({ title, description, canonicalPath = '/' }) {
  useEffect(() => {
    const fullTitle = title
      ? `${title} | JOYFULL HITECH TRAVELS`
      : 'JOYFULL HITECH TRAVELS | Tour Packages, Flights & Hotels';
    document.title = fullTitle;

    if (description) {
      let metaDesc = document.querySelector('meta[name="description"]');
      if (!metaDesc) {
        metaDesc = document.createElement('meta');
        metaDesc.name = 'description';
        document.head.appendChild(metaDesc);
      }
      metaDesc.setAttribute('content', description);
    }

    let linkCanonical = document.querySelector('link[rel="canonical"]');
    if (!linkCanonical) {
      linkCanonical = document.createElement('link');
      linkCanonical.rel = 'canonical';
      document.head.appendChild(linkCanonical);
    }
    linkCanonical.setAttribute('href', `${window.location.origin}${canonicalPath}`);
  }, [title, description, canonicalPath]);

  return null;
}
