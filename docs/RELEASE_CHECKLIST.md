# Release checklist

- Version, Git tag, and changelog entry agree.
- `scripts/release-metadata.mjs` accepts the intended tag and extracts non-empty release notes from the matching changelog section.
- `pnpm install --frozen-lockfile`, lint, typecheck, tests, coverage, build, publint, attw, and pack pass.
- Migration and security tests pass without ignored branches or real paid models.
- Tarball inventory contains required Host/client/types/config/docs and the declared storefront screenshots, with no database, WAL/SHM, token, log, `.env`, transcript, test screenshot, cache, bundled React, or bundled DSH runtime.
- Tarball and source installs pass in fresh profiles for every claimed DSH version.
- `--dump-config`, Web boot, browser E2E, repeated mount, uninstall, and reinstall pass with telemetry disabled.
- The hosted Ubuntu/Windows/macOS and Node 24.22.3/26.x matrix passes, along with the DSH `0.4.0-rc.1` Web workflow. Check the results for the release commit before tagging.
- The 100,000-memory governance latency limitation remains disclosed until pagination or aggregate-specific queries land.
- Primary UI flows pass a dedicated keyboard, screen-reader, contrast, and automated accessibility review before any conformance claim.
- Compatibility, claim-verification, quality-audit, README, security, and backup documents match current evidence.
- npm trusted publishing is configured for the exact GitHub repository, workflow, and `npm` environment; the release uses OIDC provenance without a long-lived plaintext token.
- [Version 0.2.0](https://github.com/icearia0219/dsh-memory-spaces/actions/runs/52476380986) completed Trusted Publishing through `icearia0219/dsh-memory-spaces`, `release.yml` and the `npm` environment. Check that the [npm attestation](https://registry.npmjs.org/-/npm/v1/attestations/dsh-memory-spaces@0.2.0) matches the tagged commit and the downloaded tarball.
- GitHub Release notes use the matching changelog section and state migration risk.
