# R2 Fine-Grained Action Scoping Demo

A Cloudflare Workers demo showing how to create temporary R2 credentials with fine-grained action and path restrictions using local JWT signing.

## Quick Start

```bash
# 1. Create R2 bucket
npx wrangler r2 bucket create r2-action-scoping-demo

# 2. Update wrangler.jsonc with your account ID
#    Replace <<account_id>> in wrangler.jsonc with your actual account ID

# 3. Deploy this worker
npx wrangler deploy

# 4. Set R2 credentials (get from R2 dashboard > API Tokens)
npx wrangler secret put R2_ACCESS_KEY_ID
npx wrangler secret put R2_SECRET_ACCESS_KEY
```

Then open the URL shown in the deploy output.

## What is this?

This demo signs R2 temporary credentials locally in a Worker and scopes them by:

- action (for example, allow `GetObject` but deny `PutObject`)
- path prefix (for example, allow `public/` but deny `private/`)

No Cloudflare API call is needed at request time.

## Quick Demo Flow

1. Open the worker URL.
2. Click **Run all tests**.
3. Confirm scope behavior in the results table:
   - public read succeeds
   - private read is denied
   - write with read-only credentials is denied
   - full-access credentials succeed

## Test Scenarios

The demo includes 7 test scenarios:

| #   | Scenario                                            | Expected Result          |
| --- | --------------------------------------------------- | ------------------------ |
| 1   | Read from `public/` with public-scoped credentials  | ✅ Success               |
| 2   | Read from `private/` with public-scoped credentials | ❌ Denied (path scope)   |
| 3   | Write with read-only credentials                    | ❌ Denied (action scope) |
| 4   | Write to `uploads/` with write-scoped credentials   | ✅ Success               |
| 5   | Read with write-only credentials                    | ❌ Denied (action scope) |
| 6   | Read with full-access credentials                   | ✅ Success               |
| 7   | Write with full-access credentials                  | ✅ Success               |

## Key Files

- `src/index.ts` - Worker routing entrypoint
- `src/routes/tests.ts` - `/test/*` API handlers for each credential scope scenario
- `src/r2/credentials.ts` - Local JWT signing for temporary R2 credentials
- `src/r2/client.ts` - Scoped S3 client construction with `aws4fetch`
- `public/index.html` - Demo UI served as a static asset
- `wrangler.jsonc` - Worker + assets + R2 binding configuration

## Security Notes

1. **Never commit credentials** - Always use `wrangler secret put`
2. **TTL matters** - Set appropriate expiration times (default: 1 hour)
3. **Scopes are restrictive** - Actions can only narrow, never expand beyond your token's permissions
4. **Path scoping** - Works with prefix paths and exact object paths

## Resources

- [R2 Temporary Access Credentials](https://developers.cloudflare.com/r2/api/tokens/#temporary-access-credentials)
- [jose library](https://github.com/panva/jose)
- [aws4fetch](https://github.com/mhart/aws4fetch)
