import { SITE_NAME } from '../constants';
import { formatEventDate } from './dateUtils';

// Where the race takes place; used in descriptions and in the structured data for Google
export const EVENT_LOCALITY = 'Zubrohlava';
export const EVENT_REGION = 'Orava';

// The address search engines should know the site by; PUBLIC_SITE_URL overrides it
export const PRODUCTION_SITE_URL = 'https://www.behzubrohlava.sk';
// vite dev's default address, used when PUBLIC_SITE_URL is not set on a developer's machine
export const DEV_SITE_URL = 'http://localhost:5173';

// Accepts only a bare origin, so a typo like a path or a missing https:// fails at startup, not in Google
export function parseSiteUrl(value: string | undefined): string | undefined {
	const trimmed = value?.trim();
	if (!trimmed) return undefined;

	let url: URL;
	try {
		url = new URL(trimmed);
	} catch {
		throw new Error(`PUBLIC_SITE_URL must be an absolute address like ${PRODUCTION_SITE_URL}`);
	}

	if (url.protocol !== 'https:' && url.protocol !== 'http:') {
		throw new Error('PUBLIC_SITE_URL must start with https:// or http://');
	}
	if (url.pathname !== '/' || url.search || url.hash) {
		throw new Error(`PUBLIC_SITE_URL must be the site address only, like ${PRODUCTION_SITE_URL}`);
	}

	// origin never ends with a slash, so paths can be appended as they are
	return url.origin;
}

// Public pages listed in the sitemap; edition and route pages are added from the database
export const STATIC_SITEMAP_PATHS = [
	'/',
	'/rocniky',
	'/propozicie',
	'/registracia',
	'/trasy',
	'/v-cislach',
	'/kontakt',
	'/o-nas'
] as const;

type EditionSummary = { year: number; editionNumber: number; eventDate: Date };

export function buildEditionDescription(edition: EditionSummary): string {
	return `${edition.editionNumber}. ročník bežeckých pretekov ${SITE_NAME} – ${formatEventDate(edition.eventDate)} v obci ${EVENT_LOCALITY} na Orave. Propozície, registrácia, trasy a výsledky.`;
}

export function buildSitemapXml(
	origin: string,
	editionYears: number[],
	courseIds: number[] = []
): string {
	const paths = [
		...STATIC_SITEMAP_PATHS,
		...editionYears.map((year) => `/rocnik/${year}`),
		...courseIds.map((id) => `/trasy/${id}`)
	];
	const urls = paths.map((path) => `\t<url><loc>${new URL(path, origin).href}</loc></url>`);

	return [
		'<?xml version="1.0" encoding="UTF-8"?>',
		'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
		...urls,
		'</urlset>',
		''
	].join('\n');
}

export function buildRobotsTxt(origin: string): string {
	return [
		'User-agent: *',
		'Allow: /',
		'',
		`Sitemap: ${new URL('/sitemap.xml', origin).href}`,
		''
	].join('\n');
}

type EventJsonLdInput = EditionSummary & {
	registrationUrl: string | null;
	registrationOpen: boolean;
};

// schema.org SportsEvent, so Google can show the race with its date and place in search results
export function buildSportsEventJsonLd(
	edition: EventJsonLdInput,
	origin: string,
	imageUrl: string
): Record<string, unknown> {
	const siteUrl = new URL('/', origin).href;

	return {
		'@context': 'https://schema.org',
		'@type': 'SportsEvent',
		name: `${SITE_NAME} ${edition.year}`,
		description: buildEditionDescription(edition),
		sport: 'Running',
		startDate: edition.eventDate.toISOString(),
		eventStatus: 'https://schema.org/EventScheduled',
		eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
		url: siteUrl,
		image: [new URL(imageUrl, origin).href],
		location: {
			'@type': 'Place',
			name: EVENT_LOCALITY,
			address: {
				'@type': 'PostalAddress',
				addressLocality: EVENT_LOCALITY,
				addressRegion: EVENT_REGION,
				addressCountry: 'SK'
			}
		},
		organizer: { '@type': 'Organization', name: SITE_NAME, url: siteUrl },
		// Only an open registration is offered; a closed one may not have opened yet, so it is not "sold out"
		...(edition.registrationOpen &&
			edition.registrationUrl && {
				offers: {
					'@type': 'Offer',
					url: edition.registrationUrl,
					availability: 'https://schema.org/InStock'
				}
			})
	};
}

// JSON goes into an inline <script>, so "<" is escaped to keep text like "</script>" from closing it
export function serializeJsonLd(data: Record<string, unknown>): string {
	return JSON.stringify(data).replace(/</g, '\\u003c');
}
