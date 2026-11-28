# Security Runbook

## Live header verification (from BATCH-01 / INFRA-001)

The security headers configured in `next.config.ts` (`Content-Security-Policy`
with `frame-ancestors 'none'`, `X-Frame-Options: DENY`,
`X-Content-Type-Options: nosniff`, `Referrer-Policy`,
`Permissions-Policy`) are verified on the local production build. Applying
them to the live Vercel deployment requires a **console-only redeploy** that
was NOT performed during remediation.

Steps (console action required — not done in this remediation):

1. Deploy the updated `main` to the Vercel project
   `personal-finance-dashboard-hazel-alpha`.
2. Re-inspect headers on `https://personal-finance-dashboard-hazel-alpha.vercel.app/`
   and confirm CSP, `frame-ancestors 'none'`, `nosniff`, and referrer-policy
   are present alongside the existing HSTS.
