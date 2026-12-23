# Commerce Server

Reference customer full Commerce server.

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
Governed provisioning and dedicated-tenant operations also require the
applicable current Profile approval for the tenant, Enterprise, deployment and
action. Optional Sample data can prepare first-install assignments. Profile
reviews later changes. Startup preserves revocations and disabled assignments.

Commerce loads `loyaltyCore` and `loyaltyApi` through the Loyalty group.
Both enter the signed module request once through active ownership. Reward
checkout still uses the Operational Loyalty API over HTTPS. The deployment
must retain wallet-read access and the `loyalty.rewards.reserve`, `capture`,
`release` and `reverse` permissions through the owners' Profile-managed packs.
A deployment that moves Loyalty to a peer needs an explicit remote request for
the API and the corresponding Profile scope.
Profile governs each exact deployment assignment separately. Coordinated runtime
validation must inspect the retained Commerce grant and test a customer purchase;
source configuration alone proves neither. Do not repair this through acceptance
scripts, administrator runtime groups or direct database writes.

Pricing discovers its Staged peer from the deployment graph. In Axis,
use Service access on this receiver to receive approved prices.
A retained approval still applies until withdrawn or revoked. The reverse
direction is reviewed on the other receiver. Waste reads and bundle inspection
confer no publication rights. The ownerDelegations and commerceOwnershipEvidenceAdoption
tests verify the source contract. Installed decisions require separate readback.

The standard Operational Commerce composition admits the Store-owned
`storePlacementRead` route. Store requires the adopted placement approval for the
original Staged deployment. Circa requests the exact `circaMainStore` /
`GREENPERKS_ONLINE` placement.
The service retains signed tenant and enterprise claims, two fresh bounded
generated reads and private admission.
No generic schema authority, Store write, import, staff or publication grant is
contributed. This source selection is not native acceptance; rebuild/start and
installed readback require separate coordinated clearance. Run
`node --test test/commerceOwnershipEvidenceAdoption.test.js`.

This runtime selects the offline Card simulator by setting only
`commerce.payment.providerSelection.CARD` to `stripe-sandbox`. It inherits the
Framework method defaults and provider bindings. The simulator checks Local
deployment class and Operational publication before admitting new Card
authorizations. The selection supplies offline conformance only.

## Local startup budget

The Local acceptance deployment selects a 300,000 ms topology readiness deadline
in Commerce's `package.json`. The Framework default is 90,000 ms. The longer
deadline allows bounded preparation of four dedicated tenants. Commerce still
has to pass the existing nSystem readiness predicate.
