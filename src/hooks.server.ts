import type { Handle } from '@sveltejs/kit/hooks';
import { ADMIN_COOKIE, isValidSessionToken } from './lib/server/auth';

// Pages and actions read locals.isAdmin; the cookie itself is only trusted after its signature is checked
export const handle: Handle = async ({ event, resolve }) => {
	event.locals.isAdmin = isValidSessionToken(event.cookies.get(ADMIN_COOKIE), Date.now());

	const response = await resolve(event);

	// The admin (its login page included) must never show up in search results
	if (event.url.pathname === '/admin' || event.url.pathname.startsWith('/admin/')) {
		response.headers.set('x-robots-tag', 'noindex, nofollow');
	}

	return response;
};
