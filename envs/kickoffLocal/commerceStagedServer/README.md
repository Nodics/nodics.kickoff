# Commerce Staged Server

Reference customer Commerce Staged server for governed Product catalog publication.

## Ownership

This server boundary owns the areas declared in `package.json.nodics.owns`. It must not take ownership of framework source, unrelated customer-project modules, frontend application source, or generated customer-local output.

## Extension

Change this package only when the requested behavior belongs to this boundary. Use existing module metadata or governed owner records when they already supply the value. The implementing module owns technical defaults. Add a receiver override only when this receiver needs a deployment-specific difference.

## Verification

After changes, run the nearest focused test or the Kickoff structure and documentation checks from the project root.

Native uses the installation service Employee and its retained API key. For a
default-tenant runtime token, Profile verifies that credential, its permissions
and the requested modules against the exact project, environment, server and
instance. The runtime receives its own placement-bound token with no user groups.
Human operators use their own credentials.
After a reset, verify the active Profile approvals needed for governed
provisioning and dedicated-tenant operations before using them. Those checks
bind the original tenant, Enterprise, deployment, permitted modules and action.
An authorised Profile operator reviews any missing or withdrawn approval.

Native Local separately selects remote `eWaste` and only
`waste.asset.listing.intent.read` for Product's retained listing-intent proof.
Waste pins this original deployment and `GREENPERKS_ONLINE` through its existing
business-caller policy. This does not grant `waste.asset.marketplace.project`,
sale/transfer authority, another enterprise, or installed listing qualification.
The owner-defined permission must be present in the exact governed Profile
assignment; startup validates retained authority without adding rights.
Profile checks the current signed grant against the original tenant namespace
ceiling. The retained listing-intent read requires that ceiling to include
`eWaste`.

Pricing discovers its Operational peer from the deployment graph. In Axis,
use Service access on this receiver to confirm publication for the serving receiver.
A retained approval still applies until withdrawn or revoked. The reverse
direction is reviewed on the other receiver. Waste reads and bundle inspection
confer no publication rights. The ownerDelegations and commerceOwnershipEvidenceAdoption
tests verify the source contract. Installed decisions require separate readback.

The eWaste integration identifies the Operational listing-intent owner. Product
resolves its `waste` connection from the deployment graph and reads the original
intent through its own runtime identity. The owner enforces a 15-second
bound, verified HTTPS, one attempt and refusal of redirects. It uses this deployment's existing
`waste.asset.listing.intent.read` grant and original runtime token, never the
human bearer or an enterprise override. This source selection adds no permission,
automatic authoring, approval, completion or replay; deployment requires a
coordinated rebuild/restart and separate native owner readback.

The separately approved Local `commerce.store.read` permission reads only Online
Store placement through Product’s `storeSource`. Product resolves the
`commerce` connection from the Operational Store owner in the deployment graph. The Operational `store` receiver uses verified HTTPS
and a 15-second bound. Commerce pins this exact Staged identity to `circaMainStore` and
`GREENPERKS_ONLINE`. Store already belongs to the signed module graph; no remote
module or namespace extension is added. No generic schema read, Store write,
staff role, import or publication authority is granted. Source preparation is
not installed grant/read qualification. Governed Profile assignment updates and
native readback remain separate authorized actions. Never copy Online Store
records to Staged.

Acceptance scenarios now use the existing project testing scope:
`test/fixtures/acceptance.json` contains common reference inputs, and
`test/fixtures/acceptance/kickoffLocal.json` contains Native deployment evidence
and probes. Paths are relative to the project root. The unchanged canonical
commands and named profiles use nTooling's existing projectRuntimeAcceptance API.
Do not restore tooling.acceptance scenario data here. Keep actual runtime policy
in its owning layer. Historical tuples remain historical; missing/current evidence
must pass the existing owner APIs before any readiness claim.
