import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { Plugin, ResolvedConfig } from 'vite';
import { PROJECTS, type Project } from '../src/lib/projects';

// The site is a single-page app, so without this every /work/<slug> URL serves the home page's HTML.
// Crawlers and link unfurlers (LinkedIn, Slack) don't run JavaScript, so they would only ever see the
// home page's title and description. After the build, this writes dist/work/<slug>/index.html for each
// case study: the same app shell with that case study's title, description, canonical URL, Open Graph
// tags, structured data and a readable fallback. Vercel serves these files before the SPA rewrite.

const SITE_URL = 'https://www.nikhannay.com';

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// The description opens with a "Role · Company · Area" byline; the summary is the first paragraph after it
const splitDescription = (project: Project) => {
  const [byline, ...paragraphs] = project.description.split('\n\n').map((p) => p.trim()).filter(Boolean);
  return { byline, paragraphs };
};

const truncate = (s: string, max = 155) => {
  if (s.length <= max) return s;
  const cut = s.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:.\s]+$/, '')}…`;
};

const replaceOnce = (html: string, pattern: RegExp, replacement: string, label: string) => {
  if (!pattern.test(html)) throw new Error(`prerender-case-studies: couldn't find ${label} in index.html`);
  return html.replace(pattern, () => replacement);
};

const renderPage = (shell: string, project: Project) => {
  const url = `${SITE_URL}/work/${project.slug}`;
  const title = `${project.title} • Nik Hannay`;
  const { byline, paragraphs } = splitDescription(project);
  const summary = truncate(project.summary ?? paragraphs[0] ?? byline);
  const image = `${SITE_URL}/og/${project.slug}.jpg`;

  const t = escapeHtml(title);
  const d = escapeHtml(summary);

  let html = shell;
  html = replaceOnce(html, /<title>[^<]*<\/title>/, `<title>${t}</title>`, '<title>');
  html = replaceOnce(html, /<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${d}" />`, 'meta description');
  html = replaceOnce(html, /<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${url}" />`, 'canonical link');
  html = replaceOnce(html, /<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${t}" />`, 'og:title');
  html = replaceOnce(html, /<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${d}" />`, 'og:description');
  html = replaceOnce(html, /<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${url}" />`, 'og:url');
  html = replaceOnce(html, /<meta property="og:type" content="[^"]*" \/>/, `<meta property="og:type" content="article" />`, 'og:type');
  html = replaceOnce(html, /<meta name="twitter:title" content="[^"]*" \/>/, `<meta name="twitter:title" content="${t}" />`, 'twitter:title');
  html = replaceOnce(html, /<meta name="twitter:description" content="[^"]*" \/>/, `<meta name="twitter:description" content="${d}" />`, 'twitter:description');
  // Each case study unfurls with its own 1200x630 cover (public/og/<slug>.jpg) instead of the home page card
  html = replaceOnce(html, /<meta property="og:image" content="[^"]*" \/>/, `<meta property="og:image" content="${image}" />`, 'og:image');
  html = replaceOnce(html, /<meta property="og:image:alt" content="[^"]*" \/>/, `<meta property="og:image:alt" content="${escapeHtml(project.title)}" />`, 'og:image:alt');
  html = replaceOnce(html, /<meta name="twitter:image" content="[^"]*" \/>/, `<meta name="twitter:image" content="${image}" />`, 'twitter:image');

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: project.title,
    headline: project.title,
    description: summary,
    url,
    image,
    keywords: project.tags.join(', '),
    author: { '@type': 'Person', name: 'Nik Hannay', url: SITE_URL },
  };
  html = replaceOnce(
    html,
    /<\/head>/,
    `  <script type="application/ld+json">${JSON.stringify(structuredData).replace(/</g, '\\u003c')}</script>\n  </head>`,
    '</head>',
  );

  const sections = project.details
    .map((detail) => `      <h2>${escapeHtml(detail.title)}</h2>\n      <p>${escapeHtml(detail.content)}</p>`)
    .join('\n');
  const fallback = [
    '<noscript>',
    `      <p><a href="/">Nik Hannay • Design Leader · Head of Design Systems, NAB</a></p>`,
    `      <h1>${escapeHtml(project.title)}</h1>`,
    `      <p>${escapeHtml(byline)}</p>`,
    ...paragraphs.map((p) => `      <p>${escapeHtml(p)}</p>`),
    sections,
    `      <p><a href="/#work">More work</a> · <a href="mailto:nikhannay@gmail.com">nikhannay@gmail.com</a></p>`,
    '    </noscript>',
  ].join('\n');
  html = replaceOnce(html, /<noscript>[\s\S]*?<\/noscript>/, fallback, '<noscript> fallback');

  return html;
};

export const prerenderCaseStudies = (): Plugin => {
  let config: ResolvedConfig;
  return {
    name: 'prerender-case-studies',
    apply: 'build',
    configResolved(resolved) {
      config = resolved;
    },
    async closeBundle() {
      const outDir = path.resolve(config.root, config.build.outDir);
      const shell = await readFile(path.join(outDir, 'index.html'), 'utf8');
      for (const project of PROJECTS) {
        const dir = path.join(outDir, 'work', project.slug);
        await mkdir(dir, { recursive: true });
        await writeFile(path.join(dir, 'index.html'), renderPage(shell, project));
      }
      config.logger.info(`prerender-case-studies: wrote ${PROJECTS.length} case study pages`);
    },
  };
};
