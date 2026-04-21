import { handleTestRoute } from './routes/tests';

export default {
	async fetch(request, env, _ctx): Promise<Response> {
		const url = new URL(request.url);

		if (url.pathname.startsWith('/test/')) {
			if (!env.R2_ACCESS_KEY_ID || !env.R2_SECRET_ACCESS_KEY) {
				return Response.json(
					{
						success: false,
						error: 'R2 credentials not configured. Set R2_ACCESS_KEY_ID and R2_SECRET_ACCESS_KEY as secrets.',
					},
					{ status: 500 },
				);
			}

			const accountIdMatch = env.R2_ENDPOINT.match(/https:\/\/([a-f0-9]+)\.r2\.cloudflarestorage\.com/);
			if (!accountIdMatch) {
				return Response.json(
					{
						success: false,
						error: 'Invalid R2 endpoint format. Expected: https://<account-id>.r2.cloudflarestorage.com',
					},
					{ status: 500 },
				);
			}
			const accountId = accountIdMatch[1];

			return (
				(await handleTestRoute(url.pathname, env, {
					endpoint: env.R2_ENDPOINT,
					accountId,
					bucket: env.R2_BUCKET_NAME,
				})) ?? new Response('Not Found', { status: 404 })
			);
		}

		return env.ASSETS.fetch(request);
	},
} satisfies ExportedHandler<Env>;
