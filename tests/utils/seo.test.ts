import { describe, expect, it } from 'vitest';
import {
	STATIC_SITEMAP_PATHS,
	buildRobotsTxt,
	buildSitemapXml,
	buildSportsEventJsonLd,
	parseSiteUrl,
	serializeJsonLd
} from '#lib/utils/seo';

describe('parseSiteUrl', () => {
	it('keeps a bare https origin as it is', () => {
		expect(parseSiteUrl('https://www.behzubrohlava.sk')).toBe('https://www.behzubrohlava.sk');
	});

	it('drops a trailing slash and surrounding spaces', () => {
		expect(parseSiteUrl(' https://www.behzubrohlava.sk/ ')).toBe('https://www.behzubrohlava.sk');
	});

	it('treats an empty value as not set', () => {
		expect(parseSiteUrl(undefined)).toBeUndefined();
		expect(parseSiteUrl('')).toBeUndefined();
	});

	it('rejects an address without a protocol, with a path, or another scheme', () => {
		expect(() => parseSiteUrl('www.behzubrohlava.sk')).toThrow();
		expect(() => parseSiteUrl('https://www.behzubrohlava.sk/sk')).toThrow();
		expect(() => parseSiteUrl('ftp://www.behzubrohlava.sk')).toThrow();
	});
});

const origin = 'https://behzubrohlava.sk';

const edition = {
	year: 2027,
	editionNumber: 12,
	eventDate: new Date('2027-05-01T08:00:00.000Z'),
	registrationUrl: 'https://registracia.example/beh',
	registrationOpen: true
};

describe('buildSitemapXml', () => {
	it('lists every public page and each edition with absolute addresses', () => {
		const xml = buildSitemapXml(origin, [2026, 2025]);

		for (const path of STATIC_SITEMAP_PATHS) {
			expect(xml).toContain(`<loc>${origin}${path}</loc>`);
		}
		expect(xml).toContain(`<loc>${origin}/rocnik/2026</loc>`);
		expect(xml).toContain(`<loc>${origin}/rocnik/2025</loc>`);
	});

	it('lists the page of each route', () => {
		const xml = buildSitemapXml(origin, [2026], [3, 7]);

		expect(xml).toContain(`<loc>${origin}/trasy/3</loc>`);
		expect(xml).toContain(`<loc>${origin}/trasy/7</loc>`);
	});

	it('lists the V číslach page even before it has any blocks', () => {
		expect(buildSitemapXml(origin, [])).toContain(`<loc>${origin}/v-cislach</loc>`);
	});

	it('never lists the admin', () => {
		expect(buildSitemapXml(origin, [2026])).not.toContain('/admin');
	});
});

describe('buildRobotsTxt', () => {
	it('points crawlers to the sitemap on the same site', () => {
		expect(buildRobotsTxt(origin)).toContain(`Sitemap: ${origin}/sitemap.xml`);
	});
});

describe('buildSportsEventJsonLd', () => {
	it('describes the race with its date, place and an absolute image', () => {
		const jsonLd = buildSportsEventJsonLd(edition, origin, '/bg.jpg');

		expect(jsonLd).toMatchObject({
			'@type': 'SportsEvent',
			name: 'Beh Zubrohlava 2027',
			startDate: '2027-05-01T08:00:00.000Z',
			image: [`${origin}/bg.jpg`],
			location: { address: { addressLocality: 'Zubrohlava', addressCountry: 'SK' } }
		});
	});

	it('offers the registration only while it is open', () => {
		expect(buildSportsEventJsonLd(edition, origin, '/bg.jpg')).toHaveProperty('offers');
		expect(
			buildSportsEventJsonLd({ ...edition, registrationOpen: false }, origin, '/bg.jpg')
		).not.toHaveProperty('offers');
	});
});

describe('serializeJsonLd', () => {
	it('cannot close the surrounding script tag', () => {
		const json = serializeJsonLd({ name: '</script><script>alert(1)' });

		expect(json).not.toContain('<');
		expect(JSON.parse(json)).toEqual({ name: '</script><script>alert(1)' });
	});
});
