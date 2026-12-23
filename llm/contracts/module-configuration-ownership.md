# Project module configuration ownership

Kickoff contributes the composition and reference content selected for this customer project. First trace a proposed setting to its consumer. Use the active module graph for placement and availability, the owning manifest for release facts and the existing governed record for business policy or approval. When a consumer needs a technical setting, its Framework or accelerator module supplies the default. A customer override belongs at the narrowest layer that consumes the difference. [Project instructions](../../AGENTS.md)

## Project and module contributions

| Optional reference | Existing owner | Project selection |
| --- | --- | --- |
| [agora.apparel](../../modules/agora.apparel/llm/contracts/README.md) | Agora Apparel with `agoraCore`, `agoraCatalog` and `agoraWeb` | Apparel catalogue, Store and linked Sample data |
| [circa.ewaste](../../modules/circa.ewaste/llm/contracts/circa-application.md) | eWaste and the participating domain modules | Application identity, selected preparation and related Sample data |

Neither reference is a required project template. Do not copy approvals,
demo identities, port lists or test wallets into a new application. Use
the effective deployment graph and owner records.

| Configuration boundary | Current contribution and consumer |
| --- | --- |
| [Project root](../../config/properties.js) | Empty extension point. The shared [Native Local environment](../../envs/kickoffLocal/config/properties.js) also exports an empty properties object. |
| [Module group](../../modules/config/properties.js), [Kickoff API](../../modules/kickoffApi/config/properties.js) and [Kickoff Integration](../../modules/kickoffInt/config/properties.js) | Empty extension points. Their standard pre- and postscripts remain available for project-specific hooks. |
| [Kickoff Core](../../modules/kickoffCore/config/properties.js) | Selects the project documentation pack, setup profile and publication baseline on Platform and the two WCMS receivers. |
| [Agora Apparel](../../modules/agora.apparel/config/properties.js) | Empty extension point. nImport discovers the selected pack’s sealed preparation recipe. Store uses its profile key. Explicit denials and replacements take precedence. |
| [Circa eWaste](../../modules/circa.ewaste/config/properties.js) | Supplies the reference application's identity, artwork, reviewed preparation and sealed observation descriptor. BackOffice, eWaste and nPublish consume these declarations. |

The project root, structural group and five customer modules currently contribute no pre- or postscript steps. The Native deployment selects its receivers through their package metadata. A project or runtime selection alone grants no import, publication or caller authority. [Native Local composition](../../envs/kickoffLocal/README.md)

## Accelerator selection

Agora owns `activeModules.compositions.agora`. Commerce selects capabilities.
Platform, Commerce Staged and WCMS Staged explicitly request `referencePacks`
for the selected domain. The accelerator works without a Sample when those
requests are omitted. A deliberate `none` selection removes both. Commerce
derives the selected operational sections from the Staged pack and its recipe.
nImport still checks the receiver and the import decision.

## Kickoff Core

- `data.contentPacks.packs.kickoffDocumentation` names the source manifest section and the project's display title. nImport resolves the pack through its content-pack service.
- `backofficeApplicationInitialization.profiles.kickoffdocs` identifies the Axis documentation reader profile, its type, presentation order and summary. The existing context binding supplies the owning project code.
- `cms.publication.baselines.kickoffdocs.contentPackCode` connects the CMS publication baseline to that pack. Its release identity, files and checksums come from the project manifest. The current release is `nodics.kickoff@0.0.0`. Release-numbered filenames in its manifest are physical source names. It targets WCMS Staged and requires administrator-initiated publication. [Project data manifest](../../data/manifest.json)

## Circa reference selection

The Circa profile selects `reviewedCircaPreparation` and references the application code and artwork already declared under `eWaste.application`. The package supplies the reference application's display and frontend identity. Its project module code comes from nConfig's module context. The profile inherits the eWaste scenario requirement. The Waste group already requires `wasteRecycling` on its operational receiver.

The nPublish descriptor identifies the sealed plan by module context, evidence path and checksum. The independent catalogue and plan are kept in the module's evidence directory. Read the selected envelope’s revision and stage count after verifying the bound checksum. Discovery of the plan provides no approval to install a release or publish on behalf of an Enterprise. [Selection](../../modules/circa.ewaste/config/properties.js) · [Inspect the selected plan](../../modules/circa.ewaste/llm/examples/README.md#sealed-setup-evidence-placement) · [Catalogue](../../modules/circa.ewaste/test/evidence/setup-observation/circa-native-reviewed-catalogue.json)

## Verification

Use the root and module ownership checks for configuration shape and the normal Native loader for effective values, ancestry and receiver placement. Keep receiver admission, explicit denials, signed caller scope and operator qualification at their existing enforcement points. Use the owner adoption and recovery paths for changes to persisted data. A successful configuration projection establishes source composition. Installed approval, current data and live delivery each require their own evidence. [Configuration ownership checks](../../test/moduleConfigurationOwnership.test.js)
