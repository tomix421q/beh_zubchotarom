import { describe, expect, it } from 'vitest';
import { getHeroCta } from '#lib/utils/front/heroCta';

const edition = {
	eventDate: new Date('2027-03-11T08:00:00Z'),
	isCurrent: true,
	registrationOpen: true,
	resultsUrl: 'https://example.com/results'
};

describe('getHeroCta', () => {
	it('offers registration for the current edition before and on the event day', () => {
		expect(getHeroCta(edition, new Date('2027-03-01T12:00:00Z'))?.href).toBe('/registracia');
		expect(getHeroCta(edition, new Date('2027-03-11T20:00:00Z'))?.href).toBe('/registracia');
	});

	it('offers nothing when registration is closed', () => {
		const closed = { ...edition, registrationOpen: false };

		expect(getHeroCta(closed, new Date('2027-03-01T12:00:00Z'))).toBeNull();
	});

	it('never offers registration for an older edition', () => {
		const old = { ...edition, isCurrent: false };

		expect(getHeroCta(old, new Date('2027-03-01T12:00:00Z'))).toBeNull();
	});

	it('links the results in a new tab from the day after the event', () => {
		expect(getHeroCta(edition, new Date('2027-03-12T12:00:00Z'))).toEqual({
			label: 'Výsledky',
			href: 'https://example.com/results',
			newTab: true
		});
	});

	it('offers nothing after the event when there are no results yet', () => {
		const noResults = { ...edition, resultsUrl: null };

		expect(getHeroCta(noResults, new Date('2027-03-12T12:00:00Z'))).toBeNull();
	});
});
