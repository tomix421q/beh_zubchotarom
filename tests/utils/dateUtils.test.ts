import { describe, expect, it } from 'vitest';
import {
	formatBratislavaDateTime,
	getCountdown,
	getEventStatus,
	parseBratislavaDateTime
} from '#lib/utils/dateUtils';

describe('getCountdown', () => {
	it('splits the remaining time into days, hours, minutes and seconds', () => {
		const now = new Date('2027-01-01T00:00:00Z');
		const event = new Date(now.getTime() + ((97 * 24 + 19) * 60 + 18) * 60_000 + 52_000);

		expect(getCountdown(event, now)).toEqual({ days: 97, hours: 19, minutes: 18, seconds: 52 });
	});

	it('never goes below zero once the event has started', () => {
		const event = new Date('2027-01-01T00:00:00Z');
		const now = new Date('2027-01-02T00:00:00Z');

		expect(getCountdown(event, now)).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 0 });
	});
});

describe('getEventStatus', () => {
	const event = new Date('2027-03-11T08:00:00Z');

	it('is upcoming the day before', () => {
		expect(getEventStatus(event, new Date('2027-03-10T12:00:00Z'))).toBe('upcoming');
	});

	it('is today on the event day, even after the start', () => {
		expect(getEventStatus(event, new Date('2027-03-11T20:00:00Z'))).toBe('today');
	});

	it('is past from the next day', () => {
		expect(getEventStatus(event, new Date('2027-03-12T12:00:00Z'))).toBe('past');
	});
});

describe('Bratislava date time', () => {
	it('reads winter time as UTC+1 and summer time as UTC+2', () => {
		expect(parseBratislavaDateTime('2026-01-15T10:00').toISOString()).toBe(
			'2026-01-15T09:00:00.000Z'
		);
		expect(parseBratislavaDateTime('2026-06-13T10:00').toISOString()).toBe(
			'2026-06-13T08:00:00.000Z'
		);
	});

	it('round-trips through the datetime-local format', () => {
		const value = '2026-06-13T10:00';

		expect(formatBratislavaDateTime(parseBratislavaDateTime(value))).toBe(value);
	});

	it('returns an invalid date for garbage', () => {
		expect(Number.isNaN(parseBratislavaDateTime('nope').getTime())).toBe(true);
	});
});
