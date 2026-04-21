import { SignJWT } from "jose";
import type { ScopedCredentialOptions, TemporaryR2Credentials } from "../types";

export async function createActionScopedCredentials(
	endpoint: string,
	accountId: string,
	accessKeyId: string,
	secretAccessKey: string,
	bucket: string,
	opts: ScopedCredentialOptions
): Promise<TemporaryR2Credentials> {
	const ttl = opts.ttlSeconds ?? 3600;

	const claims: Record<string, unknown> = {
		bucket,
		scope: opts.scope,
	};

	if (opts.actions !== undefined && opts.actions.length > 0) {
		claims.actions = opts.actions;
	}

	if (opts.paths !== undefined) {
		claims.paths = {
			prefixPaths: opts.paths.prefixPaths ?? [],
			objectPaths: opts.paths.objectPaths ?? [],
		};
	}

	const jwt = await new SignJWT(claims)
		.setProtectedHeader({ alg: "HS256", typ: "JWT" })
		.setSubject(accountId)
		.setIssuedAt()
		.setIssuer(accessKeyId)
		.setAudience(new URL(endpoint).host)
		.setExpirationTime(`${ttl}s`)
		.sign(new TextEncoder().encode(secretAccessKey));

	const secretHash = new Uint8Array(
		await crypto.subtle.digest({ name: "SHA-256" }, new TextEncoder().encode(jwt))
	);
	const derivedSecret = Array.from(secretHash)
		.map((b) => b.toString(16).padStart(2, "0"))
		.join("");

	return {
		accessKeyId,
		secretAccessKey: derivedSecret,
		sessionToken: btoa(`jwt/${jwt}`),
	};
}
