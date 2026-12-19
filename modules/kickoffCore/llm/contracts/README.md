# kickoffCore LLM Contracts

Kickoff Core selects the project documentation pack from the project root.
It owns no data directory or release manifest. The reference modules own their
Samples. Profile, Workflow, Store and the other receiving modules validate and
apply their own decisions.

Profile owns the installation's shared internal service account. Each runtime
declares its identity and requests modules from the canonical deployment graph.
The seven-runtime source gate is `test/runtimeAssignmentDataPack.test.js`.

## Commerce Acceptance Publication Bindings

Use [the project fixture](../../../../test/fixtures/acceptance.json) only for
the selected verification command. Individual applications own their
reference records. A newly named project requires no copy of these bindings.

Keep these expectations independent of the owner manifest. They are
test inputs only. A partner can browse releases and run ordinary setup
without authoring an acceptance catalogue.

The Commerce Staged acceptance command reads the selected catalogue from
`test/fixtures/acceptance.json` and the environment's fixture through
nTooling's `projectRuntimeAcceptance`. Product verifies Online publication
evidence for Product, Pricing, Promotion, Inventory, Tax and Media. Each
receipt identifies its publication code, root, source version and target
version. The target can be a graph digest.

Product requires a distinct approved receipt for every expected Product root.
The Apparel fixture leaves that list empty until the owner supplies complete
evidence. A single receipt cannot qualify the catalogue. For the other five
Apparel owners the fixture binds individual fields through
`NODICS_AGORA_APPAREL_<OWNER>_PUBLICATION_*`. Missing bindings resolve to an
empty string and qualification stops. Native Local fixture coverage lives in
`test/projectAcceptanceFixtures.test.js`. The running receiver reads its
business policy through the normal Framework and Store owners.

## Local Search Reset Inventory

Native startup selects no live-reset profiles or model/index deletion scope.
The retired role inventories and exact model/index assertions are historical
reference evidence in `test/fixtures/nativeLiveResetScopeBeforeRetirement.json`.
Tests compare selected search configuration to that frozen scope without loading
it as runtime properties. Framework capabilities retain their inert inventories;
nSystem and BackOffice retain their disabled defaults. A deliberately selected
future live record reset must provide its own bounded runtime policy.
Offline maintenance uses the existing nTooling/database/cache/search owners and
explicit operator scope; historical evidence grants no deletion authority.

## Agora operational contributions

The current Agora group contains `agoraCore`, `agoraCatalog` and `agoraWeb`.
The `agora.apparel` project Sample supplies the explicit Store reference release
to operational Commerce. Inventory receives its opening stock and Promotion
executes its campaign setup after the required publication evidence exists.

## Internal service calls after placement changes

Commerce uses the shared authenticated service account's named permissions,
including reward earnings and carbon settlement. Module placement comes from
the selected graph. Loyalty, Waste and Commerce continue to enforce their own
caller pins, balances, reservation, idempotency and settlement rules. When a
module moves, build and deploy the new graph on the affected runtimes and Profile.
Existing tenant namespace snapshots require their independent owner checks.
