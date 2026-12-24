# Main Operator Commands

> Historical reference only. Resolve current sections in the [owner manifest](../../data/manifest.json)
> and the active [application contract](../contracts/circa-application.md).
> These examples do not authorize a replay, grant access or prove current deployment.

These are handoff commands, not actions executed by this source task. Set each
URL to its existing native runtime origin. Use the genuine human token for the
current phase and issuer; do not inject enterprise or tenant headers.

First inspect the fresh Circa profile and prepare its BEFORE_PUBLICATION stages
through Axis or the same BackOffice API with the existing authorized setup human:

```sh
curl --fail-with-body -sS \
  -H "Authorization: Bearer $CIRCA_SETUP_TOKEN" \
  "$CIRCA_PLATFORM_URL/nodics/backoffice/v0/applications/circa/initialization"

curl --fail-with-body -sS -X POST \
  -H "Authorization: Bearer $CIRCA_SETUP_TOKEN" \
  -H 'Content-Type: application/json' \
  --data '{"reason":"Approved fictional Local Circa setup"}' \
  "$CIRCA_PLATFORM_URL/nodics/backoffice/v0/applications/circa/initialization/prepare"
```

Complete the existing CMS baseline and normal Process approvals. Select one
exact publication stage in Axis under its issuer, then approve through the normal
workflow. For example, GREENPERKS_RETAIL selects:

```sh
curl --fail-with-body -sS -X POST \
  -H "Authorization: Bearer $CIRCA_OPERATOR_TOKEN" \
  -H 'Content-Type: application/json' \
  --data '{"reason":"Approved fictional GreenPerks outlet publication","afterPublicationStepCode":"circa.ewaste:circaGreenPerksOutletPublicationPlan"}' \
  "$CIRCA_PLATFORM_URL/nodics/backoffice/v0/applications/circa/initialization/initiate"
```

After retained Product/warehouse activation and installed atomic Inventory
qualification, select the same issuer's separate opening stage:

```sh
curl --fail-with-body -sS -X POST \
  -H "Authorization: Bearer $CIRCA_OPERATOR_TOKEN" \
  -H 'Content-Type: application/json' \
  --data '{"reason":"Approved fictional GreenPerks first intake","afterPublicationStepCode":"circa.ewaste:circaGreenPerksOutletOpening"}' \
  "$CIRCA_PLATFORM_URL/nodics/backoffice/v0/applications/circa/initialization/initiate"
```

Use the corresponding RenewWorks or LoopCycle stage and original signed issuer
for those outlets. Foreign stages remain required and visible. The existing
credit stage requires the original GREENPERKS_ONLINE human after role adoption
and normal authentication refresh, before buyer mutations; its original 118 /
revision-0 guard must still pass.

For owner-level diagnostics, the exact per-issuer `commerceRequest` and
`openingRequest` bodies are in the inert setup fixture. Submit only that one
release to `/nodics/import/v0/sample/validate`, then `/sample/install` on its
declared runtime. Governance uses the issuer's `publicationPlan.json` unchanged
at `/nodics/publish/v0/publications/setup/status` and `/setup/submit` on Staged;
normal Process review and retained Online evidence remain mandatory. These APIs
supplement the complete Axis setup; they do not replace its required stages.

Opening uses INVENTORY_OPENING_RECEIPTS with exactly nine instruction fields.
Tenant, enterprise and actor come from authentication. No balances, movements,
carts, entries, orders, captured payments or transaction snapshots are imported.
Exact replay verifies the original receipt without replenishing consumed stock.
Existing stock identities, changed intent, unqualified atomic persistence or
missing owner evidence must refuse. No real payment or physical delivery ran.

## Source Verification

```sh
npm exec -- nodics project:run domains:manifests --module=circa.ewaste --check
node --test modules/circa.ewaste/test/circaMonetaryOutletPack.test.js modules/circa.ewaste/test/circaMonetaryOutletProposal.test.js modules/circa.ewaste/test/circaPublicationPlan.test.js test/circaNativeObservationSelection.test.js
git diff --check
```

The [original source handoff](../../test/evidence/circa-monetary-outlet-source-handoff-2026-10-09.json)
records the original payload, manifest and observation hashes. The
[placement correction](../../test/evidence/circa-monetary-outlet-placement-revision-4-handoff-2026-10-09.json)
records the subsequent catalogue and observation hashes for revision 4. The
[module selection](../../config/properties.js) identifies the current plan. Runtime imports, approvals, stock admission,
signed-in Axis and monetary journeys require their own installed evidence.
