# Kickoff configuration disposition

All 28 tracked properties.js files were screened and classified. The leaf ledger resolves static local references and treats arrays and `$config` bindings as single leaves; it is not a count of unique business settings. Empty standard exports contribute zero leaves. Four reference-pack USER-trigger choices remain intentional overrides.

| Property file | Lines | Export leaf occurrences | Disposition |
| --- | ---: | ---: | --- |
| `config/properties.js` | 99 | 1 | Retain exact reset-provider deployment scope; nSystem/BackOffice own the mechanics. |
| `envs/kickoffDockerLocal/commerceServer/config/properties.js` | 413 | 89 | Static review only: scoped runtime identity, endpoints, policy and feature deltas. Preserve unqualified/off states; Docker runtime testing paused. |
| `envs/kickoffDockerLocal/commerceStagedServer/config/properties.js` | 294 | 82 | Static review only: scoped runtime identity, endpoints, policy and feature deltas. Preserve unqualified/off states; Docker runtime testing paused. |
| `envs/kickoffDockerLocal/config/properties.js` | 559 | 125 | Static review only: retain Docker differences; replace four-entry remapping logic (AUD-03). Docker runtime testing paused. |
| `envs/kickoffDockerLocal/engagementServer/config/properties.js` | 167 | 58 | Static review only: scoped runtime identity, endpoints, policy and feature deltas. Preserve unqualified/off states; Docker runtime testing paused. |
| `envs/kickoffDockerLocal/locationServer/config/properties.js` | 171 | 62 | Static review only: scoped runtime identity, endpoints, policy and feature deltas. Preserve unqualified/off states; Docker runtime testing paused. |
| `envs/kickoffDockerLocal/loyaltyServer/config/properties.js` | 152 | 54 | Static review only: scoped runtime identity, endpoints, policy and feature deltas. Preserve unqualified/off states; Docker runtime testing paused. |
| `envs/kickoffDockerLocal/platformServer/config/properties.js` | 267 | 69 | Static review only: scoped runtime identity, endpoints, policy and feature deltas. Preserve unqualified/off states; Docker runtime testing paused. |
| `envs/kickoffDockerLocal/processServer/config/properties.js` | 195 | 60 | Static review only: scoped runtime identity, endpoints, policy and feature deltas. Preserve unqualified/off states; Docker runtime testing paused. |
| `envs/kickoffDockerLocal/wasteServer/config/properties.js` | 248 | 76 | Static review only: scoped runtime identity, endpoints, policy and feature deltas. Preserve unqualified/off states; Docker runtime testing paused. |
| `envs/kickoffDockerLocal/wcmsOnlineServer/config/properties.js` | 206 | 75 | Static review only: scoped runtime identity, endpoints, policy and feature deltas. Preserve unqualified/off states; Docker runtime testing paused. |
| `envs/kickoffDockerLocal/wcmsStagedServer/config/properties.js` | 257 | 90 | Static review only: scoped runtime identity, endpoints, policy and feature deltas. Preserve unqualified/off states; Docker runtime testing paused. |
| `envs/kickoffLocal/commerceServer/config/properties.js` | 1131 | 191 | Retain actual Native role, identity, endpoint, selected provider, policy and qualification deltas; reusable defaults remain owner contributions. |
| `envs/kickoffLocal/commerceStagedServer/config/properties.js` | 611 | 119 | Retain actual Native role, identity, endpoint, selected provider, policy and qualification deltas; reusable defaults remain owner contributions. |
| `envs/kickoffLocal/config/properties.js` | 226 | 73 | Retain actual Native role, identity, endpoint, selected provider, policy and qualification deltas; reusable defaults remain owner contributions. |
| `envs/kickoffLocal/platformServer/config/properties.js` | 908 | 153 | Retain deployment callers/choices; replace six-entry remapping logic using existing declarative contract (AUD-03). One equal literal API exposure flag is not proven removable. |
| `envs/kickoffLocal/processServer/config/properties.js` | 527 | 95 | Retain actual Native role, identity, endpoint, selected provider, policy and qualification deltas; reusable defaults remain owner contributions. |
| `envs/kickoffLocal/wasteServer/config/properties.js` | 379 | 128 | Retain actual Native role, identity, endpoint, selected provider, policy and qualification deltas; reusable defaults remain owner contributions. |
| `envs/kickoffLocal/wcmsOnlineServer/config/properties.js` | 107 | 29 | Retain actual Native role, identity, endpoint, selected provider, policy and qualification deltas; reusable defaults remain owner contributions. |
| `envs/kickoffLocal/wcmsStagedServer/config/properties.js` | 224 | 111 | Retain actual Native role, identity, endpoint, selected provider, policy and qualification deltas; reusable defaults remain owner contributions. |
| `modules/agora.apparel/config/properties.js` | 230 | 48 | Retain sample presentation, media and exact release selections; three presentation defaults are omission candidates (AUD-12). |
| `modules/agora.electronics/config/properties.js` | 130 | 25 | Retain sample presentation, media and exact release selections; three presentation defaults are omission candidates (AUD-12). |
| `modules/agora.telco/config/properties.js` | 130 | 25 | Retain sample presentation, media and exact release selections; three presentation defaults are omission candidates (AUD-12). |
| `modules/circa.ewaste/config/properties.js` | 301 | 83 | Retain Circa identities/data/policy selections; three presentation defaults are omission candidates. Review generic prerequisite facts with eWaste/nImport. |
| `modules/config/properties.js` | 23 | 0 | Retain inert standard skeleton / intentional extension template. |
| `modules/kickoffApi/config/properties.js` | 23 | 0 | Retain inert standard skeleton / intentional extension template. |
| `modules/kickoffCore/config/properties.js` | 1348 | 211 | Mixed composition, fixtures and bounded reset inventory. Five presentation defaults are omission candidates; preserve destructive scope and active selections. |
| `modules/kickoffInt/config/properties.js` | 21 | 0 | Retain inert standard skeleton / intentional extension template. |

## Supplemental configuration files

| File/group | Files | Bytes | Disposition |
| --- | ---: | ---: | --- |
| `config/circa-setup-data-packages.json` | 1 | 19,055 | Mixed application composition: keep exact chosen releases; derive/reuse standard release and preparation facts through existing owners. Do not promote the Circa list to Framework. |
| `envs/kickoffLocal/config/circaRuntimeOverrides.json` | 1 | 2,537 | Explicitly required by nearest Native AGENTS.md; real demo/environment differences. Reconcile that approved sharing convention with the stricter generic placement guidance before restructuring. |
| `envs/kickoffLocal/config/circaReviewedCatalogue.json` | 1 | 23,965 | Exact reviewed rollout selection, not a framework default. Current README describes its purpose. Keep exact publication identities; assess existing governed data/selection placement. |
| Selected `circa-native-reviewed-revision-25.json` | 1 | 232,226 | Active checksummed read-authority plan under current nPublish contract. Preserve until governed replacement passes. |
| Remaining setup-observation JSON snapshots | 22 | 3,932,354 | Historical relative to current Native selection. Candidate relocation to existing evidence locations with original bytes/provenance preserved. Not Framework defaults. |

## What can be made generic

1. BackOffice presentation defaults: 17 source-traced omission candidates, verified with the real describe consumer in isolation. No claim that active profile digests remain unchanged.
2. Setup plan construction/observation and data-release metadata belong to existing BackOffice, nPublish and nImport owners. Circa currently selects 62 setup descriptors, including 38 non-Circa releases; Native adds 31 preparation prerequisites including 11 Framework releases, and the identity profile lists 27 owner role/access releases. These counts overlap and are not a count of movable settings. The release identity, approved version and tenant/runtime routing remain explicit choices.
3. Acceptance orchestration, readiness waits, source inspection and shared response/evidence handling in six project scripts need owner consolidation (AUD-15). The 1,227 mixed lines include legitimate business fixtures and cannot all be moved.
4. Two project composition loops need declarative expression, preserving their exact selections. No new config directory, registry, coordinator or loader is needed.
5. Historical snapshots account for 86.89% of config-directory bytes; their relocation is evidence hygiene, not movement of defaults to Framework.

## What stays project/environment owned

Reference branding, customer/sample records, selected stores/catalogues/queues/reward programmes, real endpoint and topology differences, credential references, approved release pins, caller/tenant scope, explicit opt-ins, provider qualification, simulation enablement, physical index names and bounded reset/residual-model scope. An empty extension template is not duplication. USER-triggered setup and publication approval remain explicit and independently enforced.

## Interpretation of the leaf comparison

The 2,132 resolved export leaf occurrences comprise 880 exact Framework paths with different source values, 1,249 paths without an exact leaf match (mostly named collection entries, not missing owners), two executable composition expressions, and one equal literal candidate. The latter is moduleInternal API exposure on Platform; different Framework contributors set both true and false, so equality against any one contributor is insufficient proof of redundancy. Semantic consumer comparison additionally found the 17 presentation defaults. No bulk-removal percentage is justified.

Machine-readable detail: [configuration-disposition.json](configuration-disposition.json), including namespace contributors and per-leaf classification.
