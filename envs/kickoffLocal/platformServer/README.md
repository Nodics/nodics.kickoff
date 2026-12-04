# Platform Server

Platform Server runtime composition and configuration boundary for Nodics Kickoff.

Local Platform declares the Commerce and Loyalty framework roots for their exact
Platform-targeted data-release contributions. These roots expose selected source
catalogue entries only; their runtime capabilities remain inactive until selected
by their owning server compositions, and installation remains operator initiated.

## Ownership

This server boundary owns the areas declared in `package.json.nodics.owns`. It must not take ownership of framework source, unrelated customer-project modules, frontend application source, or generated customer-local output.

## Extension

Change this package only when the requested behavior belongs to this boundary. Use existing module metadata or governed owner records when they already supply the value. The implementing module owns technical defaults. Add a receiver override only when this receiver needs a deployment-specific difference.

## Verification

Enterprise setup inspection, privacy and resume qualifications remain independent,
default-false process bindings on Local Platform only. Adopt resume qualification
only after the installed owner evidence and scoped human approval; it enables no
automatic continuation or registration. Fresh inspection and a separate explicit
UI Resume retain the original setup key, actor checks and immutable intent.
Run the setup qualification test in `test/configurationInheritanceContract.test.js`
to check independent flags, sibling isolation and unchanged registration defaults.

Platform requires the Framework `dynamo` module. It inherits the module’s enabled
`runtimePropertyGovernance.persistence` default for schema-owned configuration. Native Local tooling supplies the stable
encryption prerequisite in its private generated credential file. Use the
declared runtime schema for governed Telegram credentials. The existing
`NODICS_TELEGRAM_BOT_TOKEN` launch input is available for the sole admitted
default-tenant bot. Adopt the explicit Circa enrollment Sample to activate
the reference application on an existing Local data set.

After changes, run the nearest focused test or the Kickoff structure and documentation checks from the project root.

Axis and Circa browser sessions inherit Profile's Strict and Secure cookie
policy. Native browser origins use the existing trusted HTTPS launch inputs.
Profile owns browser admission and the exact origin and CSRF checks. Public
customer signup requires the separately approved Profile signup policy.

Native Platform inherits nAuth's strict bootstrap validation. Use the existing
private launch input `NODICS_BOOTSTRAP_ADMIN_PASSWORD` to supply a strong
administrator bootstrap credential when retained launch material is weak.
A clean Local installation can use the existing private generated credentials.
Profile preserves the installed administrator on restart. Use the governed
Profile credential operation for any change to that account.

Profile's default `profileExternalIdentity.maximumAssertionAgeSeconds` is 3600
(60 minutes). This applies to signed external sign-in proofs, not session
lifetime; signature and application checks remain enforced. Override this through
the normal layered configuration if a stricter business policy is required.

The server package selects Profile's `profileInternal` receiver for private
recipient and employee application decision callbacks. Profile keeps this
surface closed until a deployment selects it. The existing signed caller,
module, permission and private capture checks still apply. Verify with
`node --test test/circaCouponRecipientExposureSelection.test.js`.


## Selecting access definitions

In Axis **Module Registry**, activate the capability whose access definitions
you need. Platform supplies the standard enterprise roles, WCMS the content
roles, Engagement the operator group, Commerce the product, store, promotion,
order and merchant definitions, and Waste the operational and business access
levels. These selections import their owner-defined releases through Profile.
The Platform bootstrap keeps the Profile and runtime configuration groups.

Local Platform derives the Init-only **Axis access definitions** profile from
the Axis manifest and the deployed package graph. nImport installs `axis:accessGroups` and its
exact prerequisites through the normal tenant initialization lifecycle, preserving
existing narrowed or inactive references. This supplies the tenant-local groups
required by enterprise roles; it creates no employee or responsibility assignment.
Enterprise role setup, email verification and onboarding qualifications remain
separate. Sibling runtimes and framework defaults do not select this profile.

Local Platform derives the Init-only **Content access definitions**
profile from the same owner manifests for every admitted tenant at
startup. It installs `cms:businessAccessGroups` through the same nImport owner
and exact prerequisites, without activating CMS code on Platform. This prevents
globally installed Content roles from referring to missing tenant-local groups.
The authority's `cms:businessAccessRoles` release and actual employee assignments
remain separate authorized actions. Existing narrowed or inactive groups are
preserved; no onboarding, membership or setup qualification is enabled here.

For Circa, use the existing **Prepare** action. Its Platform Init batch installs
the relevant enterprise roles, business access levels and groups before the
demo operator and staff assignment steps. The Circa Sample data manifest
adopts the separate `circaIdentityAuthority` guided profile for authorized
independent review. Choose Engagement separately when enabling that capability.

Nexus preparation resolves the Engagement release’s actual Operational
owners through BackOffice, nImport and nConfig. In Native Local, Engagement
Core and Testimonial share `processServer` with role `PROCESS`.
The same preparation and import checks govern that receiver.


Employee recovery uses its independent `NODICS_EMPLOYEE_RECOVERY_ENABLED`
selection for both the existing API category and Profile service. Onboarding's
selection does not enable recovery. Framework inventory/writer qualification stays
false until actual installed evidence independently qualifies each owner boundary;
this selection grants neither readiness nor password-write authority.

The independent Local read-only assessment selection is
`NODICS_IDENTITY_ASSESSMENT_ENABLED`. Recovery inventory and writer
attestations use `NODICS_RECOVERY_INVENTORY_QUALIFIED` and
`NODICS_RECOVERY_CREDENTIAL_WRITE_QUALIFIED` only after separate installed
evidence. Their bindings retain a fail-closed false selection; selecting
recovery or assessment alone does not assert either qualification.

Tenant bootstrap API exposure follows the effective
`profile.tenantProvisioning.enabled` switch.
The inherited Profile binding applies `NODICS_TENANT_PROVISIONING_ENABLED`
with a false default.
Account recovery can retain existing tenant bindings while onboarding is disabled.
Namespace binding and password recovery still require their own authorization.

Controlled Local unused-invitation acceptance selects
`NODICS_INVITATION_WITHDRAWAL_ENABLED`, with independently reviewed
`NODICS_TEAM_SERIALIZATION_QUALIFIED` and
`NODICS_INVITATION_WITHDRAWAL_QUALIFIED`. Profile owns these typed bindings and their false defaults. Profile derives Team route exposure from the effective feature selection.
Supply each installed qualification independently at launch.
Membership switching and other lifecycle qualifications remain independent;
the native invitation task exposes only the Framework's admitted actions.

Profile owns the `NODICS_PROFILE_COMMAND_RECEIPTS_ENABLED` launch binding.
It accepts the earlier Local variable as a fallback. The framework journal
is disabled by default and preserves the existing owner and permission checks.

Native Platform is the only BackOffice host in this environment and inherits
the Framework memory store. The other six runtimes send registrations to it.
After a Platform restart, live registrations rebuild the lease view. BackOffice
waits one lease window before reconciling missing observations for this
environment. Redis still serves the independent Auth cache.

Activation routing inherits capability-owned targets and nConfig deployment
ownership. Do not restore standard Profile/Workflow/Cronjob server pins here.
Keep only an intentional different or ambiguous target through the existing keyed
override; source facts and required/USER/ACTIVATION flags stay with their owners.
Loyalty eligibility now names Profile as receiver. Preserve its earlier target
receipt as historical evidence; normal owner preflight confirms any later action.
Nexus derives its Process receiver from the selected Engagement release’s
Operational owners. Keep reviewed target exceptions in the existing owner path.

Platform derives peer access sources from Axis's manifest adoption and the
deployed graph. The Loyalty group uses Wallet's complete owner recipe,
including its transfer and permission catalogues. EXPLICIT and Sample release
selection and original actor admission follow their existing import rules.

Acceptance scenarios now use the existing project testing scope:
`test/fixtures/acceptance.json` contains common reference inputs, and
`test/fixtures/acceptance/kickoffLocal.json` contains Native deployment evidence
and probes. Paths are relative to the project root. The unchanged canonical
commands and named profiles use nTooling's existing projectRuntimeAcceptance API.
Do not restore tooling.acceptance scenario data here. Keep actual runtime policy
in its owning layer. Historical tuples remain historical; missing/current evidence
must pass the existing owner APIs before any readiness claim.
