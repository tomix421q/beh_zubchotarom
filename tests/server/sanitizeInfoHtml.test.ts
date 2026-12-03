import { describe, expect, it } from 'vitest';
import { sanitizeInfoHtml } from '#lib/server/sanitizeInfoHtml';

describe('sanitizeInfoHtml', () => {
	it('keeps the formatting the editor offers', () => {
		const html = '<p><strong>Bold</strong> and <em>italic</em></p><ul><li>One</li></ul>';

		expect(sanitizeInfoHtml(html)).toBe(html);
	});

	it('drops scripts, event handlers and inline styles', () => {
		const result = sanitizeInfoHtml(
			'<p style="color:red" onclick="x()">Hi</p><script>alert(1)</script>'
		);

		expect(result).toBe('<p>Hi</p>');
	});

	it('drops javascript links', () => {
		expect(sanitizeInfoHtml('<a href="javascript:alert(1)">x</a>')).not.toContain('javascript');
	});

	it('removes images from outside addresses but keeps uploaded ones', () => {
		const uploaded = '<img src="/uploads/123e4567-e89b-12d3-a456-426614174000.jpg" alt="a">';

		expect(sanitizeInfoHtml('<img src="https://example.com/a.jpg" onerror="x()">')).toBe('');
		expect(sanitizeInfoHtml(uploaded)).toBe(
			'<img src="/uploads/123e4567-e89b-12d3-a456-426614174000.jpg" alt="a" />'
		);
	});

	it('allows only the fixed colour classes', () => {
		expect(sanitizeInfoHtml('<span class="textRed other">x</span>')).toBe(
			'<span class="textRed">x</span>'
		);
	});

	it('turns null into an empty string', () => {
		expect(sanitizeInfoHtml(null)).toBe('');
	});
});
