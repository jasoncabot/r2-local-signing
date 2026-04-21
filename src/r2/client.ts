import { AwsClient } from "aws4fetch";
import type { TemporaryR2Credentials } from "../types";

export function createR2Client(creds: TemporaryR2Credentials): AwsClient {
	return new AwsClient({
		accessKeyId: creds.accessKeyId,
		secretAccessKey: creds.secretAccessKey,
		sessionToken: creds.sessionToken,
		service: "s3",
	});
}
