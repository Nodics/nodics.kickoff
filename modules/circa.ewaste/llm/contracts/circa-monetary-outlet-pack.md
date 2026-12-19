# Approved Fictional Local Outlet Packs

The [setup selection](../../test/fixtures/circaMonetaryOutletSetupSelection.json)
records the source approval for four fictional goods. Its
`approval.proposalFile` and SHA-256 identify the
[original proposal](../../test/fixtures/circaMonetaryOutletProposalApproved20261009.json).
The [working proposal](../../test/fixtures/circaMonetaryOutletProposal.json)
preserves the approved business terms and references the subsequently reviewed
campaign bytes. Runtime permissions, consent, stock admission and delivery
each require their own evidence.

Use the version and checksum from each selected outlet section in the
[Circa data manifest](../../data/manifest.json). These sections require
`EXPLICIT` selection and declare `environmentScope: ["ALL"]`. The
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

Axis uses the Platform Circa profile. Resolve its reviewed observation from
the [module descriptor](../../config/properties.js) and
[verify the selected bytes](../examples/README.md#sealed-setup-evidence-placement).
The [independent catalogue](../../test/evidence/setup-observation/circa-native-reviewed-catalogue.json)
checks the reviewed publication items. BackOffice and nPublish verify
the profile digest, preparation steps and owner release references.
[Archived revisions](../../test/evidence/setup-observation/history/) retain the
earlier inputs, including revision 8 with its 57 stages. An older installation
requires normal reviewed plan adoption and retains its original history.

The setup fixture names the Product activation scopes and the Pricing, Tax
and Inventory roots for each of the four outlets. nPublish reads the current
owner decision for the exact Store. Each receiver enforces its qualification
and signed scope, including revocation. The fixture records the intended
selection for review.

## Operator evidence

Check the signed issuer and exact outlet with their owners before preparing
a pack. Use [the historical command sequence](../examples/monetary-outlet-commands.md)
to investigate original receipts. Never use previous acknowledgements as
current readiness.
