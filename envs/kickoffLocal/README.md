# Kickoff Local

The Native catalogue selection in `../../modules/circa.ewaste/test/evidence/setup-observation/circa-native-reviewed-catalogue.json` follows
the 35 approved offer-copy successors and the 11 unchanged catalogue roots.
Observation revision 25 pins the actual reviewed publications and receipts;
revision 24 and the original sample source remain intact. This is deployment
evidence, not permission to import, approve or publish again.

Seven backend hosts: Platform (4300), WCMS Staged (4312), WCMS Online (4314),
Process + Engagement (4330), Commerce + Loyalty (4350), Commerce Staged (4352),
and Waste + Location (4370). All eleven database names remain; module-specific
routing preserves Loyalty, Location, Engagement and separate Cron storage.
Frontend servers and Docker topology are independent.

Commerce Staged selects Product's automatic bundle publication compatibility mode.
Commerce selects Pricing bundle listings, merchant redemption and Store-required
redemption. The Framework owners validate first-use approval for the exact tenant,
Enterprise, Store and operation. Remove a compatibility selection only after the
receiver confirms its matching approval. Pricing qualification, Digital holds and
the original nPublish receipts are checked independently.

All seven Native runtimes include the Redis adapter for their Auth channel.
The adapter derives the deployment namespace and inherits the offline cleanup
budgets. The shared environment contributes no cache activation or prefix.

Fresh-schema startup inherits the Import owner's enabled Init lifecycle. Local
must not introduce a migration hold that disables mandatory identity and
platform bootstrap releases.

## Ownership

This group boundary owns the areas declared in `package.json.nodics.owns`. It must not take ownership of framework source, unrelated customer-project modules, frontend application source, or generated customer-local output.

## Extension

Change this package only when the requested behavior belongs to this boundary. Use existing module metadata or governed owner records when they already supply the value. The implementing module owns technical defaults. Add an environment override only when the deployment difference applies to all participating runtimes.

Runtime rights come from implementing modules' Profile-managed access packs and
governed Profile assignments, not migration permission properties. Optional demo
assignment data binds selected identities to exact deployments; changes to existing
grants require authorized Profile operations. Keep signed instances and endpoint
coordinates in their owning runtime declarations. Profile checks each current
grant against the original tenant namespace ceiling. Profile owns the bootstrap default under `profile.tenantProvisioning`. Bootstrapping
still checks each exact Profile assignment and preserves prior revocations.
Circa demo release metadata is portable, while `SIMULATION`, exact environment
allowlists and reviewed credit/refund/provider selections remain deployment-owned.
No other environment is enabled by importing or copying the demo source.

## Guided operator setup

On a fresh installation, sign in to Axis with the generated administrator account.
**Initialize and submit** imports the managed workspace into WCMS Staged. Publication
then waits for a Process review. If Axis reports that the publication workflow is
missing, have the Process owner check the selected action adapters. The Native
reference Sample `kickoffCore:processWorkflowActionApprovals` contains the reviewed
adapter choices for this deployment. Preview its exact scope with the Process
nImport owner before adoption. Reopen the original Axis request and use its
recovery action. Check the same publication, revision and Process task before
approving. The Online workspace becomes available after the owner confirms
publication.

Open the initialization profile catalogue on the intended import connection.
Platform offers Platform foundation and the separately selected Circa identity
definitions. WCMS Staged offers content authoring foundation and documentation
foundation. Waste hosts the Location map reference profile and the Circa Waste
profile, whose Core references precede its explicit Sample policy.
Other capabilities retain their normal release catalogue and application setup
entry points. Preview a profile, validate it, then install with the permissions
for each selected data type. Documentation packs and Online publication have
separate operator actions.

## Verification

Circa Telegram defaults to `https://telegram-circa-local.nodics.dev/telegram`.
eWaste owns the origin, and only Circa’s API receivers admit it. An opted-in
deployment can set `VITE_CIRCA_TELEGRAM_ORIGIN` in both the backend and Vite
launch environments. The value is the origin alone. Use the corresponding
`/telegram` URL in BotFather’s menu and Main Mini App settings, and point the
tunnel at the Circa frontend.

Platform verification and Process delivery use the logical credential reference
`telegram.bot.circa` with independent Profile enrollment and delivery admission.
Use the existing Runtime Configuration control plane to provision the approved
slot in each consumer's tenant scope. For a single approved slot in the default
tenant, operators can supply `NODICS_TELEGRAM_BOT_TOKEN` privately in the launch
environment. Governed values take precedence. Multiple admitted bot slots use
explicit governed values. Keep all bot and Cloudflare tunnel tokens outside
source control.

Waste inherits the OpenAI adapter's `env:OPENAI_API_KEY` reference. Supply the
key privately in the environment that launches the Local topology so it
survives terminal sessions. Missing or empty input leaves the adapter without a
credential. Disable OpenAI on this runtime through the adapter's existing
enablement when the deployment must deny its use. Other environments choose
their own credentials through the same adapter contract.

Fresh Init inherits Profile’s binding for `bootstrapIdentity.serviceApiKey`,
which reads nAuth’s `defaultAuthDetail.apiKey` from the private `NODICS_API_KEY`
launch input. Profile inserts missing records and preserves retained credentials.
Each runtime still authenticates against its own approved deployment assignment.

The development Mac’s `dev.nodics.kickoff-local-backend` user LaunchAgent runs
`npm run topology:start` with the explicit launch attestation
`NODICS_PRIVATE_CAPTURE_QUALIFIED=true`. nConfig owns the binding and its false
fallback. Set the attestation only after checking preload, APM, proxy and direct
capture paths. Requalify it when those paths change. An unqualified deployment
fails private enterprise startup at `ENTER_PRIVATE_CONTEXT`. The LaunchAgent
file is under `~/Library/LaunchAgents/`, and supervisor output is under
`~/.cloudflared/kickoff-local-backend*.log`. Reload the launch definition as
part of the next planned supervised restart to adopt the renamed input.

Profile authenticates the shared apiAdmin credential for every trusted runtime.
The canonical loader graph supplies exact placement and requested module scope.
`npm run acceptance:runtime-grants` inspects the service Employee and selected
runtime identities. Successful startup independently verifies token issuance.

The Commerce owner selects its Store placement route for the Operational receiver.
The signed `kickoffCore:storePlacementReceiverApprovals` release limits reads to
the adopted caller and Store pairs. Commerce Staged selects the eWaste Product
integration through its package metadata. Product and Profile continue to enforce
their respective evidence and signed assignment checks. See
`test/commerceOwnershipEvidenceAdoption.test.js` for the receiver and denial cases.

Product discovery reads activated versions for Circa and, when Apparel is selected,
for `agoraApparelStore`. Source imports remain Staged until their normal owner approvals;
the Store selection supplies no publication, policy delivery or payment evidence.
The Docker Local environment is deferred.

The explicit `kickoffCore:publicationDeliveryPolicyDrafts` Sample brings the
reviewed Store scopes into Operational Commerce. A same-tenant Platform
administrator with publication withdrawal permission reviews and confirms each
owner's nPublish draft before serving published data. Circa retains its exact
Product, Pricing, Tax, Inventory and Promotion scopes. The Apparel selection
admits `agoraApparelStore` for those same five owners. Pricing, Tax, Inventory
and Promotion each read their own reviewed root codes. Every mapped root still needs its separately approved Online pointer.

The `copilotProvider:platformBudget` Init release seeds the default Enterprise’s
pool and the bootstrap administrator’s allocation in the tenant recorded by Profile.
Authorized administrators manage Enterprise and employee allocations through
Copilot budget records. Replaying Init preserves existing allocations and
revocations. Provider selection remains an independent decision.

Platform hosts Telegram external identity. Process hosts the Communication
module and its `telegramDelivery` schema alongside Engagement.
The delivery service resolves its credential slot from the tenant’s adopted
`telegramOutboundDelivery` decision. In the default tenant, the
`kickoffCore:processCommunicationDeliverySelections` Sample selects that slot.
Authoring the schema alone cannot activate delivery or supply credentials. After source rebuild/restart, verify each target separately;
do not save delivery credentials on Platform or copy the Circa module into
Engagement merely to obtain its form. Persisted records remain in their original
runtime/database scope.

In Axis, open **AI & Copilot → Knowledge bases** to create a definition,
choose its sources and approve a build. Waste’s adopted published-documentation
definition owns its ingestion and retrieval choices. The signed Process refresh
uses that definition. Both Platform and Waste inherit disabled legacy startup
ingestion.

After changes, run the nearest focused test or the Kickoff structure and documentation checks from the project root.

## Telegram tunnel origin

eWaste declares the browser and Telegram storefront endpoints. Its
`circaTelegram` endpoint uses the public origin documented above by default.
For a different tunnel, set `VITE_CIRCA_TELEGRAM_ORIGIN` to the new origin at
launch and configure the Mini App with its corresponding `/telegram` URL.
Receiver admission, Profile enrollment and the Telegram bot destination for
outcome notifications each have their own checks.

For Local Bidding, preview and adopt the explicit `kickoffCore:auctionStorePolicy`
Sample on Operational Commerce through nImport. Bidding verifies the signed
tenant, the Store and the published Tax root before recording the decision.
In the default tenant, the reviewed decision binds `circaMainStore` to
`GREENPERKS_ONLINE` and `circaSamplePointsPolicy`. The buyer keeps its original
signed Enterprise and actor. Rebuilding Commerce alone leaves the adopted
decision unchanged. [Sample manifest](../../modules/kickoffCore/data/manifest.json)

### Storefront endpoints

Agora Web (`agoraWeb`) and eWaste own the storefront endpoint defaults.
Commerce admits the Apparel storefront origin when its Agora composition selects Apparel.
Platform independently selects the `agora.apparel` project Sample. Its storefront
therefore remains available to the WCMS Online and Process receivers when Commerce
selects no Agora domain. Waste admits the Circa browser and Telegram origins from
eWaste. It does not admit the Apparel origin. Platform and WCMS Online serve
both applications. WCMS Staged serves Circa through its general Media proxy.
Process serves Circa’s communications and Agora reviews. Agora discovers the
Engagement API URL through Platform’s public bootstrap, which uses the registered
Process endpoint. Deployments can still override it with `VITE_STOREFRONT_ENGAGEMENT_BASE_URL`.

Native derives ordinary admissions from selected applications and their local
API receivers. Use `originEndpointOverrides` or explicit `originEndpoints` in
the receiving server’s `config/properties.js` only for a deployment difference.
Axis is admitted on Native runtimes with locally owned callable modules. Nexus
uses Platform's public bootstrap and Online CMS and Editorial. On Process, Nexus can read the active contact form and published testimonials,
submit a contact enquiry, and submit a private testimonial candidate. The Nexus
receiver metadata names these four Engagement operations. Other Process routes
remain closed to Nexus. WCMS Staged denies Nexus entirely.

nRouter supplies the common loopback host and protocol defaults. Use the same `VITE_AGORA_APPAREL_PORT` or `VITE_CIRCA_PORT` value in
the backend and Vite launch environments when changing the shared development
port. A later layer can extend an admitted `originEndpoints` entry or add an
exact origin. Use `originEndpointOverrides` to admit an inherited endpoint or
deny an effective endpoint on a receiver.

### Independent tenant preparation

Platform dispatches to its local Profile service. Native peers call the same
Profile API on Platform's existing secure port, `https://localhost:4301`.
The saved `dev.nodics.kickoff-local-backend` LaunchAgent supplies the
localhost certificate and key to the backend runtimes and adds that certificate
to Node’s process trust. Use the same listener and trust inputs for Profile mail and
coupon proofs, coupon reminder delivery, Product listing reads and Communication
eligibility. Reload the saved definition at the next supervised restart. For a manual launch, supply the absolute file paths through
`NODICS_HTTPS_KEY_FILE` and `NODICS_HTTPS_CERT_FILE`, and point
`NODE_EXTRA_CA_CERTS` to the certificate trusted by the calling runtimes.

For the first start of an empty, default-Enterprise installation, use Profile’s
default-only launch. Init creates the default Enterprise and tenant. The existing
proof-bound Enterprise lookup can then bring the receivers into service. Enable
tenant provisioning once Profile holds the reviewed deployment assignments for
that installation. An inventory hold requires a Profile owner review before
retrying with that opt-in.

Set `NODICS_TENANT_PROVISIONING_ENABLED=true` at backend launch to select
Profile tenant bootstrap inventory and namespace preparation across the
participating runtimes. The Framework binding defaults to false. Select it
independently of employee onboarding and recovery when installed business tenants
must be available, including for cross-tenant identity assessment. Framework defaults,
validation, proof-bound calls, retained deployment grants and namespace pins stay
with their owners. This selection does not qualify registration or recovery and
cannot adopt historical missing provenance or widen a retained grant.

Native Commerce and Commerce Staged enroll `agoraCatalog` in their respective
`kickoffLocalCommerce` and `kickoffLocalCommerceStaged` databases. For a
non-default tenant with a derived namespace, nDatabase compares the entire
module map against its durable pin. An existing pin keyed by `apparelProduct`
requires reviewed reconciliation before that tenant can use the renamed owner.

Order’s Local operational and dedicated-tenant review Samples use the `agora`
group to select the Apparel store. An existing Order review policy installed
from version 0.0.1 requires Order-owner reconciliation because its installer
accepts an existing record only when its decisions and release evidence match.

### Native Local browser HTTPS

Use the same certificate and key paths in Axis and Circa's frontend launch
environment and trust the issuing certificate in the browser. Open Axis at
`https://localhost:3100` with Platform at `https://localhost:4301` and Waste
at `https://localhost:4371`. Open Circa at `https://localhost:3600` with its
existing Profile proxy target set to `https://localhost:4301`. Supply the
same Node CA trust input for the proxy and smoke checks. The existing Telegram
tunnel keeps its public origin and uses the trusted HTTPS Circa Vite listener
as its connector origin when Vite terminates TLS. Select the existing
connector CA pool and the certificate hostname `localhost`.

### Owner-defined launch policies and foundation profiles

Profile defines the neutral journey and qualification inputs listed in its
[owner contract](../../../nodics.ai/nodics.platform/modules/profile/llm/contracts/identity-access-lifecycle.md#launch-selection-and-qualification).
The saved backend launch definition carries the existing reviewed choices under
those names. Reload that definition during the next planned supervised restart.

Cronjob independently defines draft and activation opt-ins. SMTP and stored
verification keep their existing private launch names at their Framework
owners. Kickoff supplies the approved targets, recipients and credential
references through its selected runtimes.

Platform, WCMS, Axis and Location Map own the reusable foundation template copy.
The runtime selects its corresponding profile and can override just an intended
difference in its usual configuration layer.


Native startup carries no live-reset profiles or reset-only source selectors.
Framework nSystem and BackOffice retain disabled defaults and inert inventories.
The [retired scope evidence](../../test/fixtures/nativeLiveResetScopeBeforeRetirement.json)
preserves reference model/assertion/index choices for tests. It is not startup
configuration or deletion authority. Offline maintenance keeps its existing
provider-owned selection, explicit outage and execution requirements.

The selected sealed observation also resides in the Circa module's
`test/evidence/setup-observation/circa-native-reviewed-revision-25.json`.
The Circa module binds the plan file and its SHA-256 checksum. nPublish
resolves the plan selected by the preparation recipe on its six participating
Native receivers. WCMS Online has no plan selection. Each observation request
still requires its existing caller and deployment authority.
`test/circaNativeObservationSelection.test.js` verifies the receiver projections,
the 93 stages and the independent catalogue checksum.
