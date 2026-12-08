import { mkdirSync, writeFileSync } from 'node:fs';

const dist = new URL('../dist/', import.meta.url);
const siteUrl = String(process.env.VITE_SITE_URL || '').replace(/\/+$/, '');

mkdirSync(dist, { recursive: true });

const robots = siteUrl
    ? `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`
    : `User-agent: *\nAllow: /\n`;

writeFileSync(new URL('robots.txt', dist), robots);

if (siteUrl) {
    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${siteUrl}/</loc><changefreq>weekly</changefreq><priority>1.0</priority></url>
</urlset>
`;
    writeFileSync(new URL('sitemap.xml', dist), sitemap);
}
