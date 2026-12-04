# Business Process & Automation Server Agent Contract

- Follow the Nodics Kickoff project contract from the repository root `AGENTS.md`.
- Follow every ancestor `AGENTS.md` before changing this server boundary.
- This package owns only the responsibilities declared in `package.json.nodics.owns`.
- Keep reusable framework behavior in Nodics framework modules and project-specific behavior in the correct Kickoff module, environment, server, data, or test boundary.
- Keep `README.md` concise and module-level; detailed publishable documentation belongs in the owning documentation/content-pack source.

nImport derives eligible access and Process definition sections from the selected
Init recipe, the source owners and the deployment topology. This receiver
inherits that selection. A partner with a different receiver requirement can
override only the affected source in `data.dataReleases.contributions`.
Preserve the existing section replacement rules, EXPLICIT installation policy,
Sample selections and permission checks.

Acceptance scenarios now use the existing project testing scope:
`test/fixtures/acceptance.json` contains common reference inputs, and
`test/fixtures/acceptance/kickoffLocal.json` contains Native deployment evidence
and probes. Paths are relative to the project root. The unchanged canonical
commands and named profiles use nTooling's existing projectRuntimeAcceptance API.
Do not restore tooling.acceptance scenario data here. Keep actual runtime policy
in its owning layer. Historical tuples remain historical; missing/current evidence
must pass the existing owner APIs before any readiness claim.
