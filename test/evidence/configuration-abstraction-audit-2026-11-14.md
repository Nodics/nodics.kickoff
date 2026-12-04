# Configuration abstraction audit — 14 November 2026

Status: source assessment; implementation and live adoption remain open.

The subsequent [Framework/Kickoff file-level audit](framework-kickoff-compliance-2026-11-14/REPORT.md)
extends this assessment to all 10,551 tracked files and records 15 finding groups,
all module boundaries, per-file evidence and the configuration disposition.
Use that report for the consolidated correction sequence; neither audit changes
runtime state or establishes completed remediation. Docker testing remains paused.

The user clarified that Nexus, Agora and Circa demonstrate Nodics capabilities.
Partners should select capabilities, sample/business data and genuine overrides;
they should not reproduce Framework prerequisites, internal service inventories
or verification bookkeeping to use those capabilities.

## Contract reconciliation before implementation

The user requested a check of canonical module/folder/file contracts before any
refactor. The findings below are review candidates, not permission to invent a
new architecture or move a whole namespace based on size, filenames or test use.

Checked current nSetup principles, module structure, module standard, structure
matrix, artifact-definition guide, data-manifest contract and module-group
participation contract; checked nConfig inheritance/binding contracts and actual
nTooling generator/validator paths. These are existing authorities, not a new
configuration standard introduced by this audit.

The following corrections govern the earlier recommendations:

- `config/properties.js` explicitly owns namespaced tooling, command, discovery,
  threshold and governance configuration as well as runtime values. Test-related
  configuration is not automatically misplaced. CA-04 needs a leaf-level split
  between valid command/fixture selection and bulky scenario/evidence payloads.
- nPublish already has `describePlan`, `describeRelease` and `resolvePlan`;
  BackOffice already verifies the selected setup profile/stages. Reuse those
  boundaries. No replacement plan registry, plan store, loader, new module or
  independently authoritative generated artifact has been established or proposed
  as an approved implementation by this audit.
- The active observation file has a distinct nPublish loader/checksum contract.
  It must not be treated as an inert fixture or removed as a generic JSON-file
  cleanup. A replacement must preserve the exact reviewed read scope.
- `nConfig` already supports declarative bindings, explicit `replace`/`keyed`
  collection changes, scoped runtime projections and bounded inactive-owner
  configuration contributions. Do not create a composition resolver or default
  catalogue beside these mechanisms.
- nImport owns release discovery/manifests/initialization; nPublish owns publication
  and observation; BackOffice owns setup coordination; Profile owns identity;
  nSystem and contributing capabilities own reset; nTooling owns commands and
  structure validation. nSetup is non-runtime governance and cannot host a setup
  implementation. Preserve these existing authorities.
- Standard reset/module/provider/qualification behavior must be classified by
  owner and real consumer. A null default or explicit qualification selection is
  not by itself evidence of a missing Framework implementation.
- Additional config artifacts need an existing distinct loader/schema/generator
  contract with owner guidance and tests. Large reusable static defaults have the
  documented owner-source option `src/utils/default<Capability>Properties.js`,
  exported through `config/properties.js`; this does not authorize hiding copied
  project settings in a helper.

Existing guidance conflicts found (open, not silently resolved by this note):

1. `nSetup/llm/standards/module-standard.md:34-43` shows legacy
   `data/init|core|sample/.../data` paths. The specific data-manifest contract and
   module-structure contract use `data/<type>-vNNN/{headers,records,assets}`.
   The latter is the canonical release shape already used in current source;
   no new data layout is needed.
2. `module-standard.md:87-95` permits a documentation-owner `docs/` exception.
   `module-structure-contract.md:28-33` and root guidance prohibit parallel module
   `docs/` authoring and use governed `data/docs-v001` CMS records. Do not use the
   older exception to create a new documentation source.
3. `nTooling/AGENTS.md:24` calls setup-observation JSON inert evidence; nPublish's
   `llm/contracts/setup-observation.md:64-78` and its runtime consumer define the
   selected plan as reviewed read authority. Historical evidence and the active
   selected plan must be distinguished in the standing guidance.

Only this assessment note is updated. Framework contracts, source, schemas,
runtime configuration, data, receipts and generated artifacts remain unchanged.
No structure-wide compliance or live-acceptance pass is claimed.

## Evidence boundary

- Kickoff source: `b729ba2af993dce666711b2d9568a18d27fde02a`.
- Framework source: `4989d09fc77b873ad6f3218786b9d42abb11cb86`.
- Both working trees were clean before this audit note.
- Inventoried 110 tracked files under configuration directories, including empty
  lifecycle hooks and 23 observation-plan JSON files. Total size: 4,525,701 bytes.
- Loaded all 28 tracked `config/properties.js` exports without errors: one project,
  eight module/structural, eight Native environment/server and eleven Docker
  environment/server files. This was raw source evaluation, not effective-runtime
  verification or execution of any deployment.
- Traced the findings below to current owner definitions/consumers and contracts.
  This is not a completed leaf-by-leaf relocation classification of all properties;
  counts below describe reviewed declarations and are not additive savings.
- Docker testing remains paused. Docker files received static source inspection only.
- No server startup, setup, import, publication, API mutation, database access,
  credential change or operational replay occurred.

## Governing principle

Framework nSetup's `customer-config-classification-contract.md` lines 21–41 and
80–146 require owner-defined defaults, derived structural facts and narrowly
scoped intentional overrides. The requirement applies to the full authored
configuration dependency chain, including imported JSON/helper files.

Kickoff `AGENTS.md` lines 3–8 and 193–201 put reusable behavior with existing
Framework/accelerator owners and restrict Circa/Agora references to demo data
and composition. A previous inventory is not a blanket exemption.

The exact-plan nPublish contract currently permits a project-owned reviewed file.
That explains the present dependency; it does not settle whether requiring a
partner to author/version this file is the correct abstraction. Removing the
burden requires changing the shared contract and implementation together.

## Findings and disposition

### CA-01 — Partner-authored setup observation plans

Status: confirmed architectural dependency; shared refactor required.

Sources:
- `modules/circa.ewaste/config/setup-observation/`
- `envs/kickoffLocal/config/properties.js:66`
- Framework `nodics.foundation/modules/nPublish/llm/contracts/setup-observation.md:64`
- Framework `nodics.platform/modules/backoffice/src/service/defaultBackofficeApplicationInitializationService.js:3588`

There are 23 plan files (4,164,580 bytes). Native selects revision 25: 232,226
bytes, 93 stages, SHA-256
`181cb76a194d553264c09cacb41c45d27c98541849db2afb3779e7d395ac95a0`.
Twenty-two plans are historical. The selected plan is reviewed read authority,
not a cached READY result or an inert test fixture. BackOffice verifies the
configured file against the current profile and stage descriptors before reads.

Target: existing BackOffice/nImport/nPublish owners derive verification details
from explicitly selected canonical releases and the authorized composition.
Any required reviewed revision must be managed through their existing authority
and approval flow. Partners retain meaningful selections and review decisions,
not a hand-maintained stage/checksum inventory. Preserve exact source binding,
tenant isolation, freshness checks and explicit approval of changed scope.
Archive historical fixtures without rewriting their bytes or installed receipts.
Do not move Circa-specific plan contents into Framework defaults.

### CA-02 — Standard prerequisites repeated in sample setup configuration

Status: confirmed repeated authoring responsibility; classify selections versus
owner-derived dependencies before extraction.

Sources:
- `config/circa-setup-data-packages.json`
- `modules/circa.ewaste/config/properties.js:141`
- `modules/kickoffCore/config/properties.js:1296`
- `envs/kickoffLocal/platformServer/config/properties.js:270`

The shared setup list has 62 selections, of which 38 name Framework/accelerator
releases. The separate Native prerequisite list has 31 entries, of which 11
name Framework releases. Circa also lists 27 identity/access release codes.
These counts overlap in purpose and must not be summed as unique defects.
Examples include Product/Pricing/Tax/Promotion/Inventory publication workflows
and standard owner access contributions.

Product and Pricing already define their workflow releases in their own data
manifests. BackOffice consumes project-declared preparation/data-package lists;
nImport and Profile retain installation and identity authority.

Target: implementing modules declare their standard prerequisites; accelerators
compose domain prerequisites; existing setup owners resolve those for selected
capabilities. Keep Circa sample packs, optional scenarios, operator enterprises,
real topology and exact business release choices in the project. Do not turn
permission-definition discovery into automatic employee grants or imports.

### CA-03 — Internal reset inventories in shared project configuration

Status: confirmed internal-maintenance burden; preserve destructive scope.

Source: `modules/kickoffCore/config/properties.js:728`.

Ten reset profiles contain 31 required-service entries and 105 explicit residual
service entries, as well as selected capability inventories. These are entry
counts, not unique services. They include standard Framework class names and
historical models. nSystem already combines selected module-owned reset
contributions in `defaultLocalResetProviderService.policy()`.

Target: standard capability completeness and owned legacy-model inventories
belong with their implementing modules/migration contracts. Partners select
approved reset targets/capabilities and any genuinely custom residual models.
Do not replace the approved reset scope with unrestricted schema discovery,
expand targets automatically or execute a reset during source cleanup.

### CA-04 — Acceptance fixtures loaded as runtime properties

Status: confirmed fixture volume; placement is contract-supported in part.
Leaf-level selection-versus-payload review is required; generic executors already exist.

Sources:
- `modules/kickoffCore/config/properties.js:22`
- `modules/circa.ewaste/config/properties.js:26`
- `modules/agora.apparel/config/properties.js`
- Native Commerce Staged, Platform and Process property files.

Seven Native/shared property files contain `tooling.acceptance` selections.
They include expected product lists, test customer/address data, wallet identity,
publication evidence and Waste expected metrics. Core's acceptance section
occupies lines 22–662. Some values are command policy/timeout selections; split
those from fixtures rather than moving the whole object blindly.

Framework Product, loyaltyRewardProvider and wasteApi already own the generic
acceptance executors and consume explicit selected fixtures. The structure
contract permits tooling/acceptance selections in ordinary properties; their
presence is not a structural violation. Review bulky scenario fixtures/evidence
for application test ownership while preserving the existing command consumer and
minimal explicit selectors. Generic invariant tests stay with Framework owners.
Do not promote Circa/Agora test data into universal defaults or introduce another
configuration loader to relocate test inputs.

### CA-05 — Technical qualification expressed as customer flags

Status: confirmed contract-review area; not a blanket instruction to remove gates.

Sources:
- `envs/kickoffLocal/platformServer/config/properties.js:163`
- `envs/kickoffLocal/commerceStagedServer/config/properties.js:386`
- Native Commerce/Waste properties and request-privacy selection.
- Framework Profile `defaultEmployeeRecoveryService.policy():68`.

Native/shared exports contain 22 declarations whose key ends in `qualified`.
Examples include inventory, credential-write, serialized-write, claim-index and
source-versioning qualification. Profile explicitly refuses recovery when its
qualification flags are absent, even when recovery is enabled.

Target: review each flag against the actual prerequisite. Owner-verifiable
storage/index/schema readiness should have Framework-owned validation and
clear Axis readiness results. Release-quality assertions should be backed by
Framework tests/release evidence. Genuine external-provider or deployment
qualification still needs its appropriate explicit evidence/selection.
Never set all flags true, infer authorization from enablement, or remove a guard
without an equivalent owner-backed check. These 22 are review targets, not 22
proven removable properties.

### CA-06 — Operational and rollout records embedded in configuration

Status: confirmed live dependencies; governance/lifecycle refactor required.

Sources:
- `envs/kickoffLocal/config/circaReviewedCatalogue.json` (46 publication items).
- `envs/kickoffLocal/platformServer/config/properties.js:9` and `:265`
  (dated successor release remapping).
- `envs/kickoffLocal/commerceServer/config/properties.js:93`
  (one exact order/customer/case/amount/coupon refund exception).
- Framework Order `defaultOrderRefundExceptionService.settings():40`.

Publication revisions, reviewed successor choices and exact financial exceptions
are application/operational authority, not reusable Framework default values.
Some existing contracts deliberately use configuration as their selected input;
these inputs cannot be removed merely because they look like historical evidence.

Target: first establish which existing nPublish/nImport/Order contracts can
retain and expose these approved operational selections. Do not invent a new
record store, schema or API merely to move a supported configuration selection.
Test evidence remains separate from the live selected input authority.
Preserve exact version choices, installed receipts and original financial terms.
Do not substitute latest publications or move sample identities/approvals into
Framework defaults. No automatic mutation/replay is part of this audit.

### CA-07 — Standard provider wiring exposed alongside deployment choices

Status: confirmed shared-abstraction candidate; keep explicit simulation opt-in.

Source: `envs/kickoffLocal/config/properties.js:31`.

Native selects `DefaultWasteMaterialValueMockProviderService` separately as
valuation and payment implementation and selects
`DefaultWasteCarbonMockProviderService` for Carbon. Their owning configurations
currently provide disabled mocks and null provider-service bindings.

Target: standard provider registration/binding belongs to wasteReward/wasteCarbon
and their implementing provider owners. A partner selects the supported provider
and supplies real deployment inputs. Preserve explicit mock/synthetic enablement,
qualification evidence and real-provider opt-in; Framework must not silently
activate a mock for a real deployment. This is a contract/consumer change rather
than copying the current enabled project object into a default.

## Retain intentional application/deployment choices

Examples reviewed that are not automatically Framework relocation defects:
- Circa arrival radius 200 versus eWaste default 50: actual business override.
- Browser SameSite Lax versus Profile default Strict: actual deployment policy.
- Waste scope/verification requirements enabled versus owner defaults disabled:
  deliberate selected policy, not an equal-value duplicate.
- Redis inventory/time/byte limits differing from defaults: explicit capacity
  overrides requiring deployment justification, not automatically shared defaults.
- Endpoints, ports, database isolation, credential references, caller/tenant/Store
  scopes, sample identities/content and explicit capability/provider selections.

A safe unconfigured Framework default is legitimate where deployment input or
approval is required. Generic does not mean globally enabled or broadly authorized.

## Refactor completion criteria

1. Resolve CA-01/CA-02 together through existing owners before replacing a live plan.
2. Classify every changed leaf by owner, consumer, inherited value, genuine
   selection, derivable fact or governed operational/test data.
3. Prove reusable behavior with independent Framework fixtures and an unrelated
   partner composition, not only the Circa setup that exposed the problem.
4. Prove later project/environment overrides still work and unselected modules
   remain inactive; metadata discovery grants neither access nor execution.
5. Test Native Local setup, repeat setup, denial, changed-source rejection and
   failure/recovery via Axis and owner APIs without DB writes or receipt rewrites.
6. Keep sample journey evidence separate from generic contract results. Docker
   runtime qualification remains deferred under the user's pause.

No implementation or live acceptance case is closed by this source audit.
