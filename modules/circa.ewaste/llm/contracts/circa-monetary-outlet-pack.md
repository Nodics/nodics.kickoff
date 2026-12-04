# Approved Fictional Local Outlet Packs

The [setup selection](../../test/fixtures/circaMonetaryOutletSetupSelection.json)
records the 2026-10-09 source approval for four fictional goods. Its
`approval.proposalFile` and SHA-256 identify the
[original proposal](../../test/fixtures/circaMonetaryOutletProposalApproved20261009.json).
The [working proposal](../../test/fixtures/circaMonetaryOutletProposal.json)
preserves the approved business terms and references the subsequently reviewed
campaign bytes. Runtime permissions, consent, stock admission and delivery
each require their own evidence.

The nine sections in the [Circa data manifest](../../data/manifest.json) use
version 0.0.1, `EXPLICIT` selection and `environmentScope: ["ALL"]`. The
reviewed scenario applies to Native Local. Each issuer owns nine catalogue
files, one governed publication plan and one Inventory opening-instruction
payload under `data/sample-v001/merchant-outlets`.

| Issuer | Outlet | Product | AED | Opening units |
| --- | --- | --- | --- | --- |
| GREENPERKS_RETAIL | greenperks-cafe | CIRCA_LOCAL_CAFE_GOODS | 300.00 | 100 |
| GREENPERKS_RETAIL | greenperks-bistro | CIRCA_LOCAL_BISTRO_GOODS | 300.00 | 100 |
| RENEWWORKS_REPAIR_REUSE | renewworks-repair | CIRCA_LOCAL_DEVICE_CARE_GOODS | 100.00 | 100 |
| LOOPCYCLE_RECYCLING | loopcycle-accessories | CIRCA_LOCAL_RECYCLED_ACCESSORIES | 300.00 | 100 |

Product and variant localization covers en/ar. These are ordinary physical goods
using the existing default path, without digital delivery fields or variant-level
pricing. The CIRCA_LOCAL_DEMO / LOCAL_DEMO_ZERO entries supply fictional zero tax.
The historical warehouse rows label these goods SHIP_TO_HOME. Inventory
publication retains the warehouse code and priority. The opening instruction
binds the warehouse, Store and SKU. Actual shipping requires its own
Fulfillment evidence.

Each issuer uses its own record names and header prefixes. When sections share
a source root, nImport excludes files claimed exclusively by sibling sections
before expanding the selected headers. A file explicitly claimed by both
sections is eligible for either. Each catalogue resolves to its nine manifest
files. Records carry the exact tenant and enterpriseCode. The ordinary
Commerce headers omit explicit placement options because the selected Product,
Pricing and Tax receivers do not register an import target validator for them.

## Native Setup And Axis

Native Platform's Circa preparation contains all nine goods stages and Russell's
four independently checksummed bounded human-role releases. The original
`circaLocalDemoCredit` source is selected without changing its bytes or guard.
The group definitions precede their additive staff instructions; actual
`operations` employee preparation precedes the late staff batch. Profile owns
the existing additive CAS operation and subsequent genuine session refresh.

Catalogue source imports are BEFORE_PUBLICATION. The canonical setup owner
allows `operatorEnterpriseCode` only AFTER_PUBLICATION, so the catalogue headers
retain exact issuer ownership on their records. Publication and opening are separate required,
USER-triggered AFTER_PUBLICATION stages under each exact signed issuer. The
three publication plans add 14 roots: four Products, three PriceBooks containing
all four PriceRows, three TaxPolicies and four Warehouses. Original publication,
budget and issuance stages remain required. All selected issuer publication
roots must be CURRENT before that operator can select opening instructions.

Axis uses the Platform Circa profile. The
[reviewed observation](../../test/evidence/setup-observation/circa-native-reviewed-revision-25.json)
is revision 25 and covers 93 stages. The corresponding
[catalogue](../../test/evidence/setup-observation/circa-native-reviewed-catalogue.json)
contains the 46 reviewed publication items. BackOffice and nPublish verify
the profile digest, preparation steps and owner release references.
[Archived revisions](../../test/evidence/setup-observation/history/) retain the
earlier inputs, including revision 8 with its 57 stages. An older installation
requires normal reviewed plan adoption and retains its original history.

The setup fixture names the Product activation scopes and the Pricing, Tax
and Inventory roots for each of the four outlets. nPublish reads the current
owner decision for the exact Store. Each receiver enforces its qualification
and signed scope, including revocation. The fixture records the intended
selection for review.

## Main Operator Commands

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
npm run domains:manifests -- --module=circa.ewaste --check
node --test modules/circa.ewaste/test/circaMonetaryOutletPack.test.js modules/circa.ewaste/test/circaMonetaryOutletProposal.test.js modules/circa.ewaste/test/circaPublicationPlan.test.js test/circaNativeObservationSelection.test.js
git diff --check
```

The [original source handoff](../../test/evidence/circa-monetary-outlet-source-handoff-2026-10-09.json)
records the original payload, manifest and observation hashes. The
[placement correction](../../test/evidence/circa-monetary-outlet-placement-revision-4-handoff-2026-10-09.json)
records the subsequent catalogue and observation hashes for revision 4. The
reviewed revision 25 above identifies the current plan. Runtime imports, approvals, stock admission,
signed-in Axis and monetary journeys require their own installed evidence.
