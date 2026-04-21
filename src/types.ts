export type R2Scope = 'object-read-only' | 'object-read-write' | 'admin-read-only' | 'admin-read-write';

export type R2Action =
	| 'HeadObject'
	| 'GetObject'
	| 'GetBucketLocation'
	| 'ListObjectsV1'
	| 'ListObjectsV2'
	| 'ListMultipartUploads'
	| 'ListParts'
	| 'PutObject'
	| 'DeleteObject'
	| 'DeleteObjects'
	| 'DeleteObjectsByPrefix'
	| 'CopyObject'
	| 'CreateMultipartUpload'
	| 'UploadPart'
	| 'UploadPartCopy'
	| 'AbortMultipartUpload'
	| 'CompleteMultipartUpload';

export interface TemporaryR2Credentials {
	accessKeyId: string;
	secretAccessKey: string;
	sessionToken: string;
}

export interface ScopedCredentialOptions {
	scope: R2Scope;
	actions?: R2Action[];
	ttlSeconds?: number;
	paths?: { prefixPaths?: string[]; objectPaths?: string[] };
}
