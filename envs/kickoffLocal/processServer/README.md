# Business Process & Automation Server

Business Process & Automation Server runtime composition and configuration boundary for Nodics Kickoff.

## Ownership

This server boundary owns the areas declared in `package.json.nodics.owns`. It must not take ownership of framework source, unrelated customer-project modules, frontend application source, or generated customer-local output.

The runtime inherits `nodics.process`. It discovers `nodics.wcms` only to consume
the declared CMS publication-approval workflow data; CMS runtime modules remain
inactive. `runtimeModuleRoots` declares availability separately from inheritance.

Workflow discovers available operations from the selected owners and receiver
metadata. Process can show detached Init candidates before any action approval.
An employee can explicitly select the owner's Init definition in Axis. nImport
checks the original signed command, and Workflow checks the native rights
needed to install and publish the selected definition. Product, Pricing,
Promotion, Inventory and Tax each supply their own employee-review Init
definition. Import the applicable releases on Process before first use.
Workflow keeps the definition and receiver recorded for each existing review.

For an unattended action, use the owning module's Init recipe, select the exact
Process trigger and review the Cron target before activation. An imported
inactive schedule does not run. Check the original occurrence and owner receipt
when recovering a firing.

Native Local defines the Engagement database once. The Communication and Nexus groups reference that value, and their active members inherit it through group metadata. Process and Cron keep separate
databases. nDatabase resolves member overrides and verifies existing tenant
bindings.

## Extension

Change this package only when the requested behavior belongs to this boundary. Use existing module metadata or governed owner records when they already supply the value. The implementing module owns technical defaults. Add a receiver override only when this receiver needs a deployment-specific difference.

## Verification

An operator can qualify original-command receipts with
`NODICS_COMMAND_RECEIPTS_ENABLED=true` for nDatabase and
`NODICS_WORKFLOW_RECEIPTS_ENABLED=true` for Workflow. Each owner declares its
launch binding and its earlier `NODICS_LOCAL_…` alias. The configuration loader
resolves those bindings. With no launch input, the owner defaults apply.
Workflow's private capability API reports effective admission, and its native
receipt query inspects the original evidence. Permissions, execution grants and
Cron timer activation continue through their own admission paths.

After changes, run the nearest focused test or the Kickoff structure and documentation checks from the project root.


Local employee-mail recipients are selected through private runtime inputs
`NODICS_EMPLOYEE_EMAIL_TEST_RECIPIENT` and optional `_2` through `_8`; unset
inputs select nobody. The Framework SMTP provider binds the sender and
credentials when Process selects the existing employee-mail composition. The
additional Local input slots preserve earlier approved
sample recipients alongside an onboarding scenario; they are exact private
transport selections, not a domain wildcard or account definition.
These transport selections do not define accounts. Reference business acceptance
uses the existing project's governed sample personas, while new-account fixtures
belong to onboarding scenarios. Verification challenge and proof lifetimes inherit
their Framework defaults. SMTP and stored verification
still require their explicit private runtime inputs; a capture receipt grants no
Profile inventory or credential-writer qualification.

The Local `commsApi` runtime alias places the existing Framework Communication
connection on this Process server. It supplies this environment's endpoint
placement only; protocol, transport limits, API policy, runtime grants and
verification purpose remain with their Framework owners. An endpoint alias
does not grant an internal caller authority or activate the business workspace.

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
