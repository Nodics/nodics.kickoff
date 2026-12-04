"""Build the audit ledger and review documents from retained read-only evidence."""
import collections, json, pathlib

OUT = pathlib.Path(__file__).parent
BASE = pathlib.Path('/Users/himkardwivedi/Apps/HimkarPrj/nodicsRoot')
FW, KO = 'nodics.ai', 'nodics.kickoff'
def read(name): return json.loads((OUT / (name + '.json')).read_text())
def save(name, data): (OUT / (name + '.json')).write_text(json.dumps(data, indent=2) + '\n')
def loc(repo, path, line=1): return {'repo': repo, 'path': path, 'line': line}
def link(item):
    return f"[{item['repo']}/{item['path']}:{item.get('line',1)}]({BASE/item['repo']/item['path']}:{item.get('line',1)})"

findings=[]
def finding(code, priority, category, title, evidence, conclusion, correction, validation):
    findings.append(dict(code=code, priority=priority, category=category, status='OPEN — analysis only', title=title,
                         evidence=evidence, conclusion=conclusion, correction=correction, validation=validation))

finding('AUD-01','P1','confirmed defect','Discovery retirement controller recurses instead of dispatching',
 [loc(FW,'nodics.discovery/modules/discoveryProjection/src/controller/defaultDiscoveryPhysicalRetirementController.js',23),loc(FW,'nodics.discovery/modules/discoveryProjection/src/controller/defaultDiscoveryPhysicalRetirementController.js',35)],
 'The second execute member replaces the request adapter and calls itself. All six exposed controller actions produced RangeError in an isolated invocation; the synthetic owner was never called. This is a code-path reproduction, not a live API test.',
 'Keep dispatch and the public execute action as distinct exported members in the existing controller. Retain fixed operation names, authenticated identity and tenant fencing. Add duplicate-member detection to the existing source gate.',
 'Exercise all six mappings, callback and Promise paths, mismatched tenant rejection and owner failures with the real controller. Then verify admitted and denied requests through the existing owner APIs.')
finding('AUD-02','P2','confirmed source duplication','nImport declares two authority methods twice',
 [loc(FW,'nodics.foundation/modules/nData/nImport/import/src/service/release/defaultDataReleaseService.js',1438),loc(FW,'nodics.foundation/modules/nData/nImport/import/src/service/release/defaultDataReleaseService.js',1519)],
 'hasStagedSourceWriteAccess and executeStagedSourceOperation each occur twice in the same exported object. JavaScript silently selects the later definition. The inspected implementations appear equivalent today, but the first copies are dead and can conceal future fixes.',
 'Retain one canonical implementation of each method within nImport. Do not alter sealed release, tenant, schema, operator-group or awaited-operation checks.',
 'Run owner Staged-source authority, negative privilege and recovery tests; ensure the source gate rejects duplicate exported members. Three additional duplicate keys in test stubs are separately enumerated in duplicate-object-keys.json.')
finding('AUD-03','P2','confirmed contract violation','Two topology property files execute application composition loops',
 [loc(KO,'envs/kickoffLocal/platformServer/config/properties.js',9),loc(KO,'envs/kickoffLocal/platformServer/config/properties.js',265),loc(KO,'envs/kickoffDockerLocal/config/properties.js',14),loc(KO,'envs/kickoffDockerLocal/config/properties.js',27),loc(FW,'nodics.foundation/modules/nConfig/llm/contracts/configuration-inheritance-contract.md',218)],
 'Native uses a Map and map() to replace six reviewed release selections; Docker source uses a Set and map() to replace four network selections. nConfig explicitly requires declarative property contributions without project composition loops. The exact replacement choices are deployment facts, not Framework defaults.',
 'Express the exact selections through existing declarative replacement/keyed configuration or existing owner composition facilities. Keep the six Native choices and four Docker choices distinct. Do not copy their names into Framework or invent another builder.',
 'Compare effective selected packages, ordering, prerequisites, reset scope and setup profile digests before/after. Refresh an approved observation plan if its profile digest changes. Docker live testing remains paused.')
finding('AUD-04','P2','confirmed metadata gap','Thirteen authored source surfaces are missing from nodics.owns',
 [],
 'Twelve Framework warnings concern tracked source in commerceSearchCore, paymentCore, copilotKnowledge, discoveryConfig, discoveryProjection, discoveryPublication and installer. One Kickoff warning concerns the intentional Native search-index overlay. Fifty-one other Kickoff warnings concern generated, untracked runtime surfaces and are not authored ownership defects.',
 'Correct the eight owning package declarations to describe their actual surfaces. Keep the Native physical-index differences in its environment. Do not add service/controller/facade ownership merely to silence generated-directory warnings.',
 'Re-run metadata and structure checks against tracked and generated paths separately; verify loader eligibility and effective registrations remain unchanged.')
finding('AUD-05','P3','confirmed structure gap','The structural envs container lacks the three standard config files',
 [loc(KO,'envs/package.json'),loc(FW,'nodics.foundation/modules/nSetup/llm/standards/nodics-structure-matrix.md',197),loc(FW,'nodics.foundation/modules/nSetup/llm/contracts/module-group-participation-contract.md',69)],
 'The existing structure validator reports missing properties.js, prescripts.js and postscripts.js under envs/config. The folder matrix requires the standard skeleton; structural-group rules independently prohibit loading or contributing these files at runtime.',
 'Restore only the inert standard skeleton, preserving runtimeModule:false and loadableByNodicsModuleLoader:false. This is not a reason to introduce environment defaults at the structural container.',
 'Structure checks pass and effective configuration/load order still exclude the structural envs group.')
finding('AUD-06','P2','confirmed gate failure','nodics.docs generated context is stale',
 [loc(FW,'nodics.docs/test/evidence/semantic-documentation-path-case-revalidation-2026-11-13.json'),loc(FW,'nodics.foundation/modules/nTooling/test/moduleLlmContext.test.js',63)],
 'The canonical llm:validate command fails: generated inventory declares 451 owned files; the current owner has 452. The missing item is a tracked evidence file, not an ignored local artifact. The complete owner scan found 231 passing contexts and this one stale context; the fixture package without generated context is not a production module.',
 'Regenerate the affected source-derived context with the existing owner command after the final source/evidence set is settled.',
 'Run llm:validate again and retain a current fingerprint. Do not hand-edit generated manifests to manufacture a pass.')
finding('AUD-07','P2','confirmed guidance defects','Nine maintained local documentation links do not resolve',
 [],
 'The file-existence scan checked 1,859 local Markdown links outside fenced examples and found nine missing targets across nodics.docs, database, event, elastic, nService, Profile and Cron. The findings include incorrect relative depth and superseded documentation filenames. URL availability and heading anchors were not tested.',
 'Point each link to the current owning source/manifest-defined documentation entry. Preserve canonical IDs and published routes; do not recreate retired sources to satisfy links.',
 'All listed local targets resolve and source entrypoints lead to the correct owner. Published Axis/Nexus rendering is a separate live check.')
finding('AUD-08','P2','confirmed contract contradiction','Setup-observation guidance confuses reviewed plans with inert evidence',
 [loc(FW,'nodics.foundation/modules/nTooling/AGENTS.md',24),loc(FW,'nodics.foundation/modules/nTooling/llm/contracts/tooling-governance-contracts.md',48),loc(FW,'nodics.foundation/modules/nPublish/llm/contracts/setup-observation.md',64),loc(FW,'nodics.platform/modules/backoffice/src/service/defaultBackofficeApplicationInitializationService.js',3589),loc(KO,'envs/kickoffLocal/config/properties.js',66)],
 'nTooling calls these JSON envelopes inert receipts; nPublish defines the selected plan as reviewed read authority and BackOffice enforces its digest and stages. Revision 25 is an active checksummed plan. The other 22 JSON files are historical relative to the current Native selector. Treating every file as disposable test output would break the live contract.',
 'Reconcile existing nSetup/nTooling/nPublish guidance and classification. Keep plan derivation, validation and observation generic in existing owners. Keep exact deployment/profile/revision selections with the deployment. Historical snapshots belong with preserved evidence, not active config. No new registry or unproven plan store is proposed.',
 'Preserve current file bytes, selected checksum/revision, tenant/caller restrictions and profileDigest until a governed replacement is verified. Test unselected history cannot supply readiness or replay authority.')
finding('AUD-09','P2','confirmed contract/documentation drift','Folder and documentation-authoring guidance is internally inconsistent',
 [loc(FW,'nodics.foundation/modules/nSetup/llm/standards/module-standard.md',34),loc(FW,'nodics.foundation/modules/nSetup/llm/standards/module-standard.md',87),loc(FW,'nodics.foundation/modules/nSetup/llm/contracts/documentation-impact-contract.md',498),loc(FW,'nodics.foundation/modules/nSetup/llm/contracts/documentation-impact-contract.md',543)],
 'module-standard still illustrates unversioned init/core/sample data directories and permits docs catalogues for documentation owners. Current module/data contracts require manifest-selected versioned records and prohibit parallel docs authoring. documentation-impact also calls CMS records derived artifacts before calling them canonical authored source. Five large module-root implementation guides create an additional placement/consolidation question, not permission to delete their content.',
 'Reconcile the existing canonical contracts, examples and validators around the already implemented CMS-record model. Inventory the five companion guides and preserve substantive content through the existing documentation migration/register process. Classify Nexus LIFECYCLE.md as a source contract rather than blindly applying a docs migration.',
 'One consistent folder/authoring rule, no new documentation authority or Markdown generator, preserved detail/routes/IDs, current checksums and rendered owner documentation.')
finding('AUD-10','P2','confirmed validator coverage gap','The current source gates miss relevant errors and over-report harmless shapes',
 [loc(FW,'nodics.foundation/modules/nTooling/src/service/quality/defaultStructureComplianceQualityService.js',530),loc(FW,'nodics.foundation/modules/nTooling/src/service/quality/defaultDesignPrincipleAuditService.js',547),loc(FW,'nodics.foundation/modules/nTooling/src/service/quality/defaultDesignPrincipleAuditService.js',573)],
 'The structure purity check skips every topology module, missing AUD-03. Configuration-source inspection handles direct exported object literals and does not prove effective inheritance. The broad require warning flags Agora Apparel’s allowed own-pack publication JSON, and the activeModules warning flags valid optional compositions. Node syntax accepts duplicate object keys. Green principle/project gates therefore coexist with the confirmed findings.',
 'Extend the existing nTooling checks with module-aware, static AST coverage and known-contract classification. Distinguish source from generated output, supported own-data references from executable composition, and participation from optional composition. These audit scripts remain evidence tools, not a parallel production compliance authority.',
 'Add negative fixtures for both topology loops, duplicate methods and imported/indirected configuration; positive fixtures for inert own-data imports, optional compositions and generated directories.')
finding('AUD-11','P3','source genericity debt','Generic Builder tooling still exposes sample-application names',
 [loc(FW,'nodics.foundation/modules/nTooling/src/service/applicationBuilder/defaultApplicationBuilderCatalogueService.js',195),loc(FW,'nodics.foundation/modules/nTooling/src/service/applicationBuilder/defaultApplicationBuilderCatalogueService.js',215),loc(FW,'nodics.foundation/modules/nTooling/src/service/command/defaultApplicationBuilderCommandService.js',245),loc(FW,'nodics.foundation/modules/nTooling/src/service/command/defaultProjectCommandService.js',313)],
 'The generic frontend/customer coordinates still have agora/kickoff aliases, and every project receives an acceptance:agora-commerce:docker alias. This is sample naming in reusable tooling; it is not evidence that business runtime behavior requires Circa. Reference mentions in help text and documentation examples were not classified as runtime coupling.',
 'Use the existing neutral frontend/customer coordinates and canonical owner command names; review callers before retiring aliases. Keep demo CLI aliases in the reference project when they convey an actual project choice.',
 'Builder discovery and command catalogue tests work for a synthetic partner project without Circa/Agora/Kickoff identities. No Docker execution in this audit.')
finding('AUD-12','P2','verified simplification candidate','Seventeen setup presentation declarations repeat BackOffice defaults',
 [loc(FW,'nodics.platform/modules/backoffice/src/service/defaultBackofficeApplicationInitializationService.js',62)],
 'The existing describe consumer produces identical output after omitting 17 fields across the three Agora packs, Circa and kickoffdocs: default kind, approval/sample trigger defaults, plus the documentation profile’s default required trigger and server list. Four storefront requiredDataTrigger:USER values differ from the ACTIVATION fallback and must remain. The comparison isolates rendering, not readiness/profileDigest or runtime adoption.',
 'Keep reusable presentation defaults with BackOffice and remove only proven redundant later-layer declarations after the effective-profile/plan checks. If a default needs to be configurable, complete it in existing BackOffice properties rather than repeat it in every sample.',
 'The retained comparison covers display equivalence. Also compare effective profile semantics and requalify any changed observation digest; prove USER-triggered setup and approval requirements remain intact.')
finding('AUD-13','P3','architecture follow-up','MongoDB scalar coupling escapes the database-provider boundary',
 [loc(FW,'nodics.foundation/modules/nController/src/controller/common.js',13),loc(FW,'nodics.platform/modules/profile/src/service/enterprise/defaultEnterpriseTeamAdministrationService.js',16),loc(FW,'nodics.foundation/modules/nSetup/llm/contracts/nodics-principles.md',865)],
 'The common controller template and 203 generated controllers import MongoDB ObjectId; Profile also inspects its prototype. These are scalar normalization/identity checks, not direct database connections or a confirmed data-write bypass. A synthetic current-driver get-by-ID call succeeded. The provider-neutral boundary remains coupled to one driver representation.',
 'Assess existing nDatabase identifier/scalar normalization seams. Any correction belongs in the source template/provider or Profile owner, followed by regeneration, not edits to 203 generated files or a new persistence authority.',
 'Verify current MongoDB behavior, malformed IDs, opaque provider identifiers and Profile digest/serialization safety before claiming provider neutrality.')
finding('AUD-14','P3','retention review','Some tracked data files are outside active manifest selections',
 [],
 'There are 59 Framework and four Kickoff unselected tracked files. Two Framework files are non-release BackOffice source contributions, four Kickoff files are supported release descriptors, and 57 Framework files are older versioned payloads in bpm, installer, cronjob and rulesApi. Every active section passes its owner validator and all 307 checked prerequisite pins match. Applying the unreleased-v001-only validator to the released Framework is not an applicable release gate.',
 'Record explicit retention/disposition for old payloads using existing manifest/release rules. Preserve released immutable bytes and installed receipts. Do not treat a source-only inventory result as permission to remove or replay data.',
 'Current and retained releases remain valid, installed evidence is untouched, and the unselected/active distinction is explicit.')
finding('AUD-15','P2','confirmed mixed ownership / consolidation candidate','Circa acceptance scripts still contain reusable verification mechanics',
 [loc(KO,'scripts/acceptance/adapters/circaCommunicationRuntimeRestartAdapter.mjs',15),loc(KO,'scripts/acceptance/adapters/circaBiddingRepublishAdapter.mjs',36),loc(KO,'scripts/acceptance/prerequisites/circaDigitalBundlePublicationPrerequisite.mjs',17),loc(KO,'scripts/acceptance/prerequisites/circaCouponReminderDeliveryPrerequisite.mjs',35),loc(KO,'scripts/acceptance/prerequisites/circaWriteRecoveryResiliencePrerequisite.mjs',42),loc(KO,'scripts/acceptance/defaultProjectCircaEndToEndAcceptanceService.mjs',334)],
 'Six project scripts contain 1,227 lines of mixed scenario selection and mechanics. Examples are a custom readiness loop despite nTooling.waitForAcceptanceReady, source/header record indexing despite nImport inspection, generic owner-response unwrapping, and source-text heuristics for write-recovery qualification. The E01–E17 business mapping and exact sample identities are legitimate project fixtures; the entire 1,227 lines are not transferable.',
 'Reuse existing nTooling acceptance/topology/evidence and nImport release facilities; keep Product/Digital/Communication/Cron assertions with their owners. Preserve the Circa scenario map, explicit selections and execution consent in Kickoff. Extend existing owners only where a required seam is absent; do not create another coordinator layer.',
 'Owner tests must use neutral synthetic fixtures. Project adoption tests prove the same selected journey and denial behavior, including no automatic retries, imports, funding, publication or restart. No acceptance script was executed during this source audit.')

inventory=read('file-inventory'); modules=read('module-inventory'); static=read('file-static-checks')
structures={FW:read('framework-structure'),KO:read('kickoff-structure')}
metadata=[]
for repo, report in structures.items():
 for row in report['findings']:
  if row['code']=='owns-missing-source':
   source=row['message'].split('`')[1]; prefix=row['module']+'/'+source+'/'
   tracked=[f['path']for f in inventory if f['repo']==repo and f['path'].startswith(prefix)]
   metadata.append({**row,'repo':repo,'trackedSourceFiles':tracked,'disposition':'authored metadata gap' if tracked else 'generated/untracked runtime surface; not an authored gap'})
   if tracked:findings[3]['evidence'].append(loc(repo,row['module']+'/package.json'))
save('structure-reconciliation',metadata)
for item in read('maintained-link-checks')['missing']: findings[6]['evidence'].append(loc(item['repo'],item['path'],item['line']))
for item in read('setup-presentation-default-comparison')['results']: findings[11]['evidence'].append(loc(KO,item['file']))
for item in read('data-file-integrity'):
 if item['unselectedTrackedFiles']: findings[13]['evidence'].append(loc(item['repo'],item['path']))
for item in findings:
 item['evidence']=list({(x['repo'],x['path'],x['line']):x for x in item['evidence']}.values())
save('findings',findings)

default_paths={(r['file'],'backofficeApplicationInitialization.profiles.'+r['profile']+'.'+key)
 for r in read('setup-presentation-default-comparison')['results'] for key in r['removedDefaultEquivalentPaths']}
framework_leaves=read('framework-configuration-leaves'); owners=collections.defaultdict(set)
for leaf in framework_leaves: owners[leaf['key'].split('.')[0]].add(leaf['module'])
config=read('kickoff-configuration-leaves')
for leaf in config:
 key=leaf['key']; top=key.split('.')[0]
 leaf['frameworkNamespaceContributors']=sorted(owners[top]) or (['config — existing runtime-role loader'] if top=='runtimeRole' else [])
 if (leaf['path'],key) in default_paths: classification='existing consumer default; omission candidate (AUD-12)'
 elif leaf['status']=='dynamic-unresolved': classification='imperative composition; retain exact choices and refactor expression (AUD-03)'
 elif key.endswith('.qualified'): classification='explicit qualification gate; do not promote true to a universal default'
 elif top=='tooling': classification='acceptance fixture/selection; generic runner belongs to existing owner'
 elif top in ['localResetProvider','backofficeLocalReset','redisLocalResetMaintenance']: classification='bounded maintenance/reset scope; no discovery-based widening'
 elif top in ['backofficeApplicationInitialization','backofficeFunctionalModuleActivationData','data','cms','publish']: classification='owner-defined composition/release/publication selection; mixed fields need owner-aware reduction'
 elif top in ['eWaste','locationMapConfiguration']: classification='application policy/identity/integration delta over implementing owner'
 elif top in ['credentials','runtimeConfigurationSchemas','profileExternalIdentity','smtpCommsProvider','stripeProvider']: classification='credential/provider selection; retain references and true deployment differences'
 else: classification='deployment/business-policy delta over existing owner; not proven duplicate'
 leaf['disposition']=classification
save('configuration-disposition',config)

static_by={(x['repo'],x['path']):x for x in static}; issues=collections.defaultdict(set)
for finding in findings:
 for source in finding['evidence']: issues[(source['repo'],source['path'])].add(finding['code'])
for file in inventory:
 file['checks']=static_by[(file['repo'],file['path'])]
 if file['path'].endswith('/test/fixtures/multi-format/invalid-records.json'):
  file['checks']['interpretation']='expected negative fixture; multiFormatDataProcessors.test.js:157 consumes it'
 file['findings']=sorted(issues[(file['repo'],file['path'])])
 file['reviewDepth']='file inventory, source screening and applicable automated checks; targeted semantic review where cited'
 file['contractFamily']=('configuration inheritance/default ownership' if file['artifact'] in ['properties','supplemental-configuration','lifecycle-script-map'] else 'data manifest/documentation/Media ownership' if file['artifact'].startswith('data-') else 'module metadata/loader participation' if file['artifact']=='package-metadata' else 'runtime layer/export/provider ownership' if file['artifact'].startswith('source-') else 'test/evidence ownership' if file['artifact'].startswith('test-') else 'module documentation and artifact placement')
save('file-review-ledger',inventory)

rows=['# Module and submodule audit coverage','',
 'This catalogue covers all tracked package boundaries. “No scoped finding” means no issue was identified by the retained source checks; it is not a live functional or security certification. The root repositories and one test fixture are explicitly included.','',
 '| Repository / package boundary | Kind | Files | Tracked JS/JSON syntax | Findings attached to owned files |',
 '| --- | --- | ---: | --- | --- |']
for module in modules:
 files=[f for f in inventory if f['repo']==module['repo'] and f['moduleRoot']==module['moduleRoot']]
 codes=sorted(set(c for f in files for c in f['findings']))
 actual_fail=[f for f in files if f['checks']['syntax']=='fail' and 'interpretation' not in f['checks']]
 module['scopedFindings']=codes;module['sourceCheckStatus']='finding' if codes or actual_fail else 'no scoped finding'
 module['runtimeAcceptance']='not assessed by this source audit'
 label=module['repo']+'/'+module['moduleRoot']
 if '/test/fixtures/' in module['moduleRoot']:label+=' (fixture)'
 rows.append(f"| `{label}` | {module['kind']} | {len(files)} | {'FAIL' if actual_fail else 'Pass / not applicable'} | {', '.join(codes) or 'No scoped finding'} |")
save('module-review-ledger',modules);(OUT/'MODULES.md').write_text('\n'.join(rows)+'\n')

rows=['# Kickoff configuration disposition','',
 'All 28 tracked properties.js files were screened and classified. The leaf ledger resolves static local references and treats arrays and `$config` bindings as single leaves; it is not a count of unique business settings. Empty standard exports contribute zero leaves. Four reference-pack USER-trigger choices remain intentional overrides.','',
 '| Property file | Lines | Export leaf occurrences | Disposition |','| --- | ---: | ---: | --- |']
for f in [x for x in inventory if x['repo']==KO and x['artifact']=='properties']:
 leaves=[x for x in config if x['path']==f['path']]
 if not leaves: disposition='Retain inert standard skeleton / intentional extension template.'
 elif f['path']=='config/properties.js':disposition='Retain exact reset-provider deployment scope; nSystem/BackOffice own the mechanics.'
 elif f['path'].startswith('modules/agora.'):disposition='Retain sample presentation, media and exact release selections; three presentation defaults are omission candidates (AUD-12).'
 elif f['path'].startswith('modules/circa.'):disposition='Retain Circa identities/data/policy selections; three presentation defaults are omission candidates. Review generic prerequisite facts with eWaste/nImport.'
 elif f['path'].startswith('modules/kickoffCore/'):disposition='Mixed composition, fixtures and bounded reset inventory. Five presentation defaults are omission candidates; preserve destructive scope and active selections.'
 elif f['path']=='envs/kickoffLocal/platformServer/config/properties.js':disposition='Retain deployment callers/choices; replace six-entry remapping logic using existing declarative contract (AUD-03). One equal literal API exposure flag is not proven removable.'
 elif f['path']=='envs/kickoffDockerLocal/config/properties.js':disposition='Static review only: retain Docker differences; replace four-entry remapping logic (AUD-03). Docker runtime testing paused.'
 elif f['path'].startswith('envs/kickoffDockerLocal/'):disposition='Static review only: scoped runtime identity, endpoints, policy and feature deltas. Preserve unqualified/off states; Docker runtime testing paused.'
 else:disposition='Retain actual Native role, identity, endpoint, selected provider, policy and qualification deltas; reusable defaults remain owner contributions.'
 rows.append(f"| `{f['path']}` | {f['lines']} | {len(leaves)} | {disposition} |")
rows += ['', '## Supplemental configuration files','',
 '| File/group | Files | Bytes | Disposition |','| --- | ---: | ---: | --- |',
 '| `config/circa-setup-data-packages.json` | 1 | 19,055 | Mixed application composition: keep exact chosen releases; derive/reuse standard release and preparation facts through existing owners. Do not promote the Circa list to Framework. |',
 '| `envs/kickoffLocal/config/circaRuntimeOverrides.json` | 1 | 2,537 | Explicitly required by nearest Native AGENTS.md; real demo/environment differences. Reconcile that approved sharing convention with the stricter generic placement guidance before restructuring. |',
 '| `envs/kickoffLocal/config/circaReviewedCatalogue.json` | 1 | 23,965 | Exact reviewed rollout selection, not a framework default. Current README describes its purpose. Keep exact publication identities; assess existing governed data/selection placement. |',
 '| Selected `circa-native-reviewed-revision-25.json` | 1 | 232,226 | Active checksummed read-authority plan under current nPublish contract. Preserve until governed replacement passes. |',
 '| Remaining setup-observation JSON snapshots | 22 | 3,932,354 | Historical relative to current Native selection. Candidate relocation to existing evidence locations with original bytes/provenance preserved. Not Framework defaults. |',
 '', '## What can be made generic','',
 '1. BackOffice presentation defaults: 17 source-traced omission candidates, verified with the real describe consumer in isolation. No claim that active profile digests remain unchanged.',
 '2. Setup plan construction/observation and data-release metadata belong to existing BackOffice, nPublish and nImport owners. Circa currently selects 62 setup descriptors, including 38 non-Circa releases; Native adds 31 preparation prerequisites including 11 Framework releases, and the identity profile lists 27 owner role/access releases. These counts overlap and are not a count of movable settings. The release identity, approved version and tenant/runtime routing remain explicit choices.',
 '3. Acceptance orchestration, readiness waits, source inspection and shared response/evidence handling in six project scripts need owner consolidation (AUD-15). The 1,227 mixed lines include legitimate business fixtures and cannot all be moved.',
 '4. Two project composition loops need declarative expression, preserving their exact selections. No new config directory, registry, coordinator or loader is needed.',
 '5. Historical snapshots account for 86.89% of config-directory bytes; their relocation is evidence hygiene, not movement of defaults to Framework.',
 '', '## What stays project/environment owned','',
 'Reference branding, customer/sample records, selected stores/catalogues/queues/reward programmes, real endpoint and topology differences, credential references, approved release pins, caller/tenant scope, explicit opt-ins, provider qualification, simulation enablement, physical index names and bounded reset/residual-model scope. An empty extension template is not duplication. USER-triggered setup and publication approval remain explicit and independently enforced.',
 '', '## Interpretation of the leaf comparison','',
 'The 2,132 resolved export leaf occurrences comprise 880 exact Framework paths with different source values, 1,249 paths without an exact leaf match (mostly named collection entries, not missing owners), two executable composition expressions, and one equal literal candidate. The latter is moduleInternal API exposure on Platform; different Framework contributors set both true and false, so equality against any one contributor is insufficient proof of redundancy. Semantic consumer comparison additionally found the 17 presentation defaults. No bulk-removal percentage is justified.',
 '', 'Machine-readable detail: [configuration-disposition.json](configuration-disposition.json), including namespace contributors and per-leaf classification.']
(OUT/'CONFIGURATION.md').write_text('\n'.join(rows)+'\n')

rows=['# Framework and Kickoff source compliance audit — 2026-11-14','',
 '**Result: not fully compliant. Analysis is complete for the declared tracked-file scope; remediation and live requalification are not performed.**','',
 f"Framework candidate: `{read('inventory-summary')['scope'][0]['head']}`. Kickoff candidate: `{read('inventory-summary')['scope'][1]['head']}`.",
 '', '## Scope and evidence boundary','',
 'The audit inventoried and read all **10,551 tracked files**: 9,572 in Framework and 979 in Kickoff. It covers **236 package boundaries**: 233 production module/submodule boundaries, two repository roots and one test fixture. All 234 properties files, 468 lifecycle maps, 105 data manifests, source layers, maintained guidance, tests, assets and repository artifacts are classified in the file ledger. Of the tracked files, 609 are generated runtime outputs and are distinguished from their source templates.',
 '', 'Every tracked file has a SHA-256, owner, artifact class and applicable check result. Automated reading/parsing is not represented as manual semantic inspection of every line. Semantic inspection targeted the owning contracts, all configuration families, source references, active plan consumer, unexpected artifacts and every reported anomaly. Binary assets received integrity/ownership screening, not visual review. Ignored dependencies, private configuration, runtime databases and other frontend repositories are outside this source scope.',
 '', 'No runtime was started, restarted, imported, published or reset. No API/database mutations, source fixes, Git commits or promotions were performed. Docker files were statically inspected; **Docker testing remains paused**. Source-only projections used the existing nConfig/nTooling test harness without starting servers. This is not a replacement for Native Local acceptance or a full release gate.',
 '', '## Evidence index','',
 '- [Findings and correction checklist](#findings-and-correction-checklist)',
 '- [All module/submodule results](MODULES.md)',
 '- [Every Kickoff property file and configuration disposition](CONFIGURATION.md)',
 '- [Full per-file review ledger](file-review-ledger.json)',
 '- [Machine-readable findings](findings.json)',
 '- [Canonical release-section validation](canonical-data-section-checks.json)',
 '- [Structure warning reconciliation](structure-reconciliation.json)',
 '', '## Current checks','',
 '| Check | Result | Meaning / limitation |','| --- | --- | --- |',
 '| Existing Framework design-principle audit | PASS | Declared AST/governance rules only; not all semantic rules. |',
 '| Existing Kickoff project validation | PASS; 78 commands | Project registry/source validation; no command execution. |',
 '| Framework module metadata | PASS; 206 packages | The dedicated test has narrower ownership-surface coverage than structure audit. |',
 '| Existing Framework JavaScript syntax | PASS; 7,640 filesystem files | Includes additional generated files; tracked scope has a separate complete parse. |',
 '| Tracked JS/JSON parse | 8,028 JS-family files pass; 687 of 688 JSON pass | The remaining JSON is the intentionally malformed nImport negative fixture, consumed by its test. |',
 '| Owner release checks | 279 DATA_RELEASE, 73 CONTENT_PACK and six SOURCE_CONTRIBUTION envelopes pass | All 358 active sections inspected with existing owner functions; contribution envelopes do not imply live activation. |',
 '| Release file integrity and dependency pins | 1,727 declared file checks and 307 prerequisite pins pass | Source evidence only; no installed-state or provider qualification claim. |',
 '| Existing configuration suites | 75 tests pass | Scope/inheritance/default/owner checks, including static topology variants; no Docker runtime execution. |',
 '| Generated context | FAIL for nodics.docs | 451 vs 452 tracked owned files; full per-owner results retained. |',
 '| Structure scan | Three errors, 67 warnings before interpretation | Three missing inert envs skeleton files; 13 authored ownership omissions. The other 54 warnings are generated surfaces or supported compositions/imports. |',
 '| Maintained local links | Nine missing targets out of 1,859 checked | External URLs and heading anchors not checked. |',
 '| Duplicate object members | Three production members; three test-stub members | Discovery reproduction fails all six actions; nImport duplicates are dead copies. |',
 '', 'An exploratory unreleased-baseline check rejects the released Framework’s old/new documentation roots. That v001-only check is not an applicable release failure for this candidate. Current sections and their dependencies were checked individually instead. The same baseline check passes for the selected Kickoff source (90 sections).',
 '', '## Configuration conclusion','',
 'Most of the visible configuration bulk is **not reusable defaults**. Kickoff has 110 tracked config-tree files totaling 4,525,701 bytes. Its 28 property files total 277,752 bytes; 56 lifecycle maps complete the standard skeleton. The 26 extra JSON files include 23 setup-observation files totaling 4,164,580 bytes (**92.02%** of config-tree size). Twenty-two historical snapshots alone total 3,932,354 bytes (**86.89%**).',
 '', 'The correct reduction is to preserve historical evidence outside active configuration, make existing Framework owners generate/inspect generic plans and release facts, consolidate shared acceptance mechanics, and remove source-proven repeated defaults. Copying Circa’s snapshots, identities, selected releases or approved caller scopes into Framework would violate the same ownership principle.',
 '', '**Quantified immediate candidate:** 17 redundant presentation fields across five profiles, verified through the existing BackOffice describe consumer. **Confirmed declarative violation:** two topology files execute application-specific mapping loops. **Broader genericity candidate:** six project acceptance scripts contain 1,227 mixed lines; only the reusable mechanism portions belong with their existing owners. See CONFIGURATION.md for retained values and migration limits.',
 '', '## Existing contract basis','',
 'The audit uses the current nSetup principles, module structure/matrix, module-group participation, data manifest, customer configuration classification and documentation-impact contracts; nConfig configuration inheritance; nPublish setup observation; nTooling governance; and nearest module/project AGENTS guidance. No new architectural layer, configuration registry, publication authority or folder convention is proposed. Contradictory existing wording is itself recorded as a finding.',
 '', '## Findings and correction checklist','']
for f in findings:
 rows += [f"### {f['code']} — {f['priority']} — {f['title']}",'',f"- [ ] **{f['status']}** ({f['category']}).",'',f['conclusion'],'', '**Existing-owner correction:** '+f['correction'],'', '**Closure evidence:** '+f['validation'],'', '**Source:** '+', '.join(link(x) for x in f['evidence']), '']
rows += ['## Correction order','',
 '1. Repair Discovery dispatch and nImport duplicate members; prove owner boundaries and add regression coverage to the existing gate.',
 '2. Reconcile canonical guidance and scanner classifications, repair metadata/skeleton and maintained links, then regenerate stale owner context. Preserve guide detail and immutable release history.',
 '3. Simplify the 17 presentation defaults, replace the two mapping loops and consolidate the mixed acceptance mechanisms through existing owners. Keep exact project selections, USER-triggered setup, qualification and destructive scope.',
 '4. Move only inactive historical observations into existing evidence locations with hashes/provenance. Any active-plan simplification must use the current nPublish/BackOffice reviewed-plan workflow and revalidate the exact profile digest.',
 '5. Run affected owner suites, effective Native configuration checks and authorized Axis/owner-API acceptance against the final candidate. Keep Docker runtime qualification deferred.',
 '', '## Important non-findings','',
 '- Circa and the three Agora reference packs contain no tracked runtime src implementations. Kickoff’s only tracked src overlay is the Native physical-search-index configuration. Application acceptance scripts are separately assessed in AUD-15.',
 '- All current declared release-file hashes and checked prerequisite pins match. Old unselected files are not permission to reset or replay installed data.',
 '- No direct database-write bypass was established from the source scan: provider writes belong to nDatabase and the Profile matches are calls through its owner service wrappers. ObjectId coupling is reported separately as architecture debt.',
 '- Empty kickoffApi/kickoffInt and structural hooks are intentional standard templates, not duplicate business logic.',
 '- Source references to Nexus/Agora/Circa in guide copy, documentation routes and fixtures are not automatically project-specific runtime behavior.',
 '- Qualification booleans, explicit simulation, provider selection, signed callers and reset residual lists must not be made permissive Framework defaults.',
 '', '## Reproduction and status','',
 'Canonical command logs are retained beside this report. `audit-source.mjs` and `audit-owner-checks.cjs` are read-only diagnostic scripts producing audit evidence; they are not installed as Framework validators. `build-report.py` assembles the ledger. The starting inventory excludes these newly written evidence artifacts. A final source hash recheck records whether the audited candidate changed during analysis.',
 '', 'This report closes the analysis request only. All findings remain open until their listed closure evidence exists. Historical end-to-end trackers are not changed or requalified by this source audit.']
(OUT/'REPORT.md').write_text('\n'.join(rows)+'\n')
print(json.dumps({'findings':len(findings),'fileLedgerRows':len(inventory),'moduleLedgerRows':len(modules),'configurationLeaves':len(config),'reports':['REPORT.md','CONFIGURATION.md','MODULES.md']},indent=2))
