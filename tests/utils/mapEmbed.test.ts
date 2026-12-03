import { describe, expect, it } from 'vitest';
import { parseMapEmbedUrl } from '#lib/utils/mapEmbed';

describe('parseMapEmbedUrl', () => {
	it('accepts a Google embed address', () => {
		const url = 'https://www.google.com/maps/embed?pb=abc';

		expect(parseMapEmbedUrl(url)).toBe(url);
	});

	it('takes the src out of a pasted iframe snippet', () => {
		const snippet = '<iframe width="1" src="https://mapy.com/s/abcdef" frameborder="0"></iframe>';

		expect(parseMapEmbedUrl(snippet)).toBe('https://mapy.com/s/abcdef');
	});

	it('rejects other sites, plain http and non-embed paths', () => {
		expect(parseMapEmbedUrl('https://evil.example.com/maps/embed')).toBeNull();
		expect(parseMapEmbedUrl('http://www.google.com/maps/embed?pb=abc')).toBeNull();
		expect(parseMapEmbedUrl('https://www.google.com/search?q=x')).toBeNull();
		expect(parseMapEmbedUrl('https://www.google.com.evil.com/maps/embed')).toBeNull();
	});

	it('rejects empty and garbage input', () => {
		expect(parseMapEmbedUrl('')).toBeNull();
		expect(parseMapEmbedUrl('not a url')).toBeNull();
	});
});
