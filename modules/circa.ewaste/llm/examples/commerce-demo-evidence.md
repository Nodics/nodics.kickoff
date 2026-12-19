# Commerce Demo Catalogue And Operational Admission

> Historical reference only. Resolve current sections in the [owner manifest](../../data/manifest.json)
> and the active [application contract](../contracts/circa-application.md).
> These examples do not authorize a replay, grant access or prove current deployment.

The current plan selects the EXPLICIT `circa.ewaste:commerce@0.0.0` release into
COMMERCE_STAGED. It retains 11 policy/catalogue targets and no coupon,
couponBatch or inventoryBalance imports. GREENPERKS_ONLINE owns the marketplace
Product, pricing, tax and warehouse source. Promotion policies belong to their
three canonical issuers; every policy includes canonical issuer/vendor references
and its approved limit, never spent, seller grants or opening receipts. The 29
ITEM actions contain exact SKU quantities and EACH units with no substitutions.

The retired commerce-operational section and all its snapshots are removed,
including duplicate raw stock/token files formerly carried in catalogue source.
Three Budget and three subsequent Issuance sections use the existing
PROMOTION_CAMPAIGN_ISSUANCE installer, OPERATIONAL_VERSIONED to COMMERCE,
EXPLICIT, immutable 0.0.0, environment-portable. Each later issuance pins its exact
original admission contribution and requires current original consent before
issuing 100 protected units per campaign. These packs do not grant membership,
consent, budgets over existing history or deployed qualification. Canonical Inventory and Promotion validators reject snapshot imports
without a demo exception; no project compatibility validator remains. See [the exact issuer matrix](circa-promotion-setup.md#signed-selections).

### Store Reference Setup

`circa.ewaste:store` is EXPLICIT `0.0.0`, `sample-v001`, lifecycle REFERENCE,
destination COMMERCE, versioning/publication/initial-publication NONE. Its two
manifest-pinned files are a normal Store `saveAll` header and five Store
master records. The required USER-triggered setup entry follows Location
and precedes Commerce catalogue preparation. Its omitted phase uses the existing
BEFORE_PUBLICATION default. Business setup never needs documentation import to
obtain these records. No new importer, admission exception or runtime service is
introduced.

| Store | Tenant | Profile enterprise association | Primary Location | Currency |
| --- | --- | --- | --- | --- |
| circaMainStore | default | GREENPERKS_ONLINE, explicitly approved marketplace | None supplied | POINTS |
| greenperks-cafe | default | GREENPERKS_RETAIL | greenperks-cafe-location | AED |
| greenperks-bistro | default | GREENPERKS_RETAIL | greenperks-bistro-location | AED |
| renewworks-repair | default | RENEWWORKS_REPAIR_REUSE | None supplied | AED |
| loopcycle-accessories | default | LOOPCYCLE_RECYCLING | None supplied | AED |

The outlet enterpriseRef descriptors remain owned by Profile; their Location
descriptors remain owned by locationCore. Tenant placement is independent of
enterprise association. The compatibility enterpriseCode field is retained, but
must not substitute for the Store owner's canonical enterpriseRef validation.
Importing descriptors does not create the referenced enterprise/location or
prove their eligibility. Owner resolution must still validate them when used.
Do not infer merchant association from the tenant; the marketplace and outlet
associations are explicit approved Profile descriptors.

The canonical nImport pipeline selects only the two declared files, composes the
Store header, reads the existing record exports and hands them to the generated
Store service. The request tenant selects the partition. Caller groups are
forwarded unchanged; the header contains no elevated groups or explicit
enterprise-placement override. Store's generated write policy and managed
revision checks remain authoritative. No coupon, stock, Profile membership,
seller authorization, loyalty balance or payment qualification is created.

This is fresh reference preparation, not create-or-preserve semantics. Store
`saveAll` may update existing records after canonical revision reconciliation.
Generic insertOnly is unsupported for managed-concurrency schemas. An exact
CURRENT receipt prevents replay; same-version checksum drift requires governed
recovery rather than rewriting the receipt. Rebasing this unreleased source
retires the legacy operational identity: any previous installed receipt
or partial writes must be inspected separately. A Store-only source pass neither
adopts an installed deployment nor completes Circa activation. Selecting Store
and rejected supply in one action must still reject the entire plan before
dispatch or installation claims.

### Exact Publication And Digital Classification

The complete circaPublicationPlan remains inert exact v001 coverage data for all
84 roots. It is partitioned into four exact authority-scoped publication packs:
marketplace catalogue under GREENPERKS_ONLINE and one for each issuer. A mixed
enterprise inventory is not a single signed submission. Preserve existing
GOVERNED_PUBLICATIONS, Process workflow and AFTER_PUBLICATION requirements;
never inject enterprise/auth overrides to traverse the groups. Native guided
multi-operator selection and installed distribution qualification are independent
integration gates. Docker Local receives no new setup selection. See
[capture and recovery](circa-promotion-setup.md#source-pins-and-recovery).

| Domain | Exact roots | Source pin |
| --- | --- | --- |
| Product | 43 active Products | Revision 1, immutable source versionId 0, circaMainStore |
| Pricing | circaPointsPriceBook plus all 43 price rows | Owner-captured fingerprint over exact versionId 0 references |
| Promotion | All 38 campaigns, including unqualified policies | Separate owner fingerprint for each campaign |
| Tax | circaSamplePointsPolicy | Owner fingerprint of exact policy |
| Inventory | circaDigitalRegistry warehouse configuration | Owner fingerprint, never a balance snapshot |

All 84 roots remain required. The coordinated action first verifies CMS Online
and pinned Media evidence, then observes/reviews each Commerce publication with
its existing owner and Process approvals. Only all exact CURRENT roots admit
the later operational preflight. Pending approval retains its original workflow
reference; status/ordinary startup does not create effects. A blocked campaign
must not be omitted, reassigned or declared CURRENT to complete setup.

Circa commerce Sample 0.0.0 lists five assets and 38 coupon offers under
`circaAssets` and `circaCoupons` on the Product root. Storefront category
filters read `productLocalization.classificationValues.categoryCodes`. The
English and Arabic Sample localizations have no category assignments, so these
offers have empty category lists in the published catalogue. A Digital Bundle
listing destination has its own category selection for listings it authors.

Product's localized projection reads `productLocalization.attributes`, not the
Product's top-level classification. Every variant and English/Arabic Product
and variant localization therefore carries DIGITAL and DIGITAL_COMMERCE.
The 38 coupon offers also carry COUPON_CODE and COUPON_CODE_POOL. Their supply
remains a live Promotion-owned read; missing supply does not become warehouse
stock. The five digital ownership asset offers do not acquire fabricated coupon
bindings or physical delivery. DigitalCore now has a selected, default-off
ownership port backed by eWaste's persisted Waste transfer/lock and original
Commerce Payment/Loyalty evidence. This source does not qualify the five
project assets: exact retained Product/binding pins, approved active policies,
trusted service transport and installed owner persistence are still required.
Checkout routes only complete DIGITAL/DIGITAL_COMMERCE/DIGITAL_OWNERSHIP
classification to that owner, retaining the saved Cart Store and locale.
Contradictory classification, missing owners and uncertain compensation refuse;
none may route to physical stock or a coupon pool.

Signed customer/employee distribution now resolves issuer-pinned coupon policy
from the original private issuance receipt and fresh issuer consent. Purchase
uses the unchanged retained policy; live budget consumption is read separately.
Product preserves the original signed context for this digital handoff. This
does not authorize anonymous/service discovery or a merchant employee to read
another enterprise's seller stock. Those owner admissions remain separate work.
Exact ITEM bundles can use Promotion's independently selected verified-delivery
port, but no authenticated receipt adapter is installed or qualified by this change.
Neither a staff confirmation nor a description proves item fulfillment.

Current native Local standard Axis recording inherits the framework's disabled
Promotion merchantBenefits, VERIFIED mode and null itemEvidenceService. The
standard Digital merchant-screen provider remains selected; pricedProvider is
unqualified. Local no longer selects integrated ITEM simulation or monetary
benefit transport. These are inherited owner defaults, not values to copy into
project configuration. Existing qualified Pricing evidence transport is a separate
capability and does not enable integrated coupon redemption.

All 29 approved ITEM declarations retain their original exact SKU/quantity/EACH
promises. Standard merchant validation/confirmation records staff attestation of
external use only, with original issuer/staff/Store scope, retained terms, fixed
expiry and single-use checks. It establishes neither verified physical delivery
nor simulation, financial settlement or reimbursement. Fulfillment's retained
Local simulator enablement alone does not select Promotion's simulation path.
Historical SIM: receipts remain explicitly simulated/unverified evidence; this
source correction neither rewrites them nor authorizes repeating redemption.

`test/circaItemSimulationSelection.test.js` checks effective Local/Docker inherited
selection and refusal of unselected integrated item delivery for the unchanged
29 source bundles. Deliberately isolated framework simulation fixtures remain
unchanged. These tests perform no issuance, import, grant, runtime adoption or
live staff confirmation; use the Promotion/Fulfillment owner contracts for behavior.

Source tests consume real Product projection, enrichment, DigitalCore and exact
financial capture services with isolated persistence/supply ports. They verify
both locales, every root, fingerprints, replay, unavailable exact versions and
no physical fallback. They are not installed publication, issuer consent,
payment, private reveal or full Circa journey acceptance.

### Remaining Operational Gates

| Gate | Current boundary | Required owner or decision |
| --- | --- | --- |
| Legacy supply | Retired coupon, batch and balance source removed; selecting its former release refuses before dispatch | Six explicit issuer-specific owner instruction packs; retain installed history |
| Original three campaigns | Approved issuer/vendor identities, exact actions and monetary budgets adopted into source | Exact retained owner publication and signed issuer execution, not installed acceptance from source |
| GreenPerks supply | All 35 policies have approved budgets, including zero for 29 exact ITEM bundles; variant targets are 100 | Original budget admission and later issuance; quantity targets are not issued supply |
| Cross-enterprise issuance | Issuer GREENPERKS_RETAIL differs from vendor GREENPERKS_ONLINE; bounded delegated issuance source exists, not installed acceptance | Joint qualification of Promotion issuance, live consent and issuer-policy distribution owners |
| Seller consent | Separate nonimportable issuer checklist retains vendor, expiry and ISSUED_COUPON_BENEFIT_V1 purpose; no grant imported | Existing signed issuer GRANT/REVOKE command and projected purpose, current revision, permission and revocation evidence |
| Item benefits | Standard Axis staff recording inherits disabled integrated benefits; historical simulation remains unverified | Fresh staff/Store/retained-rights admission for recording; independent integration qualification for verified delivery |
| Asset delivery | Five quantity-one ownership offers have a separate local-only three-policy source selection; not coupon units or installed bindings | Genuine Waste listing, retained Digital binding, original capture and seller proceeds; refund term retained before sale, never backfilled |
| Store master data | Independent required `circa.ewaste:store` REFERENCE pack, v001, COMMERCE before publication | Verify fresh installation separately; existing rows and receipts need governed adoption, not rejected supply import |
| Docker Local | Environment deferred | Review its deployment graph and owner approvals when Docker work resumes |
| Installed data | Earlier immutable receipts or partial writes may exist | Inspect provenance; separately approved fresh initialization or governed recovery, never receipt rewriting |

Keep seller authorization and onboarding qualification default-off until their
owners supply evidence. This project refactor changes source data and setup
selection only; it cannot qualify missing framework capability or business terms.

Operator order:

1. Validate `circa.ewaste:commerce` with the exact version from the approved plan
   (see the approved [selection](../../README.md#sealed-setup-evidence-placement)), then
   explicitly prepare it through nImport for a fresh local demo environment.
2. Use the coordinated action's required 84-root Commerce publication step after
   CMS/Media review. Complete the existing owner approvals and verify every exact
   Online pointer and retained policy before exposing offers. Staged import alone
   is not live; pending or rejected roots block operational preparation.
3. Each signed issuer selects its own budget instructions after exact publication,
   reviews original seller consent separately through Promotion with the exact
   ISSUED_COUPON_BENEFIT_V1 purpose and expiry, then selects issuance referencing
   the original budget contribution. A missing owner qualification or consent
   remains blocked. ITEM consumption in this approved native demo requires exact
   explicitly simulated evidence; other deployments require qualified verified
   delivery. Already-redeemed benefit inverses remain disabled.
4. Separately select circaDigitalOwnershipPolicies on WASTE before genuine
   listing/binding and any original asset sale. Retain all three policies and the
   reviewed refund term in the original command; verify quantity-one capture and
   full original seller proceeds without fees or carbon. Refund requires its
   original Order approval and independent owner evidence, not this data pack.
5. Do not import coupon tokens, batches, balances or customer transaction
   snapshots, fabricate replay evidence, or bypass refusal through direct DB
   writes, generic retries or qualification flags. Never amend an old sale's
   retained policy to enable refund. Earlier partial writes remain recovery work;
   source readiness does not qualify the full Circa business journey.

The source fix does not certify live receipts or run imports. Customer
customization before launch can update the unified v001 source and refresh
hashes; after launch it must author later immutable roots and layer existing
setup selectors. It cannot put operational state in Staged publication. Rebuild
before validating the new catalogue. CLI receipt inspection requires supplied
employee authority with history/detail and release-view permissions; never
scrape browser secrets or substitute unsigned service identity.
