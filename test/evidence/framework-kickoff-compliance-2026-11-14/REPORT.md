# Framework and Kickoff source compliance audit — 2026-11-14

**Result: not fully compliant. Analysis is complete for the declared tracked-file scope; remediation and live requalification are not performed.**

Framework candidate: `4989d09fc77b873ad6f3218786b9d42abb11cb86`. Kickoff candidate: `b729ba2af993dce666711b2d9568a18d27fde02a`.

**Remediation update — 2026-11-15: all 15 source findings are fixed and CLOSED.** See the [remediation tracker](REMEDIATION.md) and [current finding decisions](findings.json). The results below are the preserved pre-fix audit; they do not describe the current corrected source.

## Scope and evidence boundary

The audit inventoried and read all **10,551 tracked files**: 9,572 in Framework and 979 in Kickoff. It covers **236 package boundaries**: 233 production module/submodule boundaries, two repository roots and one test fixture. All 234 properties files, 468 lifecycle maps, 105 data manifests, source layers, maintained guidance, tests, assets and repository artifacts are classified in the file ledger. Of the tracked files, 609 are generated runtime outputs and are distinguished from their source templates.

Every tracked file has a SHA-256, owner, artifact class and applicable check result. Automated reading/parsing is not represented as manual semantic inspection of every line. Semantic inspection targeted the owning contracts, all configuration families, source references, active plan consumer, unexpected artifacts and every reported anomaly. Binary assets received integrity/ownership screening, not visual review. Ignored dependencies, private configuration, runtime databases and other frontend repositories are outside this source scope.

No runtime was started, restarted, imported, published or reset. No API/database mutations, source fixes, Git commits or promotions were performed. Docker files were statically inspected; **Docker testing remains paused**. Source-only projections used the existing nConfig/nTooling test harness without starting servers. This is not a replacement for Native Local acceptance or a full release gate.

## Evidence index

- [Findings and correction checklist](#findings-and-correction-checklist)
- [All module/submodule results](MODULES.md)
- [Every Kickoff property file and configuration disposition](CONFIGURATION.md)
- [Full per-file review ledger](file-review-ledger.json)
- [Original machine-readable findings](findings-baseline.json)
- [Current remediation decisions](findings.json)
- [Canonical release-section validation](canonical-data-section-checks.json)
- [Structure warning reconciliation](structure-reconciliation.json)

## Current checks

| Check | Result | Meaning / limitation |
| --- | --- | --- |
| Existing Framework design-principle audit | PASS | Declared AST/governance rules only; not all semantic rules. |
| Existing Kickoff project validation | PASS; 78 commands | Project registry/source validation; no command execution. |
| Framework module metadata | PASS; 206 packages | The dedicated test has narrower ownership-surface coverage than structure audit. |
| Existing Framework JavaScript syntax | PASS; 7,640 filesystem files | Includes additional generated files; tracked scope has a separate complete parse. |
| Tracked JS/JSON parse | 8,028 JS-family files pass; 687 of 688 JSON pass | The remaining JSON is the intentionally malformed nImport negative fixture, consumed by its test. |
| Owner release checks | 279 DATA_RELEASE, 73 CONTENT_PACK and six SOURCE_CONTRIBUTION envelopes pass | All 358 active sections inspected with existing owner functions; contribution envelopes do not imply live activation. |
| Release file integrity and dependency pins | 1,727 declared file checks and 307 prerequisite pins pass | Source evidence only; no installed-state or provider qualification claim. |
| Existing configuration suites | 75 tests pass | Scope/inheritance/default/owner checks, including static topology variants; no Docker runtime execution. |
| Generated context | FAIL for nodics.docs | 451 vs 452 tracked owned files; full per-owner results retained. |
| Structure scan | Three errors, 67 warnings before interpretation | Three missing inert envs skeleton files; 13 authored ownership omissions. The other 54 warnings are generated surfaces or supported compositions/imports. |
| Maintained local links | Nine missing targets out of 1,859 checked | External URLs and heading anchors not checked. |
| Duplicate object members | Three production members; three test-stub members | Discovery reproduction fails all six actions; nImport duplicates are dead copies. |

An exploratory unreleased-baseline check rejects the released Framework’s old/new documentation roots. That v001-only check is not an applicable release failure for this candidate. Current sections and their dependencies were checked individually instead. The same baseline check passes for the selected Kickoff source (90 sections).

## Configuration conclusion

Most of the visible configuration bulk is **not reusable defaults**. Kickoff has 110 tracked config-tree files totaling 4,525,701 bytes. Its 28 property files total 277,752 bytes; 56 lifecycle maps complete the standard skeleton. The 26 extra JSON files include 23 setup-observation files totaling 4,164,580 bytes (**92.02%** of config-tree size). Twenty-two historical snapshots alone total 3,932,354 bytes (**86.89%**).

The correct reduction is to preserve historical evidence outside active configuration, make existing Framework owners generate/inspect generic plans and release facts, consolidate shared acceptance mechanics, and remove source-proven repeated defaults. Copying Circa’s snapshots, identities, selected releases or approved caller scopes into Framework would violate the same ownership principle.

**Quantified immediate candidate:** 17 redundant presentation fields across five profiles, verified through the existing BackOffice describe consumer. **Confirmed declarative violation:** two topology files execute application-specific mapping loops. **Broader genericity candidate:** six project acceptance scripts contain 1,227 mixed lines; only the reusable mechanism portions belong with their existing owners. See CONFIGURATION.md for retained values and migration limits.

## Existing contract basis

The audit uses the current nSetup principles, module structure/matrix, module-group participation, data manifest, customer configuration classification and documentation-impact contracts; nConfig configuration inheritance; nPublish setup observation; nTooling governance; and nearest module/project AGENTS guidance. No new architectural layer, configuration registry, publication authority or folder convention is proposed. Contradictory existing wording is itself recorded as a finding.

## Findings and correction checklist

### AUD-01 — P1 — Discovery retirement controller recurses instead of dispatching

- [ ] **OPEN — analysis only** (confirmed defect).

The second execute member replaces the request adapter and calls itself. All six exposed controller actions produced RangeError in an isolated invocation; the synthetic owner was never called. This is a code-path reproduction, not a live API test.

**Existing-owner correction:** Keep dispatch and the public execute action as distinct exported members in the existing controller. Retain fixed operation names, authenticated identity and tenant fencing. Add duplicate-member detection to the existing source gate.

**Closure evidence:** Exercise all six mappings, callback and Promise paths, mismatched tenant rejection and owner failures with the real controller. Then verify admitted and denied requests through the existing owner APIs.

**Source:** [nodics.ai/nodics.discovery/modules/discoveryProjection/src/controller/defaultDiscoveryPhysicalRetirementController.js:23](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.ai/nodics.discovery/modules/discoveryProjection/src/controller/defaultDiscoveryPhysicalRetirementController.js:23), [nodics.ai/nodics.discovery/modules/discoveryProjection/src/controller/defaultDiscoveryPhysicalRetirementController.js:35](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.ai/nodics.discovery/modules/discoveryProjection/src/controller/defaultDiscoveryPhysicalRetirementController.js:35)

### AUD-02 — P2 — nImport declares two authority methods twice

- [ ] **OPEN — analysis only** (confirmed source duplication).

hasStagedSourceWriteAccess and executeStagedSourceOperation each occur twice in the same exported object. JavaScript silently selects the later definition. The inspected implementations appear equivalent today, but the first copies are dead and can conceal future fixes.

**Existing-owner correction:** Retain one canonical implementation of each method within nImport. Do not alter sealed release, tenant, schema, operator-group or awaited-operation checks.

**Closure evidence:** Run owner Staged-source authority, negative privilege and recovery tests; ensure the source gate rejects duplicate exported members. Three additional duplicate keys in test stubs are separately enumerated in duplicate-object-keys.json.

**Source:** [nodics.ai/nodics.foundation/modules/nData/nImport/import/src/service/release/defaultDataReleaseService.js:1438](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.ai/nodics.foundation/modules/nData/nImport/import/src/service/release/defaultDataReleaseService.js:1438), [nodics.ai/nodics.foundation/modules/nData/nImport/import/src/service/release/defaultDataReleaseService.js:1519](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.ai/nodics.foundation/modules/nData/nImport/import/src/service/release/defaultDataReleaseService.js:1519)

### AUD-03 — P2 — Two topology property files execute application composition loops

- [ ] **OPEN — analysis only** (confirmed contract violation).

Native uses a Map and map() to replace six reviewed release selections; Docker source uses a Set and map() to replace four network selections. nConfig explicitly requires declarative property contributions without project composition loops. The exact replacement choices are deployment facts, not Framework defaults.

**Existing-owner correction:** Express the exact selections through existing declarative replacement/keyed configuration or existing owner composition facilities. Keep the six Native choices and four Docker choices distinct. Do not copy their names into Framework or invent another builder.

**Closure evidence:** Compare effective selected packages, ordering, prerequisites, reset scope and setup profile digests before/after. Refresh an approved observation plan if its profile digest changes. Docker live testing remains paused.

**Source:** [nodics.kickoff/envs/kickoffLocal/platformServer/config/properties.js:9](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.kickoff/envs/kickoffLocal/platformServer/config/properties.js:9), [nodics.kickoff/envs/kickoffLocal/platformServer/config/properties.js:265](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.kickoff/envs/kickoffLocal/platformServer/config/properties.js:265), [nodics.kickoff/envs/kickoffDockerLocal/config/properties.js:14](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.kickoff/envs/kickoffDockerLocal/config/properties.js:14), [nodics.kickoff/envs/kickoffDockerLocal/config/properties.js:27](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.kickoff/envs/kickoffDockerLocal/config/properties.js:27), [nodics.ai/nodics.foundation/modules/nConfig/llm/contracts/configuration-inheritance-contract.md:218](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.ai/nodics.foundation/modules/nConfig/llm/contracts/configuration-inheritance-contract.md:218)

### AUD-04 — P2 — Thirteen authored source surfaces are missing from nodics.owns

- [ ] **OPEN — analysis only** (confirmed metadata gap).

Twelve Framework warnings concern tracked source in commerceSearchCore, paymentCore, copilotKnowledge, discoveryConfig, discoveryProjection, discoveryPublication and installer. One Kickoff warning concerns the intentional Native search-index overlay. Fifty-one other Kickoff warnings concern generated, untracked runtime surfaces and are not authored ownership defects.

**Existing-owner correction:** Correct the eight owning package declarations to describe their actual surfaces. Keep the Native physical-index differences in its environment. Do not add service/controller/facade ownership merely to silence generated-directory warnings.

**Closure evidence:** Re-run metadata and structure checks against tracked and generated paths separately; verify loader eligibility and effective registrations remain unchanged.

**Source:** [nodics.ai/nodics.commerce/modules/baseCommerce/modules/commerceSearch/modules/commerceSearchCore/package.json:1](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.ai/nodics.commerce/modules/baseCommerce/modules/commerceSearch/modules/commerceSearchCore/package.json:1), [nodics.ai/nodics.commerce/modules/payment/modules/paymentCore/package.json:1](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.ai/nodics.commerce/modules/payment/modules/paymentCore/package.json:1), [nodics.ai/nodics.copilot/modules/copilotKnowledge/package.json:1](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.ai/nodics.copilot/modules/copilotKnowledge/package.json:1), [nodics.ai/nodics.discovery/modules/discoveryConfig/package.json:1](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.ai/nodics.discovery/modules/discoveryConfig/package.json:1), [nodics.ai/nodics.discovery/modules/discoveryProjection/package.json:1](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.ai/nodics.discovery/modules/discoveryProjection/package.json:1), [nodics.ai/nodics.discovery/modules/discoveryPublication/package.json:1](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.ai/nodics.discovery/modules/discoveryPublication/package.json:1), [nodics.ai/nodics.platform/modules/installer/package.json:1](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.ai/nodics.platform/modules/installer/package.json:1), [nodics.kickoff/envs/kickoffLocal/package.json:1](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.kickoff/envs/kickoffLocal/package.json:1)

### AUD-05 — P3 — The structural envs container lacks the three standard config files

- [ ] **OPEN — analysis only** (confirmed structure gap).

The existing structure validator reports missing properties.js, prescripts.js and postscripts.js under envs/config. The folder matrix requires the standard skeleton; structural-group rules independently prohibit loading or contributing these files at runtime.

**Existing-owner correction:** Restore only the inert standard skeleton, preserving runtimeModule:false and loadableByNodicsModuleLoader:false. This is not a reason to introduce environment defaults at the structural container.

**Closure evidence:** Structure checks pass and effective configuration/load order still exclude the structural envs group.

**Source:** [nodics.kickoff/envs/package.json:1](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.kickoff/envs/package.json:1), [nodics.ai/nodics.foundation/modules/nSetup/llm/standards/nodics-structure-matrix.md:197](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.ai/nodics.foundation/modules/nSetup/llm/standards/nodics-structure-matrix.md:197), [nodics.ai/nodics.foundation/modules/nSetup/llm/contracts/module-group-participation-contract.md:69](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.ai/nodics.foundation/modules/nSetup/llm/contracts/module-group-participation-contract.md:69)

### AUD-06 — P2 — nodics.docs generated context is stale

- [ ] **OPEN — analysis only** (confirmed gate failure).

The canonical llm:validate command fails: generated inventory declares 451 owned files; the current owner has 452. The missing item is a tracked evidence file, not an ignored local artifact. The complete owner scan found 231 passing contexts and this one stale context; the fixture package without generated context is not a production module.

**Existing-owner correction:** Regenerate the affected source-derived context with the existing owner command after the final source/evidence set is settled.

**Closure evidence:** Run llm:validate again and retain a current fingerprint. Do not hand-edit generated manifests to manufacture a pass.

**Source:** [nodics.ai/nodics.docs/test/evidence/semantic-documentation-path-case-revalidation-2026-11-13.json:1](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.ai/nodics.docs/test/evidence/semantic-documentation-path-case-revalidation-2026-11-13.json:1), [nodics.ai/nodics.foundation/modules/nTooling/test/moduleLlmContext.test.js:63](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.ai/nodics.foundation/modules/nTooling/test/moduleLlmContext.test.js:63)

### AUD-07 — P2 — Nine maintained local documentation links do not resolve

- [ ] **OPEN — analysis only** (confirmed guidance defects).

The file-existence scan checked 1,859 local Markdown links outside fenced examples and found nine missing targets across nodics.docs, database, event, elastic, nService, Profile and Cron. The findings include incorrect relative depth and superseded documentation filenames. URL availability and heading anchors were not tested.

**Existing-owner correction:** Point each link to the current owning source/manifest-defined documentation entry. Preserve canonical IDs and published routes; do not recreate retired sources to satisfy links.

**Closure evidence:** All listed local targets resolve and source entrypoints lead to the correct owner. Published Axis/Nexus rendering is a separate live check.

**Source:** [nodics.ai/nodics.docs/README.md:56](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.ai/nodics.docs/README.md:56), [nodics.ai/nodics.foundation/modules/nDatabase/database/llm/contracts/README.md:244](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.ai/nodics.foundation/modules/nDatabase/database/llm/contracts/README.md:244), [nodics.ai/nodics.foundation/modules/nDatabase/database/llm/contracts/native-command-receipts.md:51](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.ai/nodics.foundation/modules/nDatabase/database/llm/contracts/native-command-receipts.md:51), [nodics.ai/nodics.foundation/modules/nEvent/README.md:113](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.ai/nodics.foundation/modules/nEvent/README.md:113), [nodics.ai/nodics.foundation/modules/nSearch/elastic/README.md:7](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.ai/nodics.foundation/modules/nSearch/elastic/README.md:7), [nodics.ai/nodics.foundation/modules/nService/service-runtime-guide.md:234](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.ai/nodics.foundation/modules/nService/service-runtime-guide.md:234), [nodics.ai/nodics.platform/modules/profile/llm/contracts/README.md:15](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.ai/nodics.platform/modules/profile/llm/contracts/README.md:15), [nodics.ai/nodics.process/modules/cronjob/llm/contracts/inactive-schedule-drafts.md:11](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.ai/nodics.process/modules/cronjob/llm/contracts/inactive-schedule-drafts.md:11), [nodics.ai/nodics.process/modules/cronjob/llm/contracts/inactive-schedule-drafts.md:128](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.ai/nodics.process/modules/cronjob/llm/contracts/inactive-schedule-drafts.md:128)

### AUD-08 — P2 — Setup-observation guidance confuses reviewed plans with inert evidence

- [ ] **OPEN — analysis only** (confirmed contract contradiction).

nTooling calls these JSON envelopes inert receipts; nPublish defines the selected plan as reviewed read authority and BackOffice enforces its digest and stages. Revision 25 is an active checksummed plan. The other 22 JSON files are historical relative to the current Native selector. Treating every file as disposable test output would break the live contract.

**Existing-owner correction:** Reconcile existing nSetup/nTooling/nPublish guidance and classification. Keep plan derivation, validation and observation generic in existing owners. Keep exact deployment/profile/revision selections with the deployment. Historical snapshots belong with preserved evidence, not active config. No new registry or unproven plan store is proposed.

**Closure evidence:** Preserve current file bytes, selected checksum/revision, tenant/caller restrictions and profileDigest until a governed replacement is verified. Test unselected history cannot supply readiness or replay authority.

**Source:** [nodics.ai/nodics.foundation/modules/nTooling/AGENTS.md:24](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.ai/nodics.foundation/modules/nTooling/AGENTS.md:24), [nodics.ai/nodics.foundation/modules/nTooling/llm/contracts/tooling-governance-contracts.md:48](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.ai/nodics.foundation/modules/nTooling/llm/contracts/tooling-governance-contracts.md:48), [nodics.ai/nodics.foundation/modules/nPublish/llm/contracts/setup-observation.md:64](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.ai/nodics.foundation/modules/nPublish/llm/contracts/setup-observation.md:64), [nodics.ai/nodics.platform/modules/backoffice/src/service/defaultBackofficeApplicationInitializationService.js:3589](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.ai/nodics.platform/modules/backoffice/src/service/defaultBackofficeApplicationInitializationService.js:3589), [nodics.kickoff/envs/kickoffLocal/config/properties.js:66](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.kickoff/envs/kickoffLocal/config/properties.js:66)

### AUD-09 — P2 — Folder and documentation-authoring guidance is internally inconsistent

- [ ] **OPEN — analysis only** (confirmed contract/documentation drift).

module-standard still illustrates unversioned init/core/sample data directories and permits docs catalogues for documentation owners. Current module/data contracts require manifest-selected versioned records and prohibit parallel docs authoring. documentation-impact also calls CMS records derived artifacts before calling them canonical authored source. Five large module-root implementation guides create an additional placement/consolidation question, not permission to delete their content.

**Existing-owner correction:** Reconcile the existing canonical contracts, examples and validators around the already implemented CMS-record model. Inventory the five companion guides and preserve substantive content through the existing documentation migration/register process. Classify Nexus LIFECYCLE.md as a source contract rather than blindly applying a docs migration.

**Closure evidence:** One consistent folder/authoring rule, no new documentation authority or Markdown generator, preserved detail/routes/IDs, current checksums and rendered owner documentation.

**Source:** [nodics.ai/nodics.foundation/modules/nSetup/llm/standards/module-standard.md:34](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.ai/nodics.foundation/modules/nSetup/llm/standards/module-standard.md:34), [nodics.ai/nodics.foundation/modules/nSetup/llm/standards/module-standard.md:87](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.ai/nodics.foundation/modules/nSetup/llm/standards/module-standard.md:87), [nodics.ai/nodics.foundation/modules/nSetup/llm/contracts/documentation-impact-contract.md:498](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.ai/nodics.foundation/modules/nSetup/llm/contracts/documentation-impact-contract.md:498), [nodics.ai/nodics.foundation/modules/nSetup/llm/contracts/documentation-impact-contract.md:543](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.ai/nodics.foundation/modules/nSetup/llm/contracts/documentation-impact-contract.md:543)

### AUD-10 — P2 — The current source gates miss relevant errors and over-report harmless shapes

- [ ] **OPEN — analysis only** (confirmed validator coverage gap).

The structure purity check skips every topology module, missing AUD-03. Configuration-source inspection handles direct exported object literals and does not prove effective inheritance. The broad require warning flags Agora Apparel’s allowed own-pack publication JSON, and the activeModules warning flags valid optional compositions. Node syntax accepts duplicate object keys. Green principle/project gates therefore coexist with the confirmed findings.

**Existing-owner correction:** Extend the existing nTooling checks with module-aware, static AST coverage and known-contract classification. Distinguish source from generated output, supported own-data references from executable composition, and participation from optional composition. These audit scripts remain evidence tools, not a parallel production compliance authority.

**Closure evidence:** Add negative fixtures for both topology loops, duplicate methods and imported/indirected configuration; positive fixtures for inert own-data imports, optional compositions and generated directories.

**Source:** [nodics.ai/nodics.foundation/modules/nTooling/src/service/quality/defaultStructureComplianceQualityService.js:530](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.ai/nodics.foundation/modules/nTooling/src/service/quality/defaultStructureComplianceQualityService.js:530), [nodics.ai/nodics.foundation/modules/nTooling/src/service/quality/defaultDesignPrincipleAuditService.js:547](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.ai/nodics.foundation/modules/nTooling/src/service/quality/defaultDesignPrincipleAuditService.js:547), [nodics.ai/nodics.foundation/modules/nTooling/src/service/quality/defaultDesignPrincipleAuditService.js:573](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.ai/nodics.foundation/modules/nTooling/src/service/quality/defaultDesignPrincipleAuditService.js:573)

### AUD-11 — P3 — Generic Builder tooling still exposes sample-application names

- [ ] **OPEN — analysis only** (source genericity debt).

The generic frontend/customer coordinates still have agora/kickoff aliases, and every project receives an acceptance:agora-commerce:docker alias. This is sample naming in reusable tooling; it is not evidence that business runtime behavior requires Circa. Reference mentions in help text and documentation examples were not classified as runtime coupling.

**Existing-owner correction:** Use the existing neutral frontend/customer coordinates and canonical owner command names; review callers before retiring aliases. Keep demo CLI aliases in the reference project when they convey an actual project choice.

**Closure evidence:** Builder discovery and command catalogue tests work for a synthetic partner project without Circa/Agora/Kickoff identities. No Docker execution in this audit.

**Source:** [nodics.ai/nodics.foundation/modules/nTooling/src/service/applicationBuilder/defaultApplicationBuilderCatalogueService.js:195](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.ai/nodics.foundation/modules/nTooling/src/service/applicationBuilder/defaultApplicationBuilderCatalogueService.js:195), [nodics.ai/nodics.foundation/modules/nTooling/src/service/applicationBuilder/defaultApplicationBuilderCatalogueService.js:215](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.ai/nodics.foundation/modules/nTooling/src/service/applicationBuilder/defaultApplicationBuilderCatalogueService.js:215), [nodics.ai/nodics.foundation/modules/nTooling/src/service/command/defaultApplicationBuilderCommandService.js:245](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.ai/nodics.foundation/modules/nTooling/src/service/command/defaultApplicationBuilderCommandService.js:245), [nodics.ai/nodics.foundation/modules/nTooling/src/service/command/defaultProjectCommandService.js:313](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.ai/nodics.foundation/modules/nTooling/src/service/command/defaultProjectCommandService.js:313)

### AUD-12 — P2 — Seventeen setup presentation declarations repeat BackOffice defaults

- [ ] **OPEN — analysis only** (verified simplification candidate).

The existing describe consumer produces identical output after omitting 17 fields across the three Agora packs, Circa and kickoffdocs: default kind, approval/sample trigger defaults, plus the documentation profile’s default required trigger and server list. Four storefront requiredDataTrigger:USER values differ from the ACTIVATION fallback and must remain. The comparison isolates rendering, not readiness/profileDigest or runtime adoption.

**Existing-owner correction:** Keep reusable presentation defaults with BackOffice and remove only proven redundant later-layer declarations after the effective-profile/plan checks. If a default needs to be configurable, complete it in existing BackOffice properties rather than repeat it in every sample.

**Closure evidence:** The retained comparison covers display equivalence. Also compare effective profile semantics and requalify any changed observation digest; prove USER-triggered setup and approval requirements remain intact.

**Source:** [nodics.ai/nodics.platform/modules/backoffice/src/service/defaultBackofficeApplicationInitializationService.js:62](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.ai/nodics.platform/modules/backoffice/src/service/defaultBackofficeApplicationInitializationService.js:62), [nodics.kickoff/modules/agora.apparel/config/properties.js:1](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.kickoff/modules/agora.apparel/config/properties.js:1), [nodics.kickoff/modules/agora.electronics/config/properties.js:1](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.kickoff/modules/agora.electronics/config/properties.js:1), [nodics.kickoff/modules/agora.telco/config/properties.js:1](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.kickoff/modules/agora.telco/config/properties.js:1), [nodics.kickoff/modules/circa.ewaste/config/properties.js:1](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.kickoff/modules/circa.ewaste/config/properties.js:1), [nodics.kickoff/modules/kickoffCore/config/properties.js:1](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.kickoff/modules/kickoffCore/config/properties.js:1)

### AUD-13 — P3 — MongoDB scalar coupling escapes the database-provider boundary

- [ ] **OPEN — analysis only** (architecture follow-up).

The common controller template and 203 generated controllers import MongoDB ObjectId; Profile also inspects its prototype. These are scalar normalization/identity checks, not direct database connections or a confirmed data-write bypass. A synthetic current-driver get-by-ID call succeeded. The provider-neutral boundary remains coupled to one driver representation.

**Existing-owner correction:** Assess existing nDatabase identifier/scalar normalization seams. Any correction belongs in the source template/provider or Profile owner, followed by regeneration, not edits to 203 generated files or a new persistence authority.

**Closure evidence:** Verify current MongoDB behavior, malformed IDs, opaque provider identifiers and Profile digest/serialization safety before claiming provider neutrality.

**Source:** [nodics.ai/nodics.foundation/modules/nController/src/controller/common.js:13](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.ai/nodics.foundation/modules/nController/src/controller/common.js:13), [nodics.ai/nodics.platform/modules/profile/src/service/enterprise/defaultEnterpriseTeamAdministrationService.js:16](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.ai/nodics.platform/modules/profile/src/service/enterprise/defaultEnterpriseTeamAdministrationService.js:16), [nodics.ai/nodics.foundation/modules/nSetup/llm/contracts/nodics-principles.md:865](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.ai/nodics.foundation/modules/nSetup/llm/contracts/nodics-principles.md:865)

### AUD-14 — P3 — Some tracked data files are outside active manifest selections

- [ ] **OPEN — analysis only** (retention review).

There are 59 Framework and four Kickoff unselected tracked files. Two Framework files are non-release BackOffice source contributions, four Kickoff files are supported release descriptors, and 57 Framework files are older versioned payloads in bpm, installer, cronjob and rulesApi. Every active section passes its owner validator and all 307 checked prerequisite pins match. Applying the unreleased-v001-only validator to the released Framework is not an applicable release gate.

**Existing-owner correction:** Record explicit retention/disposition for old payloads using existing manifest/release rules. Preserve released immutable bytes and installed receipts. Do not treat a source-only inventory result as permission to remove or replay data.

**Closure evidence:** Current and retained releases remain valid, installed evidence is untouched, and the unselected/active distinction is explicit.

**Source:** [nodics.ai/nodics.copilot/modules/copilotApi/data/manifest.json:1](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.ai/nodics.copilot/modules/copilotApi/data/manifest.json:1), [nodics.ai/nodics.foundation/modules/nbpm/data/manifest.json:1](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.ai/nodics.foundation/modules/nbpm/data/manifest.json:1), [nodics.ai/nodics.platform/modules/installer/data/manifest.json:1](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.ai/nodics.platform/modules/installer/data/manifest.json:1), [nodics.ai/nodics.process/modules/cronjob/data/manifest.json:1](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.ai/nodics.process/modules/cronjob/data/manifest.json:1), [nodics.ai/nodics.rulesEngine/modules/rulesApi/data/manifest.json:1](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.ai/nodics.rulesEngine/modules/rulesApi/data/manifest.json:1), [nodics.ai/nodics.wcms/modules/media/data/manifest.json:1](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.ai/nodics.wcms/modules/media/data/manifest.json:1), [nodics.kickoff/modules/agora.apparel/data/manifest.json:1](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.kickoff/modules/agora.apparel/data/manifest.json:1), [nodics.kickoff/modules/agora.electronics/data/manifest.json:1](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.kickoff/modules/agora.electronics/data/manifest.json:1), [nodics.kickoff/modules/agora.telco/data/manifest.json:1](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.kickoff/modules/agora.telco/data/manifest.json:1), [nodics.kickoff/modules/circa.ewaste/data/manifest.json:1](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.kickoff/modules/circa.ewaste/data/manifest.json:1)

### AUD-15 — P2 — Circa acceptance scripts still contain reusable verification mechanics

- [ ] **OPEN — analysis only** (confirmed mixed ownership / consolidation candidate).

Six project scripts contain 1,227 lines of mixed scenario selection and mechanics. Examples are a custom readiness loop despite nTooling.waitForAcceptanceReady, source/header record indexing despite nImport inspection, generic owner-response unwrapping, and source-text heuristics for write-recovery qualification. The E01–E17 business mapping and exact sample identities are legitimate project fixtures; the entire 1,227 lines are not transferable.

**Existing-owner correction:** Reuse existing nTooling acceptance/topology/evidence and nImport release facilities; keep Product/Digital/Communication/Cron assertions with their owners. Preserve the Circa scenario map, explicit selections and execution consent in Kickoff. Extend existing owners only where a required seam is absent; do not create another coordinator layer.

**Closure evidence:** Owner tests must use neutral synthetic fixtures. Project adoption tests prove the same selected journey and denial behavior, including no automatic retries, imports, funding, publication or restart. No acceptance script was executed during this source audit.

**Source:** [nodics.kickoff/scripts/acceptance/adapters/circaCommunicationRuntimeRestartAdapter.mjs:15](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.kickoff/scripts/acceptance/adapters/circaCommunicationRuntimeRestartAdapter.mjs:15), [nodics.kickoff/scripts/acceptance/adapters/circaBiddingRepublishAdapter.mjs:36](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.kickoff/scripts/acceptance/adapters/circaBiddingRepublishAdapter.mjs:36), [nodics.kickoff/scripts/acceptance/prerequisites/circaDigitalBundlePublicationPrerequisite.mjs:17](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.kickoff/scripts/acceptance/prerequisites/circaDigitalBundlePublicationPrerequisite.mjs:17), [nodics.kickoff/scripts/acceptance/prerequisites/circaCouponReminderDeliveryPrerequisite.mjs:35](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.kickoff/scripts/acceptance/prerequisites/circaCouponReminderDeliveryPrerequisite.mjs:35), [nodics.kickoff/scripts/acceptance/prerequisites/circaWriteRecoveryResiliencePrerequisite.mjs:42](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.kickoff/scripts/acceptance/prerequisites/circaWriteRecoveryResiliencePrerequisite.mjs:42), [nodics.kickoff/scripts/acceptance/defaultProjectCircaEndToEndAcceptanceService.mjs:334](/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot/nodics.kickoff/scripts/acceptance/defaultProjectCircaEndToEndAcceptanceService.mjs:334)

## Correction order

1. Repair Discovery dispatch and nImport duplicate members; prove owner boundaries and add regression coverage to the existing gate.
2. Reconcile canonical guidance and scanner classifications, repair metadata/skeleton and maintained links, then regenerate stale owner context. Preserve guide detail and immutable release history.
3. Simplify the 17 presentation defaults, replace the two mapping loops and consolidate the mixed acceptance mechanisms through existing owners. Keep exact project selections, USER-triggered setup, qualification and destructive scope.
4. Move only inactive historical observations into existing evidence locations with hashes/provenance. Any active-plan simplification must use the current nPublish/BackOffice reviewed-plan workflow and revalidate the exact profile digest.
5. Run affected owner suites, effective Native configuration checks and authorized Axis/owner-API acceptance against the final candidate. Keep Docker runtime qualification deferred.

## Important non-findings

- Circa and the three Agora reference packs contain no tracked runtime src implementations. Kickoff’s only tracked src overlay is the Native physical-search-index configuration. Application acceptance scripts are separately assessed in AUD-15.
- All current declared release-file hashes and checked prerequisite pins match. Old unselected files are not permission to reset or replay installed data.
- No direct database-write bypass was established from the source scan: provider writes belong to nDatabase and the Profile matches are calls through its owner service wrappers. ObjectId coupling is reported separately as architecture debt.
- Empty kickoffApi/kickoffInt and structural hooks are intentional standard templates, not duplicate business logic.
- Source references to Nexus/Agora/Circa in guide copy, documentation routes and fixtures are not automatically project-specific runtime behavior.
- Qualification booleans, explicit simulation, provider selection, signed callers and reset residual lists must not be made permissive Framework defaults.

## Reproduction and status

Canonical command logs are retained beside this report. `audit-source.mjs` and `audit-owner-checks.cjs` are read-only diagnostic scripts producing audit evidence; they are not installed as Framework validators. `build-report.py` assembles the ledger. The starting inventory excludes these newly written evidence artifacts. A final source hash recheck records whether the audited candidate changed during analysis.

This report closes the analysis request only. All findings remain open until their listed closure evidence exists. Historical end-to-end trackers are not changed or requalified by this source audit.
