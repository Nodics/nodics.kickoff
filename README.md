# Nodics Kickoff

Nodics Kickoff is the reference customer project used to prove independently packaged
Nodics runtime groups and local runtime topologies. It demonstrates how a
customer can run Nodics locally, inspect the framework, and start
customization.

## Setup and Validation

These guides are readable directly from the repository before any server or
documentation pack is running:

| Audience | Guide |
| --- | --- |
| New developer or administrator | [Local setup to live](data/docs-v001/records/documentation/kickoffDocumentationRelease002ComponentData.js) |
| Developer configuring backends | [Local runtime](data/docs-v001/records/documentation/kickoffDocumentationRelease002ComponentData.js) and [configuration inheritance](data/docs-v001/records/documentation/kickoffDocumentationRelease002ComponentData.js) |
| Developer or QA verifying changes | [Local acceptance checklist](data/docs-v001/records/documentation/kickoffDocumentationRelease002ComponentData.js) |
| Operator managing publication | [Local publishing operations](data/docs-v001/records/documentation/kickoffDocumentationRelease002ComponentData.js) |
| Architect or release owner | [Deployment qualification](data/docs-v001/records/documentation/kickoffDocumentationRelease002ComponentData.js) |

After governed documentation publication, use Axis Documentation > Nodics
Kickoff > Run Kickoff Locally, or search for "Local acceptance checklist".
Backend checks and frontend verification are separate; live acceptance can
mutate data and requires explicit execution and approval intent. Start with the
checklist's configuration-only checks, not a fresh reset.

Implementation partners customize only their own backend and frontend projects.
Nodics maintains framework capabilities and domain accelerators; reusable
improvements go through the separate Nodics contribution/request and release
channel. Follow `AGENTS.md` and the resolved framework's canonical
`nodics.foundation/modules/nSetup/llm/contracts/customer-project-mode-contract.md`.
Circa and Agora reference extensions are demo data/composition ONLY. They retain
reference identities, branding, content, optional sample records and explicit
composition selections. Reusable behavior, defaults and access definitions belong
to the existing implementing framework module or accelerator. Genuine partner
projects remain extensible: an e-waste partner can create its own application and
customize `eWaste` and `nodics.waste` through supported contracts.

For example, an Agora retailer can add a project module and a check for its
own integration. Use nTooling to run supplied commands and keep only unique
steps, input selections and thin shortcuts in the project. The customer
project contract covers this under “Partner extension and script ownership”.
A missing extension belongs with its Nodics owner for review.

Profile owns standard bootstrap users, access mechanics and runtime assignments;
implementing modules contribute permissions and business-area access definitions.
Axis presents business area + No access / View / Edit / Full control + Scope,
resolved by Profile and enforced by backend owners. Full control never bypasses
approval, ledger/financial rules, simulation gates or tenant isolation.
Demo identities, accounts and assignments are optional Kickoff data, not standard
bootstrap prerequisites. A selected complete demo may require its declared
fixtures. Documentation and business releases are independently selected and
governed; neither silently imports the other or grants access.

The authorized reference/access refactor has no backwards compatibility. Current
consumers move to canonical owners and superseded adapters, routes and role aliases
are removed. Preserve historical evidence and installed receipts; this source
contract does not authorize replay or live migration. No new catch-all module or
parallel authority is permitted.

```text
nodics.kickoff/
  modules/
    kickoffCore/
    kickoffApi/
    kickoffInt/
    agora.apparel/
    circa.ewaste/
  envs/
    kickoffLocal/
      platformServer/
      wcmsStagedServer/
      wcmsOnlineServer/
      processServer/
      commerceServer/
      commerceStagedServer/
      wasteServer/
```

Native Local has seven backend runtimes. Platform remains separate, as do WCMS
Staged, WCMS Online and Commerce Staged. `commerceServer` hosts Commerce and
Loyalty. `wasteServer` hosts Waste and Location. `processServer` hosts Process,
Cron and Engagement/Communication. Existing module ownership and all eleven
database names are retained. Cron keeps its separate database. Docker Local
remains deferred and frontend applications deploy separately.
Logical role membership does not replace authorization or financial controls.
Effective runtime loading and service merging remain controlled by module
indexes.

Kickoff may default to the sample layout where it sits parallel to
`nodics.ai`, the Nodics framework repository root. Customer projects may use
their own workspace name and folder structure, so framework dependency
resolution must also support explicit local framework-root configuration.

The reusable Agora accelerator lives in `nodics.accelerators/modules/agora`.
Its children are `agoraCore`, `agoraCatalog` and `agoraWeb`. Kickoff's
optional `agora.apparel` module supplies Sample data and reference composition.
Start the shopper frontend from `nodics.exp/nodics.agora.apparel`.

`modules/` and `envs/` use the standard Nodics module-group shape for
consistent tooling and governance, but they are structural groups only. The
loader traverses them to discover their runtime children and never activates
the containers themselves.

From the Framework checkout install its dependencies with `npm ci`. Then run
these commands from the Kickoff checkout using the installation's private
bootstrap credentials and trusted local TLS.

```sh
npm ci
npm exec -- nodics project:validate --environment=kickoffLocal
npm exec -- nodics project:run topology:preflight
npm exec -- nodics project:run topology:start
```

From a second terminal run `npm exec -- nodics project:run topology:status` to check all seven
receivers. Use `npm exec -- nodics project:run topology:stop` to stop this checkout's supervised
processes. For an individual launch, run
`npm exec -- nodics start --environment=kickoffLocal --server=platformServer`.
Use the exact server directory name for another receiver. Wait for Platform
before starting dependent servers. Use `node test/runtime-prepare.test.js platformServer`
for focused preparation. The `project:validate` command validates the
project and selected environment.

If the journey starts from an AI coding tool such as Codex, Claude Code, GitHub
Copilot, or another repository-aware assistant, the user can provide the
Kickoff GitHub repository URL directly. The AI tool must read root `AGENTS.md`,
then the nearest `modules/` or `envs/` `AGENTS.md`, before changing source,
data, topology, or documentation. Use `nodics.installer` only when the user
wants to create, repair, or operate a separate local customer workspace.

`topology:start` supervises the declared direct-Node `kickoffLocal` backend
runtimes from one terminal. Start
each frontend independently with `npm run dev` in its application repository. The supervisor refuses unknown busy ports and
stops only processes whose generated PID ownership belongs to this checkout.

The Native Waste API listens at `https://localhost:4371`. Its runtime loads the
Waste framework and accelerator modules. The guided setup selects
`wasteMaterial:core-v001` and `eWaste:core-reference` first. An administrator
can then adopt the optional `circa.ewaste:waste-policy` Sample through the
existing import workflow. [Native Local setup](envs/kickoffLocal/README.md)

Native Local is the reference deployment for this checkout. The separate
Docker Local topology is deferred until its environment is restored and
qualified.

Kickoff does not install framework modules through project-local symlinks or
project-owned `.env` files. Its package dependencies point at the available
`nodics.ai` checkout, and the project bootstrap script delegates lifecycle
commands to that framework tooling directly. Use `npm ci` for deterministic
project installs; update package dependency coordinates and layered properties
when the framework checkout moves.

Customers and partner developers should run Nodics lifecycle checks from their
project repository. The installed nTooling bridge supplies
`npm exec -- nodics clean`, `npm exec -- nodics build` and
`npm exec -- nodics release:check`. Do
not copy framework clean, build, release, security-boundary, or framework
publication-qualification implementation into customer projects.

`npm exec -- nodics release:check` prints the selected directories. With explicit
`--execute`, the Framework runs its configured gate first. Kickoff then
runs `npm ci`, `npm audit --omit=dev` and `npm test`. To check the Framework
publication interruption contracts alone, run
`npm exec -- nodics project:run qualification:publishing-interruption-contracts`.

The canonical project identity is `package.json.name`. Do not create
`nodics.project.json`; project command aliases are discovered from environment
server metadata and conventional acceptance scripts. Human-readable project
metadata lives in `package.json.nodics`. nTooling builds the Native deployment
from the environment and server packages. Agora owns its capability composition.
The selected reference receivers request optional content through `referencePacks`.
`kickoffCore` supplies project documentation. Acceptance commands read project
fixtures from `test/fixtures/acceptance.json` and Native evidence from
`test/fixtures/acceptance/kickoffLocal.json`. Data packs are declared by
each module's `data/manifest.json`. The Circa coordinator belongs to eWaste.
This project selects auction and transfer fixtures in `scripts/acceptance/fixtures`.
Use `npm exec -- nodics project:run acceptance:circa-end-to-end --help` to view
the owner command. The separate Apparel renderer integration takes this
checkout as an explicit input to the storefront's `test:reference`.
Runtime startup facts are discovered from
the selected environment server packages under
`envs/<environment>/*Server`. The installed nTooling registry supplies the
project commands directly. Use the Process, Waste and
Commerce starts for their respective co-hosted Engagement, Location and Loyalty
modules. WCMS Staged and Online have distinct starts. Generated projects keep
their own deployment facts and inherit execution, validation and lifecycle
behavior from `nodics.ai`.

For Local verification, read the [Local acceptance checklist](data/docs-v001/records/documentation/kickoffDocumentationRelease002ComponentData.js).
It is available before setup and through Axis after documentation publication.

### CI Framework Selection

For Native Local, the [verification workflow](.github/workflows/verification.yml)
reads the full 40-character Framework commit from
[`.github/native-local-framework.sha`](.github/native-local-framework.sha).
This applies on Native Local release branches and when the repository variable
`NODICS_KICKOFF_DOCKER_LOCAL_PAUSED` is `true`. Other runs use the repository
Actions variable `NODICS_FRAMEWORK_SHA`.

Publish the compatible Framework commit first, then update the applicable
selection. CI rejects missing or malformed revisions. Verify the resulting
Kickoff run against that exact Framework commit before promotion.

Current cleanup decisions and remaining work are tracked in the
[ownership audit and remediation record](test/evidence/final-ownership-audit.md).

The `qualification` suite covers Native deployment contracts, including effective configuration inheritance.
The root exposes three npm scripts. `npm test` runs the full offline plan.
`npm run test:native-local` runs the smaller CI plan. Both end with runtime
preparation. The HTTP probe stays separate. The [suite selections](test/suites.json)
preserve test order, process boundaries and qualification concurrency.
Run one group with `npm exec -- nodics test:suite --suite=project:qualification`
or replace `qualification` with `documentation`, `identity-authority`,
`agora-commerce`, `multi-domain`, `circa`, `data-ownership` or `prepare`.
To list installed Framework operations run `npm exec -- nodics project:validate --list-commands`.

Use `npm exec -- nodics project:run <command>` from this checkout for owner
commands. The Commerce journey and Waste discovery targets are `acceptance:commerce-journey`
and `acceptance:waste-backoffice`. The same syntax accepts
`acceptance:loyalty-reward-checkout`, `acceptance:runtime-grants`,
`acceptance:editorial-live`, `acceptance:capability-registry` and
`acceptance:functional`. Pass command options directly after the name.
Keep execution and publication approval explicit. For focused offline Waste checks,
use `node --test modules/circa.ewaste/test/circaWastePolicyContract.test.js`
or `node --test test/wasteRuntimeCompositionContract.test.js`.

The remaining live HTTP probe has its own `npm run test:waste-http` command.

When the stack is running, open Axis at <https://localhost:3100> and use the
Documentation group to read:

- Framework documentation from `nodics.ai/nodics.docs`;
- Nodics Axis product documentation from
  `nodics.ai/nodics.platform/modules/axis`;
- Nodics Kickoff project documentation from this repository;
- Swagger/OpenAPI reference grouped by backend-published runtime and module
  metadata.

Kickoff documentation should explain project setup, local bootstrap, sample
customization, environment/server topology, and project-owned data. It should
not document reusable framework behavior as if Kickoff owns it.

Run `npm exec -- nodics test:suite --suite=project:agora-commerce` for offline checks. The live Apparel
journey installs data, approves publication and exercises checkout. Only
after reviewing that scope and starting the required backends, run
`npm exec -- nodics project:run qualification:commerce-live --execute --approve-publications`.

Choose each Local operation separately. The first two commands below authorize
publication and can change retained data. Only run a command with approval for
its effects on this deployment.

```text
npm exec -- nodics project:run acceptance:local --execute --approve-publications
npm exec -- nodics project:run acceptance:guided-initialization --execute --approve-publications
npm exec -- nodics project:run acceptance:capability-registry --execute
```

`acceptance:local` verifies the running split Local stack through Nodics APIs.
Native Local uses Framework’s `project:local-reset-maintenance` for separately
approved clean-slate work with the backends stopped. Normal startup and
governed Init follow that maintenance phase. `acceptance:local:fresh` uses the
live BackOffice coordinator in deployments that explicitly enable it.

`acceptance:guided-initialization` exercises the developer-facing foundation
profile through authenticated Nodics APIs. It resolves WCMS Staged and Online
by their semantic publication roles, validates and installs the ordered Init
and Foundation releases, proves repeat execution is an idempotent no-op, checks the
import history, confirms Online cannot expose data-import operations, and
verifies the resulting publication lineage and Nexus Online delivery.

`acceptance:capability-registry` is non-destructive to business data and expects
Platform plus the consolidated Process server to be running. It verifies that
Process is observed through `processServer` with both `workflow` and `cronjob`
technical modules, temporarily exercises Process registration and Axis
activation, proves the capabilities enter Axis only after activation, and
restores the original functional-module lifecycle state.

After local acceptance, preview the Framework qualification plan from the project.
The second command executes its Local checks and requires a running deployment.

```text
npm exec -- nodics project:run qualification:deployment
npm exec -- nodics project:run qualification:deployment:local
```

The first command prints a non-mutating plan. The second runs the strict
framework release gate, publishing/security checks, mutating retained-data
project acceptance and live Redis contracts, then writes sanitized local evidence under
`envs/kickoffLocal/generated/deployment-qualification/`. It never approves
production. Peak load, soak, penetration, managed-provider failover,
backup/restore, measured RPO/RTO, residency, real external providers, and human
accessibility remain named-owner deployment gates. See the generated Kickoff
documentation page “Deployment qualification” for the beginner and operator
journey. The bounded fresh-database variant requires the explicit
`--include-fresh` flag.

When the framework checkout is not located at the default sample location,
update the declared framework package dependency and its lockfile. Project
scripts use the `nodics` executable supplied by the declared
`nodics.foundation` dependency. No `.env` configuration file and no `.nodics/`
links are required for Kickoff runtime resolution.

Keep project-root `.nodics/`, `temp/` and `generated/` absent. The selected
environment's private `generated/` tree holds runtime credentials and local
helpers in `local-runtime/`, supervisor records in `local-topology/`, acceptance
evidence in `acceptance/` and browser artifacts in `browser-validation/`.
Never commit or bulk-clean these locations. Server `generated/build.json`
is required for startup. Use the server build command to regenerate it.
Keep generated service, facade, controller and test trees out of Git.
For custom storage inside this checkout, add its path to `.gitignore` before
startup. A shared environment helper or build workspace has no server owner
and must stay outside server `runtimeData/`.

Framework integration work must stabilize dependency resolution, module skeletons, formatting,
and runtime-scoped clean/build behavior before more broad code movement.

Kickoff configuration follows the framework classification contract:

- project identity belongs only in `package.json.name`;
- `nodics.project.json` must not exist; tooling discovers project commands from
  package metadata, `envs/*` server metadata, and `scripts/acceptance`;
- root `config/properties.js` must not redeclare project identity, descriptor
  versions, environment topology, or domain composition that belongs elsewhere;
- local shared environment defaults belong in `envs/kickoffLocal/config/`;
- each server package declares its role, active modules and startup metadata.
  Its properties file selects database names, listener ports and receiver-specific overrides;
- reusable policy defaults such as `apiExposure`, import/export, media management,
  provider defaults, limits, discovery flags, and tooling gates belong in the
  implementing framework or reusable domain module; genuine customer modules
  contribute only intentional policy differences;
- permission definitions, roles and group-permission mappings are implementing
  owner data packs under Profile governance, not configuration defaults. Grants
  and assignments are governed Profile data; demo principals and assignments
  remain explicitly selected project data. Properties never grant permissions;
- project, environment, server, and node config files should contain only
  intentional deltas: topology, local coordinates, secret references, active
  runtime composition, or explicit enable/disable overrides;
- runtime files default to `<server>/runtimeData/`. Override `servers.default.storage.root`
  only for a different shared root. Relative roots start under the server.
  Relative module paths use that root and absolute paths select the exact
  destination. A single writer can override only its own directory. Keep custom paths out
  of source control. Preserve retained Media in both `runtimeData/media/`
  and any earlier `temp/media/` location.


Application Builder reads standard Commerce and Apparel templates from the
installed Framework. Keep the project free of repeated presets, frontend and
runtime lists. Standard plans use starter Store, market and catalog values.
A partner can supply different market answers or a custom composition when
generating a project. For Apparel, choose `--sample-data=true` to include the
single reference pack discovered from its extension hierarchy and manifest.
Discovery leaves it unselected by default. Select an explicit frontend root or `--frontend-code`
when the experience workspace has multiple storefronts. A plan leaves runtime
activation, import, CORS, build permission and deployment acceptance unchanged.

The optional Native scheduled-review scenario uses explicit Cron owner data.
On the Process runtime's `node0`, use the default Enterprise's authorized
runtime configuration administrator to approve `localScheduledReview` through
`POST /nodics/cronjob/v0/schedules/targets/approve`. Select the exact reviewed
Process `triggerCode`, the label `Local scheduled review`, the expression
`0 * * * * *` and context `{ "reviewPurpose": "Scheduled local review" }`.
The trigger must reference a published workflow and the same Cron job for
accepted execution. Set `NODICS_CRON_SCHEDULE_DRAFTS_ENABLED=true` when drafting
the inactive job, and independently set
`NODICS_CRON_SCHEDULE_ACTIVATION_ENABLED=true` for reviewed activation.
Enrollment persists the choice only and requires no Kickoff property or
server restart. It creates no trigger, job, or timer.
For Cron's own execution command, also supply `NODICS_LOCAL_REVIEW_JOB_CODE` and
`NODICS_LOCAL_REVIEW_APPROVAL_REFERENCE`; provide the runtime operator token only
through `NODICS_CRONJOB_ACCEPTANCE_TOKEN`. Inspect persisted execution and downstream
Process evidence, then explicitly deactivate the job. The reusable lifecycle and
execution checks remain in Cron's [contract](../nodics.ai/nodics.process/modules/cronjob/llm/contracts/inactive-schedule-drafts.md).

Native Platform inherits the Axis and Content group prerequisites from Axis's
data manifest. nImport uses the deployed prerequisite graph and the declared
Profile receiver. Axis and CMS own their release data, while Profile owns
assignments and preserves existing group decisions.

Platform selects Profile's employee session, customer session and private callback
categories in `envs/kickoffLocal/platformServer/package.json`. Profile owns these
receiver categories. nRouter applies the selection and any explicit denial.
Profile checks the signed caller and the permissions for the requested operation.

Canonical acceptance commands consume reference scenarios from
`test/fixtures/acceptance.json` and Native evidence from
`test/fixtures/acceptance/kickoffLocal.json`; neither file is startup configuration.
The Product acceptance command derives each Store’s expected Product codes from
the selected owner preparation. Agora supplies 61 Product roots. Circa supplies
43 through its reviewed catalogue. Online verification requires independent
approval receipts for each root. Circa retains its 48 original domain tuples.
