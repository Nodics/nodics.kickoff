# Local Fixed-Expiry Operational Selection

This is the historical 35-offer Retail selection. The reviewed coupon validity ended on 8 November 2026 in Dubai. Use the steps below to identify original releases and inspect their receipts. A new campaign needs its own approved offers and current seller consent.

The version numbers below identify historical evidence. The current manifest
uses Release 0 for source inventory. Do not run these requests against a new
environment, extend expiry or post another issuance from a historical receipt.

This separately selected rollout covers the 35 already-authored
`CIRCA_COUPON_GP-*_PROMO_FIXED20261108` offers. It is not a replacement baseline
or automatic initialization stage. Promotion owns the existing
`PROMOTION_CAMPAIGN_ISSUANCE` installer, budget admission, consent, private
issuance, lifetime supply and retained rights. Profile permissions are unchanged.

## Preconditions

The original GREENPERKS_RETAIL human operator needs existing import/management
permissions and fresh allowed Profile scopes. All 35 exact policies must retain
their approved version-3 content and CURRENT Online receipts. Local delivery must
select these roots for circaMainStore. Other Stores and Docker are not included.
Canonical source identities and original installed releases remain unchanged.
A fresh baseline does not create or install this rollout automatically: these
instructions refuse until the separately authored policies are published.

Preserve all budgets: 29 zero limits and GP-A07 1000, GP-A08 2000, GP-A09 3000,
GP-A10 2000, GP-A11 4000, GP-B12 2500. Instructions pin policy fingerprints;
they do not write new limits. Fixed expiry remains 2026-11-08T19:59:59.999Z,
end of 8 November in Asia/Dubai. Supply remains 100 per offer and lifetime
purchase limit one per canonical Customer/Enterprise owner.

## Ordered Adoption

After coordinated build/start and readiness, use the normal Commerce Online
nImport sample catalogue, validation and installation endpoints as Retail.
Select exactly one release at a time with its expected version:

```json
{
  "releaseCodes": ["circa.ewaste:circaGreenPerksFixedExpiryBudget"],
  "expectedReleases": {"circa.ewaste:circaGreenPerksFixedExpiryBudget": "0.0.1"}
}
```

Require fresh semantic CURRENT publication evidence and successful read-only
preflight. Capture the original install run, await completion and verify all 35
admission receipts and limits. Existing operational history or conflicting
admission refuses; never delete, replenish or force replay.

Use normal issuer seller-consent commands for GREENPERKS_ONLINE with the reviewed
expiry, ISSUED_COUPON_BENEFIT_V1 and fresh revisions. Complete separately required
participation/outlet gates. Consent is not imported or inferred from publication.

Then validate/install only circa.ewaste:circaGreenPerksFixedExpiryIssuance at
0.0.1. Its instructions reference the exact new budget contribution checksum.
Batches retain the Product graph's new batch IDs and request 100 units each.
The installer rechecks original budget provenance, current consent and private
secure persistence. Partial outcomes require original-run inspection and normal
owner recovery, not new commands or replacement stock.

Pricing publication remains separate. Qualified browsing, actual checkout,
existing Retail insufficient funds and one-use redemption require real receipts.
Do not mint credits. Tests of these instructions are not native E2E acceptance.

## Maintenance

Later campaigns use separately approved immutable instructions and exact delivery
selections. Never edit installed bytes or retarget old fingerprints. Reusable
behavior/defaults remain in Promotion/nImport; this reference owns only business
identities and instructions. The reviewed fixture is test-only, not imported.
