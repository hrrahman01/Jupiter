import { cpSync, lstatSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = join(root, 'dist');
const siteName = 'Jupiter Consultancy';
const preview = Boolean(process.env.CONTEXT && process.env.CONTEXT !== 'production');

const configuredUrl = process.argv[2] || process.env.SITE_URL || process.env.URL;
let siteUrl;
try {
	const url = new URL(configuredUrl);
	if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
		throw new Error('Expected an HTTPS origin');
	}
	siteUrl = url.origin;
} catch {
	console.error('Set the production HTTPS origin with Netlify URL, SITE_URL, or a build command argument.');
	process.exit(1);
}

function escapeHtml(value) {
	return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function plainText(value) {
	return value.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()
		.replace(/&(amp|quot|lt|gt|#39);/g, (_, entity) => ({
			amp: '&', quot: '"', lt: '<', gt: '>', '#39': "'",
		})[entity]);
}

function pageUrl(file) {
	return new URL(file === 'index.html' ? '/' : file, siteUrl).href;
}

const pages = readdirSync(root, { withFileTypes: true })
	.filter(entry => entry.isFile() && entry.name.endsWith('.html'))
	.map(entry => {
		const file = entry.name;
		const html = readFileSync(join(root, file), 'utf8');
		const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
		const description = html.match(/<meta\s+name="description"\s+content="([^"]+)"/)?.[1];
		if (!title || !description) throw new Error(`Missing title or description in ${file}`);
		return {
			file,
			html,
			url: pageUrl(file),
			title: plainText(title),
			description: plainText(description),
			indexable: !/<meta\s+name="robots"\s+content="[^"]*\bnoindex\b/i.test(html),
		};
	});

const businessId = `${siteUrl}/#business`;
const logo = `${siteUrl}/assets/images/jupiter-consultancy-logo.png`;
const image = `${siteUrl}/assets/images/office-web.jpg`;

function structuredData(page) {
	if (page.file === 'index.html') {
		return [
			{
				'@type': 'LocalBusiness',
				'@id': businessId,
				name: siteName,
				url: page.url,
				logo,
				description: page.description,
				address: {
					'@type': 'PostalAddress',
					streetAddress: 'Office No. 608, 6th Floor, iThum Tower, Sector 62',
					addressLocality: 'Noida',
					addressRegion: 'Uttar Pradesh',
					addressCountry: 'IN',
				},
			},
			{
				'@type': 'WebSite',
				'@id': `${siteUrl}/#website`,
				name: siteName,
				url: page.url,
				publisher: { '@id': businessId },
			},
		];
	}

	const entries = [];
	const breadcrumb = page.html.match(/<nav\b[^>]*class="pageTrail"[^>]*>([\s\S]*?)<\/nav>/)?.[1];
	if (breadcrumb) {
		const items = Array.from(breadcrumb.matchAll(/<li(?:\s[^>]*)?>([\s\S]*?)<\/li>/g), ([, item], index) => {
			const link = item.match(/href="([^"]+)"/)?.[1];
			return {
				'@type': 'ListItem',
				position: index + 1,
				name: plainText(item),
				item: link ? pageUrl(link) : page.url,
			};
		});
		if (items.length >= 2) entries.push({ '@type': 'BreadcrumbList', itemListElement: items });
	}
	if (/^service-\d+\.html$/.test(page.file)) {
		const heading = page.html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1];
		if (!heading) throw new Error(`Missing service heading in ${page.file}`);
		entries.push({
			'@type': 'Service',
			name: plainText(heading),
			description: page.description,
			url: page.url,
			provider: { '@id': businessId, name: siteName },
		});
	}
	return entries;
}

const previousOutput = lstatSync(output, { throwIfNoEntry: false });
if (previousOutput) {
	if (!previousOutput.isDirectory() || previousOutput.isSymbolicLink() ||
		!lstatSync(join(output, '.jupiter-build'), { throwIfNoEntry: false })?.isFile()) {
		throw new Error(`Expected a generated build directory at ${output}`);
	}
	rmSync(output, { recursive: true });
}
mkdirSync(output);
writeFileSync(join(output, '.jupiter-build'), '');
cpSync(join(root, 'assets'), join(output, 'assets'), { recursive: true });

for (const page of pages) {
	const tags = [
		'<link rel="preconnect" href="https://fonts.googleapis.com" />',
		'<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />',
	];
	if (page.indexable) {
		tags.push(
			`<link rel="canonical" href="${escapeHtml(page.url)}" />`,
			`<meta property="og:type" content="website" />`,
			`<meta property="og:site_name" content="${siteName}" />`,
			`<meta property="og:locale" content="en_IN" />`,
			`<meta property="og:url" content="${escapeHtml(page.url)}" />`,
			`<meta property="og:title" content="${escapeHtml(page.title)}" />`,
			`<meta property="og:description" content="${escapeHtml(page.description)}" />`,
			`<meta property="og:image" content="${escapeHtml(image)}" />`,
			'<meta property="og:image:alt" content="Contemporary office interior" />',
			'<meta name="twitter:card" content="summary_large_image" />',
		);
		const entries = structuredData(page);
		if (entries.length) {
			const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': entries }, null, 2)
				.replaceAll('<', '\\u003c');
			tags.push(`<script type="application/ld+json">\n${json}\n</script>`);
		}
	}
	const html = page.html
		.replace(/href="(?:\.\/)?index\.html(?=["#?])/g, 'href="/')
		.replace(/<link\b[^>]*rel="shortcut icon"[^>]*>/g, '<link rel="icon" href="/assets/images/jupiter-consultancy-logo.png" type="image/png" sizes="1254x1254" />')
		.replace(/(\r?\n)(\s*)<title>/, (_, newline, indent) => newline + indent + tags.join(newline + indent) + newline + indent + '<title>');
	writeFileSync(join(output, page.file), html);
}

const redirects = ['/index.html / 301!'];
for (const { file } of pages) {
	if (file === 'index.html') continue;
	const path = file.slice(0, -'.html'.length);
	redirects.push(`/${path} /${file} 301!`, `/${path}/ /${file} 301!`);
}
writeFileSync(join(output, '_redirects'), redirects.join('\n') + '\n');

const robots = 'User-agent: *\nAllow: /\n';
if (preview) {
	writeFileSync(join(output, '_headers'), '/*\n  X-Robots-Tag: noindex\n');
	writeFileSync(join(output, 'robots.txt'), robots);
} else {
	const indexable = pages.filter(page => page.indexable);
	const entries = indexable.map(page => `  <url><loc>${escapeHtml(page.url)}</loc></url>`);
	writeFileSync(join(output, 'sitemap.xml'), [
		'<?xml version="1.0" encoding="UTF-8"?>',
		'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
		...entries,
		'</urlset>',
		'',
	].join('\n'));
	writeFileSync(join(output, 'robots.txt'), `${robots}\nSitemap: ${siteUrl}/sitemap.xml\n`);
}

console.log(`Built ${pages.length} pages for ${siteUrl} (${preview ? 'preview' : 'production'}).`);
