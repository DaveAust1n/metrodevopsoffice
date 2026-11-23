import { mkdir, copyFile, cp, readFile, writeFile } from 'node:fs/promises';

const origin = 'https://www.metrodevops.com.ng';
const contact = 'https://wa.me/2349163197774';
const pages = JSON.parse(await readFile('business-pages.json', 'utf8'));
const escape = value => value.replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character]);
const href = page => '/' + page.slug + '/';
const links = items => '<ul class="business-links">' + items.map(page =>
  '<li><a href="' + href(page) + '">' + escape(page.label) + '<span aria-hidden="true">↗</span></a></li>',
).join('') + '</ul>';

await mkdir('dist', { recursive: true });
await cp('public', 'dist', { recursive: true });
for (const path of ['styles.css', 'portfolio.js', 'manifest.json', 'seed.json']) {
  await copyFile(path, 'dist/' + path);
}
const home = (await readFile('index.html', 'utf8'))
  .replace('noindex,nofollow', 'index,follow')
  .replace('<!-- business-service-links -->', links(pages.slice(0, 7)))
  .replace('<!-- business-question-links -->', links(pages.slice(7)));
await writeFile('dist/index.html', home);

for (const page of pages) {
  const path = href(page);
  const canonical = origin + path;
  const title = escape(page.title) + ' | MetroDEVOPS';
  const description = escape(page.description);
  const related = page.related.map(slug => {
    const match = pages.find(item => item.slug === slug);
    if (!match) throw new Error('Unknown related page: ' + slug);
    return match;
  });
  const message = encodeURIComponent('Hi MetroDEVOPS, I’d like to discuss ' + page.label.toLowerCase() + ' for my business.');
  await mkdir('dist' + path, { recursive: true });
  await writeFile('dist' + path + 'index.html', `<!doctype html>
<html lang="en-NG">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${canonical}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${canonical}">
<meta property="og:type" content="website">
<link rel="stylesheet" href="/styles.css">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet">
</head>
<body class="business-page">
<header class="site-header"><div class="nav-shell"><a href="/" class="brand" aria-label="MetroDEVOPS home"><span class="brand-mark">M<span>.</span></span><span class="brand-name">Metro<span>DEVOPS</span></span></a><nav class="business-nav" aria-label="Main navigation"><a href="/#services">Services</a><a href="/#work">Our work</a><a href="/#contact">Contact</a></nav></div></header>
<main>
<section class="business-hero"><div class="section-shell"><h1>${escape(page.title)}</h1><p>${escape(page.intro)}</p><a class="button button-light" href="${contact}?text=${message}">Discuss your project on WhatsApp</a></div></section>
<div class="section-shell business-content">${page.sections.map(([question, answer]) => '<section><h2>' + escape(question) + '</h2><p>' + escape(answer) + '</p></section>').join('')}</div>
<section class="section-shell business-related"><h2>Explore related services and guides</h2>${links(related)}</section>
</main>
<footer class="site-footer"><div class="section-shell footer-bottom"><a href="/">MetroDEVOPS</a><a href="/#services">All business services</a><a href="/#contact">Start a project</a></div></footer>
</body>
</html>
`);
}

const urls = ['/', ...pages.map(href)];
await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(path => '  <url><loc>' + origin + path + '</loc></url>').join('\n')}
</urlset>
`);
console.log('Built ' + urls.length + ' indexable agency pages.');
