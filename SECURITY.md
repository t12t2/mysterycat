# Security maintenance

Install using Bun 1.4.5 and the committed lockfile:

```sh
bun install --frozen-lockfile --ignore-scripts
bun run security:audit
./node_modules/.bin/tsc --noEmit
bun run build
```

Lifecycle scripts are disabled during dependency installation. Run the checks
above before deploying and regularly as new advisories are published. Add these
checks and a redacted Gitleaks history scan to CI on pull requests, pushes to
`main`, and a weekly schedule. Pin Actions and the secret scanner and verify any
downloaded scanner archive against its SHA-256 digest.

Update affected dependencies and `bun.lock` when advisories appear. Preserve the
minimum release age in `bunfig.toml`. Review dependency changes before merging,
then rebuild and deploy the application for production fixes to take effect.

## Review on December 16, 2026

Starting revision: `fe7a11d`. The initial Bun audit reported vulnerabilities in
18 package names, including critical advisories in Vite, cross-spawn, and
shell-quote. The updated lockfile reports zero known vulnerabilities. Vite is
updated to 8.4.4 and Zod to 4.6.7; other fixes are compatible dependency refreshes.
Zod 3 had no patched version for its reported advisory and is not imported by
application code. The form resolver supports Zod 4.

The locked TanStack React Start 1.168.60 and start-server-core 1.169.39 already
contain the fix for GHSA-qx66-fv34-fjm8. Gitleaks 8.30.1 scanned all fetched Git
history (87 revisions, 70 commits with scanned changes) and found no secrets.
Manual review covered application routes, SSR error handling, user input and
rendering, local storage, analytics initialization, and build configuration.
The production build and TypeScript check pass. The existing lint command has
11 formatting errors and six warnings both before and after these changes.
Local browser smoke tests passed for starting a game, submitting a guess,
revealing a hint, and opening the leaderboard. `vite preview` could not serve the
Cloudflare build because it expected `dist/server/server.js`, while the build
produces `.output/`; production runtime behavior remains unverified.

## Boundaries and follow-up

- An advisory scan and code review cannot guarantee the absence of vulnerabilities.
  This review did not include penetration testing, hosting configuration, provider
  dashboards, GitHub secret values, or production deployment verification.
- Scores and answers live in the browser. Players can change their own scores;
  they must not be used as trusted records for prizes or a shared leaderboard.
- Amplitude project keys and Statsig `client-` keys are public browser identifiers.
  Keep server secrets out of source control and out of client bundles. Environment
  files are ignored as a precaution; this does not remove any already tracked files.
- Analytics autocapture and session replay are enabled. Review provider masking,
  consent, and retention settings before collecting sensitive or personal data.
- The Amplitude experiment script intentionally loads from its vendor CDN, so the
  application trusts vendor-delivered JavaScript. A production CSP and security
  headers should be assessed with the hosting setup and analytics integrations.
- The chart utility uses raw CSS insertion, but has no callers in this app. Keep
  its configuration developer-controlled; review its escaping before using remote
  or user-provided chart configuration.

Report potential vulnerabilities privately through GitHub's private vulnerability
reporting feature if enabled. Avoid posting credentials or exploit details in a
public issue.
