# Waste Server

Reference customer Waste Management server runtime composition and configuration boundary for Nodics Kickoff.

## Ownership

This server boundary owns the areas declared in `package.json.nodics.owns`. It must not take ownership of framework source, accelerator preset source, Loyalty rewards, coupon lifecycle, location providers, recycler adapters, logistics adapters, frontend application source, or generated customer-local output.

Active Location members inherit the separate Local Location database through
their canonical group. Waste keeps its own database. nDatabase resolves member
overrides and verifies existing tenant bindings.

## Extension

Change this package only when the requested behavior belongs to the local Waste runtime boundary. Use existing module metadata or governed owner records when they already supply the value. The implementing module owns technical defaults. Add a receiver override only when this receiver needs a deployment-specific difference.

## Verification

After changes, run the nearest focused test or the Kickoff structure and runtime preparation checks from the project root.

## Arrival radius

The eWaste accelerator provides a fallback distance of 50 metres and leaves new
submissions unassigned. The explicitly adopted `circa.ewaste:journeyPolicy`
Sample supplies the default tenant's Circa application with a 200-metre fallback
and `CIRCA_EWASTE_REVIEW`. Adopt the scoped, reviewed policy through nImport
before serving the refactored journey on installed Native. This Sample is separate
from the sealed setup plan.

A collection point's own distance takes precedence. Change the ordinary
distance in the approved journey policy. Browser and Telegram share that
policy, the inclusive distance boundary, and the fresh-location and
collection-point eligibility checks.

In-app outcome links use the active eWaste storefront's browser endpoint.
The adopted journey outcome policy continues to supply the Telegram bot link.

## Review and provider policy

Protected Waste operations read the employee's current Profile scopes. Review
resolves the collection point's verification policy, then its point-type default.
Unbound submissions use the strict Framework fallback and existing commands retain
their recorded verification decision.

Local Waste enables the OpenAI adapter and inherits its technical defaults.
The exact Circa journey's `journeyPhotoPolicy` Sample authorizes the eWaste photo
operation for the default tenant. `impactProviderPolicy` selects the eWaste
advisory chain on the retained Circa impact profile without changing item
references. Once the journey and retained impact profile exist, adopt both
EXPLICIT releases through signed Waste nImport and verify the owner readback.
Other tenants require their own decisions. The application retains manual
photo review, the assessment's 90-second per-attempt limit and WARM fallback,
and the qualified loopback Ollama guidance provider.

Native uses the installation service Employee and its retained API key. For a
default-tenant runtime token, Profile verifies that credential, its permissions
and the requested modules against the exact project, environment, server and
instance. The runtime receives its own placement-bound token with no user groups.
Human operators use their own credentials.
After a reset, verify the active Profile approvals needed for governed
provisioning and dedicated-tenant operations before using them. Those checks
bind the original tenant, Enterprise, deployment, permitted modules and action.
An authorised Profile operator reviews any missing or withdrawn approval.

The Local Waste deployment requests `loyaltyApi` for the existing owner wallet
projection. Its Profile deployment grant and API credential scope require the
bounded `loyalty.wallet.read` permission and `media.evidence.read` for
owner-authorized item evidence; other reward mutations need their own
explicit grants. Do not restore shared administrator groups to runtime tokens.

Telegram channel entry also requires the bounded Profile and Media permissions
on the Waste deployment grant and credential: `profile.externalIdentity.prepare`
for Profile's signed-launch browser handoff, `profile.customer.register` for
Profile-owned customer registration selected by the Circa demo, and `media.customer.upload`/
`location.location.read` for collection-centre arrival checks, and
`media.customer.read` for private customer evidence. Customer linking remains
authenticated with the customer's own bearer, and no broad administrator group
permissions are restored to runtime tokens.

Local Waste also requests the remote `commsApi` module and bounded
`communication.request` permission for its existing outcome-notification intent
handoff. The Communication-owned permission belongs in the exact governed Profile
assignment; startup cannot update retained grants and no acceptance script writes
assignments. This selection does
not enable SMTP, broaden recipients, qualify delivery, or grant sibling/Docker
runtimes new access. Installed grant and notification outcomes require separate
verification.

The separate Staged listing-proof caller is pinned to the original Local Commerce
Staged identity and `GREENPERKS_ONLINE`, with only
`waste.asset.listing.intent.read`. The existing Online Commerce sale caller is unchanged.

In Axis, Marketplace access separates admitting a service identity from
cross-Enterprise projection, sale transfer and listing intent. Review each
against the selected deployment before confirming. The original decision admits
`GREENPERKS_RETAIL` for the original `commerceServer` caller’s Enterprise
certificate and bundle buy, sell and gift journeys. The exact
tenant, principal enterprise, service, project, environment, instance and retained
deployment-assignment coordinates are unchanged; the new entry contains only
`waste.asset.sale.transfer`. It does not add marketplace projection, Staged access,
human permissions or another target. Commerce still proves the current human,
typed owner and operation permission; Waste retains private runtime admission,
revision, lock and financial evidence checks. The Waste owner checks the
adopted decision when it handles the request. After the coordinated Waste
build, recheck Retail certificate holdings under a fresh Employee session. An
empty successful page is valid; a rejected dependency is not empty holdings.

After the Pricing writer-admission guard was independently reviewed, native
Local separately selects `commerce.product.read` and remote `pricing` for the
existing GREENPERKS_ONLINE / circaMainStore / circaPointsPriceBook listing proof.
The read requires the exact signed deployment grant and the original tenant
namespace ceiling to admit `pricing`. Waste keeps Pricing remote and retains
its existing publication-writer and staff-role boundaries. Existing
enterprise scope is unchanged. Coordinated grant changes use authorized Profile
operations, not startup reconciliation; verify the new Pricing guard's installed/source match
before listing calls. The reviewed Local listing workflow uses the explicitly
adopted `circa.ewaste:marketplaceOperationPolicy` release on the active
default-tenant Circa Store binding. This permits retained intent capture and pending
completion. Inspect the queue under fresh human authority before taking an action.
Confirm the adopted release and native describe result after restart. The
`circa.ewaste:journeyChannelPolicy` release supplies the channel decision for the
same tenant. Profile independently owns enrollment and verifies launch proof.
Verify with
`node --test test/commerceOwnershipEvidenceAdoption.test.js`.

## Local startup budget

Waste selects a 180000ms topology readiness deadline in its server `package.json`. The Framework default remains 90000ms. Waste must still satisfy the existing nSystem readiness predicate; the override permits bounded tenant preparation and does not qualify whole-application startup performance.

eWaste owns the standard browser and Telegram link parameters. Set the bot
destination on the admitted tenant and application’s journey outcome policy. Outcome delivery uses the selected Engagement connection.
