# Audit remediation — 2026-11-15

**All 15 source-audit findings fixed, verified and CLOSED. No audit finding remains open.**

Reusable defaults and acceptance mechanics remain in existing Framework owners. Kickoff retains project identities, pack choices, policy differences and environment overrides. Docker runtime testing is paused.

| Finding | Status | Fix | Evidence |
|---|---|---|---|
| AUD-01 | CLOSED | Separate controller dispatch from the six owner operations; preserve Promise/callback and tenant/error propagation. | [retirement-http.log](remediation-logs/retirement-http.log) |
| AUD-02 | CLOSED | Remove duplicate nImport authority methods and three overwritten test stubs; enforce duplicate member rejection. | [remediation-source-gate.json](remediation-source-gate.json) |
| AUD-03 | CLOSED | Replace imperative topology composition with existing declarative nConfig merge/replace shapes; preserve ordering and profile semantics. | [remediation-profile-kickoffLocal.json](remediation-profile-kickoffLocal.json), [remediation-profile-kickoffDockerLocal.json](remediation-profile-kickoffDockerLocal.json) |
| AUD-04 | CLOSED | Declare thirteen authored ownership surfaces in eight existing module descriptors. | [remediation-metadata-equivalence.json](remediation-metadata-equivalence.json), [remediation-structure-nodics.ai.json](remediation-structure-nodics.ai.json), [remediation-structure-nodics.kickoff.json](remediation-structure-nodics.kickoff.json) |
| AUD-05 | CLOSED | Add the three standard inert envs configuration files without activating the structural group. | [remediation-structure-nodics.kickoff.json](remediation-structure-nodics.kickoff.json) |
| AUD-06 | CLOSED | Regenerate only through existing llm:generate once source settles. | [remediation-generated-context-checks.json](remediation-generated-context-checks.json) |
| AUD-07 | CLOSED | Resolve retired source links to current manifest-selected records or exact owner contracts. | [remediation-links.json](remediation-links.json) |
| AUD-08 | CLOSED | Retain the exact active revision-25 plan and move 22 historical observations to owner test/evidence; clarify bounded reviewed read authority. | [remediation-preservation-verification.json](remediation-preservation-verification.json) |
| AUD-09 | CLOSED | Reconcile the canonical folder and CMS authoring rules; move five developer guides into llm/contracts with full prose preserved. | [remediation-documentation-relocation.json](remediation-documentation-relocation.json), [remediation-preservation-verification.json](remediation-preservation-verification.json) |
| AUD-10 | CLOSED | Strengthen existing source/structure gates for duplicate members, imported data and topology expressions; accept inert groups and generated-only directories. | [remediation-source-gate.json](remediation-source-gate.json), [remediation-structure-nodics.ai.json](remediation-structure-nodics.ai.json), [remediation-structure-nodics.kickoff.json](remediation-structure-nodics.kickoff.json) |
| AUD-11 | CLOSED | Remove sample-specific generic Builder aliases; use frontend/customer and commerce command names. | [builder.log](remediation-logs/builder.log) |
| AUD-12 | CLOSED | Remove seventeen repeated profile fields and resolve their reusable defaults through BackOffice; preserve all ten compared profile digests. | [remediation-profile-kickoffLocal.json](remediation-profile-kickoffLocal.json), [remediation-profile-kickoffDockerLocal.json](remediation-profile-kickoffDockerLocal.json) |
| AUD-13 | CLOSED | Move identifier/scalar provider behavior to existing Database/MongoDB owners; retain Profile redaction and failure boundaries. | [provider-privacy.log](remediation-logs/provider-privacy.log), [source-boundaries.log](remediation-logs/source-boundaries.log) |
| AUD-14 | CLOSED | Retain the exact Rules predecessor through the existing manifest contract; preserve 56 unselected documentation files as inert owner fixtures; support canonical docs-vNNN retention. | [remediation-historical-source.json](remediation-historical-source.json), [remediation-retention-provenance.json](remediation-retention-provenance.json), [remediation-preservation-verification.json](remediation-preservation-verification.json) |
| AUD-15 | CLOSED | Move scenario execution/restart, Product republish and Digital reminder mechanics into existing Framework owners; keep project selections in Kickoff. | [neutral-acceptance.log](remediation-logs/neutral-acceptance.log), [kickoff-adoption.log](remediation-logs/kickoff-adoption.log) |

## Verification and preservation

- Expanded `npm run test:full` passes (exit 0), including all seven newly registered affected owner test files. [Full log](remediation-logs/framework-full.log).
- 75 configuration checks and 52 Circa adoption/observation checks pass. Docker checks here are source projections only.
- The full documentation package passes: 55 tests, 179 documents, source coverage and hardening. Canonical CMS payloads and publication identities are unchanged. [Documentation log](remediation-logs/documentation-package.log).
- All 358 current data sections and checked prerequisite pins validate. All 1,680 distinct active payload files retain their original bytes.
- 22 historical observations and 56 historical payloads were relocated with hash receipts; one exact Rules predecessor uses the existing retained-root contract.
- All ten compared application-profile digests and the exact Native revision-25 observation plan are unchanged.
- 1,862 maintained local links resolve; Framework and Kickoff source/structure gates have zero findings.

See the [verification runs](remediation-verification.json), [complete source-change inventory](remediation-change-inventory.json), [ownership and scope review](remediation-ownership-review.json), and [machine-readable status](remediation-status.json).

## Scope limits

This closes source-audit corrections, not a deployment qualification. Native HTTP uses fixture authentication and a fixture physical owner, and no physical index retirement/erasure was invoked. Opt-in live MongoDB/Redis and separately selected Axis parser integration checks remain unexecuted in the ordinary full suite; they are not represented as live acceptance. Existing shared runtime processes, installed records, browser state and deployed generated controllers were not changed. No Docker runtime, commit, push, publication or new application import was performed.

Generated source contexts were refreshed through canonical tools. The final ownership review accounts for 272 changed source/fixture/report paths. All relevant extracted owner tests are now reachable from the existing basic/full graph, with an explicit regression guard.

The original November 14 audit remains historical evidence. Its original OPEN decisions are preserved unchanged in [findings-baseline.json](findings-baseline.json); [findings.json](findings.json) now records each closure and its verification.

## Circa setup follow-up (2026-11-16)

Removed `config/circa-setup-data-packages.json`. The release manifests continue to own importable packs and their integrity. Circa's existing BackOffice profile owns its ordered selections. The module now loads before the existing environment and server choices. Docker Local supplies four different release codes through the existing positional merge.

Compared the resolved configuration of 17 declared runtimes. The two Platform profiles, their ordered preparation steps and the Native revision 25 digest match the baseline. Native Process and WCMS Online no longer receive a partial Circa profile from the environment. Project validation, structure validation, generated context validation and all 224 Circa tests passed. Docker coverage was limited to configuration checks.

The wider configuration run passed 84 of 86 checks. Two existing gaps were reproduced against the original source. The catalogue test expects the original publication plan where Native selects the approved successor. The Docker Commerce npm alias still points to the retired command name. These checks are separate from the verified setup profile comparison.
