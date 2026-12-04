# agora.apparel

The `nodics.referenceDemo` ownership gate runs through nTooling project validation
and `npm run test:data-ownership`. The preparation recipe describes the application. Each Sample data release requires explicit selection. Setup and publication use the existing owner approvals.

Agora Apparel reference demo data/composition ONLY: product and content
catalogs, branding, optional sample identities/accounts/assignments and explicit
composition selections. Reusable behavior and access definitions belong to their
existing implementing framework or accelerator owners. Profile owns standard
bootstrap users/access mechanics and runtime assignments; modules contribute
permissions. Genuine partner projects retain supported customization.

Axis uses business area + No access / View / Edit / Full control + Scope.
Full control does not bypass approval, ledger, simulation or tenant boundaries.
The authorized refactor has no backwards compatibility and introduces no parallel
authority. Preserve historical evidence and installed receipts; documentation and
business releases remain separate, explicitly governed selections. See
[AGENTS.md](AGENTS.md) and the resolved framework's nSetup customer contract.

The explicit `agoraApparelStoreReference` sample installs `agoraApparelStore`,
its `agoraApparelWeb` sales channel and `agoraApparelOnline` point of service on
COMMERCE. The Staged catalogue selects the same store code for publication.

Use this README to understand what this module is for, which capability or composition boundary it owns, how it fits its parent hierarchy, and where developers or AI tools should continue reading.

Follow the repository and ancestor instructions, then read the [module instructions](AGENTS.md), [contracts](llm/contracts/README.md) and [examples](llm/examples/README.md). The Framework repository’s root instructions identify the governing nSetup contracts.

## Storefront navigation

The WCMS global header uses five primary paths: Home, Shop, New in, Collections, and Sale. Shop contains clothing, bags, and accessories; Collections contains brand discovery; Sale contains digital coupon products and the customer coupon wallet. Business users own labels, order, groups, media and destinations in `agoraApparelSharedComponentData.js`. The Apparel frontend controls responsive layout and menu interaction.

## Sample data ownership

The content pack contains Apparel media and merchandising, with shared
commerce/rendering contracts retained. Active release roots and versions come
from `data/manifest.json`. All retained content roots are checked for foreign
assets, orphan files and missing page/media references by
`npm run test:data-ownership` at the Kickoff root.

See [data ownership](llm/contracts/data-ownership-contract.md) for cleanup,
publication and previously imported runtime-record boundaries.

## Coordinated sample setup

The selected Commerce role admits reviewed reversals only for the retained
`agoraApparelStore` checkout identity. Profile staff scope, persisted approval,
Fulfillment/Inventory evidence and original-capture Payment checks still govern
execution. Only the selected Apparel application can use the reviewed order scope.
The offline sandbox path proves no external charge, carrier handover or settlement.
Fulfillment Core supplies the inherited `MANUAL_ATTESTATION` evidence mode. Signed
staff may record a reviewed dispatch, returned package and inspection through
the owner APIs. A return cannot release Payment until every original shipped
quantity has an accepted inspection; cancellation is limited to undispatched
holds. Synthetic Local acceptance records do not certify real warehouse events.

The same application profile selects the canonical Online Store master
independently from catalog records, CMS content and owned assets, followed by explicit Online opening instructions under
`data/sample-v001/operations/records`. These are not balance or coupon snapshots.
The existing CMS and Media approvals remain in effect. Only after publication
does the profile submit its complete governed Commerce plan: all 61 Product roots,
Pricing, Inventory, Tax and three Promotion roots. Each uses normal Process review;
one Online Product never qualifies the remaining catalogue. Only after every root
has a matching approved activation receipt does Inventory admit opening stock and
Promotion admit budgets and encrypted coupon batches. A blocked contribution keeps the profile
incomplete; it must not be reported as a ready storefront.

See the [operational pack contract](llm/contracts/operational-pack.md) for exact
quantities, lifecycle, overrides, replay and current qualification limits.


This module explicitly participates in Application Builder through
`nodics.applicationBuilder.dataPack: true` in its package metadata. The owning
customer project declares frontend, domain and preset choices. Preserve the
module's existing import-manifest and content ownership rules; Builder metadata
does not import, publish or validate this module's live data.


Dashboard artwork remains customer-owned in the consumed application profile's
`presentation.visual`. No unused top-level visual property is exported; Media
identity and asset ownership checks read the actual profile contribution.

Acceptance scenarios now use the existing project testing scope:
`test/fixtures/acceptance.json` contains common reference inputs, and
`test/fixtures/acceptance/kickoffLocal.json` contains Native deployment evidence
and probes. Paths are relative to the project root. The unchanged canonical
commands and named profiles use nTooling's existing projectRuntimeAcceptance API.
Do not restore tooling.acceptance scenario data here. Keep actual runtime policy
in its owning layer. Historical tuples remain historical; missing/current evidence
must pass the existing owner APIs before any readiness claim.
