import { Helmet } from 'react-helmet-async';

interface SEOProps {
  title: string;
  description: string;
  url?: string;
  type?: 'website' | 'article' | 'profile' | 'product' | 'music.song' | 'music.album';
  image?: string;
  schema?: Record<string, any> | Record<string, any>[];
}

export default function SEO({ title, description, url, type = 'website', image, schema }: SEOProps) {
  const siteUrl = 'https://michaelbakare.com'; // Use a realistic domain for the final product, or the run.app URL.
  const fullUrl = url ? `${siteUrl}${url}` : siteUrl;
  const imageUrl = image || `${siteUrl}/assets/aistudio/Polished_Corporate_Portrait_01f31753.png`; // Fallback image

  // Always include the Person schema for Dr. Micheal Adeleke Bakare on every page as the publisher
  const baseSchema = {
    "@context": "https://schema.org",
    "@type": "Person",
    "name": "Micheal Adeleke Bakare",
    "alternateName": "Michael Bakare",
    "honorificPrefix": "Dr.",
    "honorificSuffix": "Ph.D.",
    "url": siteUrl,
    "image": imageUrl,
    "jobTitle": ["Music Educator", "Musicologist", "Composer", "Choral Director", "Afro-Classic Pianist"],
    "affiliation": [
      {
        "@type": "CollegeOrUniversity",
        "name": "University of Lagos",
        "department": "Department of Music and Sound Production"
      },
      {
        "@type": "EducationalOrganization",
        "name": "Meadow Hall College of Education"
      }
    ],
    "sameAs": [
      "https://scholar.google.com/citations?user=nTSKdToAAAAJ&hl=en&citsig=AKLELW9ODPfIuDgr4qTZEROp0OI1",
      "https://www.researchgate.net/profile/Micheal-Bakare-3",
      "https://orcid.org/0009-0002-5686-4353"
    ]
  };

  const schemas = schema ? (Array.isArray(schema) ? [baseSchema, ...schema] : [baseSchema, schema]) : [baseSchema];

  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={fullUrl} />

      <meta property="og:url" content={fullUrl} />
      <meta property="og:type" content={type} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={imageUrl} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={imageUrl} />
      
      {/* Ensure responsive meta is there */}
      <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=5" />

      {schemas.map((s, idx) => (
        <script key={idx} type="application/ld+json">
          {JSON.stringify(s)}
        </script>
      ))}
    </Helmet>
  );
}
