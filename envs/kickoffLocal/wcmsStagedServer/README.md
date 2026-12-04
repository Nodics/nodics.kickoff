# WCMS Staged Server

WCMS Staged Server runtime composition and configuration boundary for Nodics Kickoff.

Local WCMS Staged explicitly selects the Export owner's `dataExport` receiver
category in its package metadata for operators in the Axis Export workspace.
The Export owner retains schema and property policy and requires `export.run`.
Downloading a generated file still requires
separate Media authorization.

## Ownership

This server boundary owns the areas declared in `package.json.nodics.owns`. It must not take ownership of framework source, unrelated customer-project modules, frontend application source, or generated customer-local output.

## Extension

Change this package only when the requested behavior belongs to this boundary. Use existing module metadata or governed owner records when they already supply the value. The implementing module owns technical defaults. Add a receiver override only when this receiver needs a deployment-specific difference.

## Verification

After changes, run the nearest focused test or the Kickoff structure and documentation checks from the project root.

The Framework documentation release and its Foundation dependency are selected
by the owner manifest in `nodics.docs/data/manifest.json`. Look up its
`documentation` and `foundation` sections for the current versions.

The customer module `kickoffCore` contributes the Kickoff documentation content
pack, application initialization profile and CMS baseline. WCMS Staged checks
the selected release before import. Review and publication run through the
existing owner APIs, and WCMS Online serves the approved result.

Acceptance scenarios now use the existing project testing scope:
`test/fixtures/acceptance.json` contains common reference inputs, and
`test/fixtures/acceptance/kickoffLocal.json` contains Native deployment evidence
and probes. Paths are relative to the project root. The unchanged canonical
commands and named profiles use nTooling's existing projectRuntimeAcceptance API.
Do not restore tooling.acceptance scenario data here. Keep actual runtime policy
in its owning layer. Historical tuples remain historical; missing/current evidence
must pass the existing owner APIs before any readiness claim.
