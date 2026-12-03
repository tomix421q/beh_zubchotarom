import { defineEnvVars } from '@sveltejs/kit/env';
import { parseSiteUrl } from './lib/utils/seo';

// Optional on purpose: without them the site still runs and the admin login just refuses every password
export const variables = defineEnvVars({
	ADMIN_PASSWORD: {
		schema: (value) => value,
		description: 'Shared password for the /admin area'
	},
	ADMIN_SESSION_SECRET: {
		schema: (value) => value,
		description: 'Secret for signing the admin session cookie'
	},
	UPLOADS_DIR: {
		schema: (value) => value || './uploads',
		description: 'Folder where uploaded images are stored, on the server a persistent volume'
	},
	// Read when the app starts (not at build), so it is set as a normal runtime variable in Coolify.
	// Public, because the page head (canonical, og:url) is also updated in the browser after navigation
	PUBLIC_SITE_URL: {
		public: true,
		schema: parseSiteUrl,
		description:
			'Canonical site address without a trailing slash, e.g. https://www.behzubrohlava.sk'
	}
});
