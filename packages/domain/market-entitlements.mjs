// Pure server-side decision policy. No billing/provider activation.
export const POLICY_VERSION = '2026-12-06-market-v1';
export const CANDIDATE_TEXT_BYTES = 2097152;
export function resolveEntitlements(input, now = Date.now()) {
  const state = input?.state;
  const expiry = input?.paidUntil;
  const paid = (state === 'active' || state === 'canceled') && Number.isFinite(expiry) && expiry > now;
  const beta = state === 'beta' && input?.betaAuthorized === true;
  const known = ['active','canceled','expired','beta'].includes(state);
  const authenticated = input?.verifiedSession === true;
  const read = authenticated && (paid || beta || (known && input?.legacyAccount === true));
  const growth = authenticated && (paid || beta) && input?.capacityApproved === true;
  return {
    version: POLICY_VERSION,
    read, export: read, growth,
    deleteAutomatically: false,
    salesEnabled: false,
    remoteAI: false,
    remoteTranslation: false,
    newImages: false,
    legacyImages: read,
    textQuotaBytes: null,
    candidateTextQuotaBytes: CANDIDATE_TEXT_BYTES,
  };
}
