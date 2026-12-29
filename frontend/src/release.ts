// Module: release identity
// Purpose: Keep learner-facing and developer-facing version labels synchronized.
// Date: 2026-12-29 | TZ: Asia/Jerusalem

export const RELEASE_VERSION = '2.14.0' as const;
export const RELEASE_DATE = '2026-12-29' as const;
export const RELEASE_NAME = 'A Painted World' as const;

/* Learner-facing surfaces pair the translated `releaseVersionBadge` message
   with RELEASE_VERSION. The dated label is intentionally reserved for release
   history and developer-facing QA so ordinary screens never become stale. */
export const RELEASE_BADGE = `SOURCE RELEASE ${RELEASE_VERSION}` as const;
export const RELEASE_LABEL = `v${RELEASE_VERSION} source release` as const;
