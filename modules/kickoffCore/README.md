# kickoffCore Module

`kickoffCore` owns shared project capability customizations for `nodics.kickoff`.

The module selects `kickoffDocumentation` from the [project manifest](../../data/manifest.json).
It has no data directory or release manifest of its own. BackOffice
uses this selection for the `kickoffdocs` profile. CMS reads the version and
site root from the selected content pack. Only WCMS Staged can prepare the
baseline for publication. The existing workflow approval controls Online
delivery. `test/documentationContract.test.js` verifies the source pack,
profile and publication policy for Native Local.

It is activated explicitly by the selected server; the containing `modules/`
group participates only in structural discovery.

Profile owns the installation's shared internal service account. Each runtime
declares its identity and requests modules from the canonical deployment graph.
The seven-runtime source gate is `test/runtimeAssignmentDataPack.test.js`.

Commerce publication acceptance reads its inputs from the project testing
fixtures. Each expected Product root needs an exact approved receipt. The
Apparel fixture leaves the Product receipt list empty until that evidence
exists. Its other five publication owners bind the receipt fields from the
launch environment. See `llm/contracts/README.md` for the owner checks.

Framework commsCore owns the complete employee-mail composition and Profile
resource selection through nConfig. Its selection defaults to `none`; only the
Local Process server selects `employee`. Process checks the signed tenant
and the current Communication owner decision for every command. In Axis open
**Service access → Communication access** to select a sender for ordinary messages
or Profile for stored verification. Importing templates leaves both choices untouched.
**Outbound delivery** separately controls Telegram and employee SMTP. SMTP requires a qualified
sender and credentials. The Framework owns provider behavior and defaults.

Default employee messages live in Profile, not this project's properties. Customize
individual files at `src/templates/email/<resource-name>/<locale>/` in an active
customer module, or in the selected environment/server/node. A compatible full
`template.json` can change optional branding defaults. Configuration retains only
resource selection and delivery policy; do not copy rendering or sending services.

Native Process discovers the Platform package for employee email resources.
Profile services stay on Platform. `test/communicationActivationDataContract.test.js` proves the
actual graph, HTML/text rendering, source/purpose restrictions, disabled transport
and isolation from other deployments. Follow commsCore's `template-resources.md`
contract in the resolved framework for precedence and compatibility.


Native startup inherits disabled live-reset defaults and selects no model/index
scope for live record reset. The ten retired role profiles and prior scope are preserved in the
[test-only evidence](../../test/fixtures/nativeLiveResetScopeBeforeRetirement.json).
Offline maintenance remains with the existing Framework owners and explicit
operator selection. The fixture never participates in runtime configuration.

Acceptance scenarios now use the existing project testing scope:
`test/fixtures/acceptance.json` contains common reference inputs, and
`test/fixtures/acceptance/kickoffLocal.json` contains Native deployment evidence
and probes. Paths are relative to the project root. The unchanged canonical
commands and named profiles use nTooling's existing projectRuntimeAcceptance API.
Do not restore tooling.acceptance scenario data here. Keep actual runtime policy
in its owning layer. Historical tuples remain historical; missing/current evidence
must pass the existing owner APIs before any readiness claim.
