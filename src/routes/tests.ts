import { createR2Client } from "../r2/client";
import { createActionScopedCredentials } from "../r2/credentials";
import type { Env } from "../types";

interface R2Context {
	endpoint: string;
	accountId: string;
	bucket: string;
}

function errorMessage(e: unknown): string {
	return e instanceof Error ? e.message : String(e);
}

export async function handleTestRoute(pathname: string, env: Env, r2: R2Context): Promise<Response | null> {
	if (pathname === "/test/read-public") {
		try {
			const creds = await createActionScopedCredentials(
				r2.endpoint,
				r2.accountId,
				env.R2_ACCESS_KEY_ID,
				env.R2_SECRET_ACCESS_KEY,
				r2.bucket,
				{
					scope: "object-read-only",
					actions: ["GetObject", "HeadObject"],
					ttlSeconds: 900,
					paths: { prefixPaths: ["public/"] },
				}
			);

			const client = createR2Client(creds);
			await env.DEMO_BUCKET.put("public/demo-file.txt", "Hello from R2 demo!");

			const response = await client.fetch(`${r2.endpoint}/${r2.bucket}/public/demo-file.txt`);
			if (response.ok) {
				const body = await response.text();
				return Response.json({
					success: true,
					message: `Successfully read object with scoped credentials. Content: ${body}`,
				});
			}

			return Response.json({
				success: false,
				error: `Request failed with status ${response.status}: ${await response.text()}`,
			});
		} catch (e: unknown) {
			return Response.json({ success: false, error: errorMessage(e) });
		}
	}

	if (pathname === "/test/read-private") {
		try {
			const creds = await createActionScopedCredentials(
				r2.endpoint,
				r2.accountId,
				env.R2_ACCESS_KEY_ID,
				env.R2_SECRET_ACCESS_KEY,
				r2.bucket,
				{
					scope: "object-read-only",
					actions: ["GetObject", "HeadObject"],
					ttlSeconds: 900,
					paths: { prefixPaths: ["public/"] },
				}
			);

			const client = createR2Client(creds);
			await env.DEMO_BUCKET.put("private/secret-file.txt", "Secret content!");

			const response = await client.fetch(`${r2.endpoint}/${r2.bucket}/private/secret-file.txt`);
			if (response.ok) {
				return Response.json({
					success: false,
					error: "Unexpectedly succeeded - path scoping should have denied this request",
				});
			}

			return Response.json({
				success: true,
				message: `Correctly denied access with status ${response.status} - path scoping works!`,
			});
		} catch (e: unknown) {
			return Response.json({ success: false, error: errorMessage(e) });
		}
	}

	if (pathname === "/test/write-public") {
		try {
			const creds = await createActionScopedCredentials(
				r2.endpoint,
				r2.accountId,
				env.R2_ACCESS_KEY_ID,
				env.R2_SECRET_ACCESS_KEY,
				r2.bucket,
				{
					scope: "object-read-only",
					actions: ["GetObject", "HeadObject"],
					ttlSeconds: 900,
					paths: { prefixPaths: ["public/"] },
				}
			);

			const client = createR2Client(creds);
			const response = await client.fetch(`${r2.endpoint}/${r2.bucket}/public/new-file.txt`, {
				method: "PUT",
				body: "This should fail",
			});

			if (response.ok) {
				return Response.json({
					success: false,
					error: "Unexpectedly succeeded - action scoping should have denied this request",
				});
			}

			return Response.json({
				success: true,
				message: `Correctly denied write with status ${response.status} - action scoping works!`,
			});
		} catch (e: unknown) {
			return Response.json({ success: false, error: errorMessage(e) });
		}
	}

	if (pathname === "/test/write-uploads") {
		try {
			const creds = await createActionScopedCredentials(
				r2.endpoint,
				r2.accountId,
				env.R2_ACCESS_KEY_ID,
				env.R2_SECRET_ACCESS_KEY,
				r2.bucket,
				{
					scope: "object-read-write",
					actions: ["PutObject"],
					ttlSeconds: 900,
					paths: { prefixPaths: ["uploads/"] },
				}
			);

			const client = createR2Client(creds);
			const response = await client.fetch(`${r2.endpoint}/${r2.bucket}/uploads/user-file-${Date.now()}.txt`, {
				method: "PUT",
				body: "User uploaded content",
			});

			if (response.ok) {
				return Response.json({
					success: true,
					message: "Successfully wrote object with write-only scoped credentials to uploads/",
				});
			}

			return Response.json({
				success: false,
				error: `Request failed with status ${response.status}: ${await response.text()}`,
			});
		} catch (e: unknown) {
			return Response.json({ success: false, error: errorMessage(e) });
		}
	}

	if (pathname === "/test/read-uploads") {
		try {
			const creds = await createActionScopedCredentials(
				r2.endpoint,
				r2.accountId,
				env.R2_ACCESS_KEY_ID,
				env.R2_SECRET_ACCESS_KEY,
				r2.bucket,
				{
					scope: "object-read-write",
					actions: ["PutObject"],
					ttlSeconds: 900,
					paths: { prefixPaths: ["uploads/"] },
				}
			);

			const client = createR2Client(creds);
			await env.DEMO_BUCKET.put("uploads/existing-file.txt", "Existing content");

			const response = await client.fetch(`${r2.endpoint}/${r2.bucket}/uploads/existing-file.txt`);
			if (response.ok) {
				return Response.json({
					success: false,
					error: "Unexpectedly succeeded - action scoping should have denied this read request",
				});
			}

			return Response.json({
				success: true,
				message: `Correctly denied read with status ${response.status} - action scoping restricts to PutObject only!`,
			});
		} catch (e: unknown) {
			return Response.json({ success: false, error: errorMessage(e) });
		}
	}

	if (pathname === "/test/full-access-read") {
		try {
			const creds = await createActionScopedCredentials(
				r2.endpoint,
				r2.accountId,
				env.R2_ACCESS_KEY_ID,
				env.R2_SECRET_ACCESS_KEY,
				r2.bucket,
				{
					scope: "object-read-write",
					ttlSeconds: 900,
				}
			);

			const client = createR2Client(creds);
			await env.DEMO_BUCKET.put("anywhere/test-file.txt", "Test content");

			const response = await client.fetch(`${r2.endpoint}/${r2.bucket}/anywhere/test-file.txt`);
			if (response.ok) {
				return Response.json({
					success: true,
					message: "Successfully read with full-access credentials (no restrictions)",
				});
			}

			return Response.json({
				success: false,
				error: `Request failed with status ${response.status}`,
			});
		} catch (e: unknown) {
			return Response.json({ success: false, error: errorMessage(e) });
		}
	}

	if (pathname === "/test/full-access-write") {
		try {
			const creds = await createActionScopedCredentials(
				r2.endpoint,
				r2.accountId,
				env.R2_ACCESS_KEY_ID,
				env.R2_SECRET_ACCESS_KEY,
				r2.bucket,
				{
					scope: "object-read-write",
					ttlSeconds: 900,
				}
			);

			const client = createR2Client(creds);
			const response = await client.fetch(`${r2.endpoint}/${r2.bucket}/anywhere/new-file-${Date.now()}.txt`, {
				method: "PUT",
				body: "Full access write test",
			});

			if (response.ok) {
				return Response.json({
					success: true,
					message: "Successfully wrote with full-access credentials (no restrictions)",
				});
			}

			return Response.json({
				success: false,
				error: `Request failed with status ${response.status}: ${await response.text()}`,
			});
		} catch (e: unknown) {
			return Response.json({ success: false, error: errorMessage(e) });
		}
	}

	return null;
}
