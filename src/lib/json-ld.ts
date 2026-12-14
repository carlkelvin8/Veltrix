// Structured data (JSON-LD) helpers. Kept free of "@/" imports so the unit tests can load them.

/** Serialises JSON-LD safely for a <script> tag (a "<" in the data cannot close the tag). */
export function jsonLd(data: unknown) {
  // "\\u003c" is the six characters <: JSON parsers read it back as "<".
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}

type CaseStudy = {
  slug: string;
  title: string;
  category: string;
  summary: string;
  year: string;
  stack: string[];
};

/**
 * A case study as a CreativeWork made by the studio, plus the breadcrumb trail Home > project that
 * search results can show instead of the bare URL. The studio is named here as well as linked to
 * the home page's #org node, because search engines don't follow @id links across pages. There is
 * no Work crumb: the work list is a section of the home page (/#work), and fragments are dropped.
 */
export function caseStudySchema(project: CaseStudy, siteUrl: string, siteName: string) {
  const base = siteUrl.replace(/\/+$/, "");
  const url = `${base}/work/${project.slug}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CreativeWork",
        "@id": `${url}#work`,
        url,
        name: project.title,
        description: project.summary,
        genre: project.category,
        dateCreated: project.year,
        keywords: project.stack,
        creator: { "@type": "Organization", "@id": `${base}/#org`, name: siteName, url: `${base}/` },
        isPartOf: { "@id": `${base}/#website` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${base}/` },
          { "@type": "ListItem", position: 2, name: project.title, item: url },
        ],
      },
    ],
  };
}
