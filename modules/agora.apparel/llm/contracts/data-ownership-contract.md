# Agora Apparel data ownership

## Reference Demo Inventory

The maintainer-approved demo-only boundary supersedes the previous blanket
no-relocation rule for this reference module. It does not restrict real partner
customizations in their own modules. `nodics.referenceDemo: true` is checked by
the existing nTooling design-principle audit and project validation command.

- `src/`: absent. Reusable schemas, validation and projection services already
  belong to `nodics.accelerators/modules/agora/modules/agoraCatalog` and their Commerce owners.
  The group’s `agoraCore` module supplies SalesChannel application metadata.
  Its `agoraWeb` module supplies storefront endpoint and CORS metadata.
  The demo explicitly extends both metadata owners so Store and nRouter can discover
  those declarations across selected receivers.
- `config/properties.js`: selects the exact named BackOffice Sample profile.
  The sealed `data/sample-v001/application-preparation/recipe.json` owns its
  application identity, presentation, baseline and ordered release steps.
  Existing user selection and publication approval govern execution.
- `nodics.js`, `config/prescripts.js`, `config/postscripts.js`: inert hooks only.
- `data/sample-v001`: fictional catalog/content/media records and local record
  assembly helpers. Helpers assemble this pack's records, not runtime services.
  The Sample data releases require EXPLICIT selection. The preparation recipe is a source contribution.
- Access: no permission, role, user-group or runtime-assignment definitions.
  Catalog `accessGroups` and page `accessMode` only reference existing authority.
- No aliases, framework dependence on this pack, live import or receipt rewrite
  is introduced. Source selection changes do not migrate an installed release.

Apparel retains its reward-checkout fixture and opening/publication instructions.
Order owns refund and dispute eligibility. Fulfillment checks the reviewed Order
decision and exact Store authority for physical dispatch. The Apparel selection
contributes reference data and leaves those checks with their owners. Fulfillment owns the inherited
`MANUAL_ATTESTATION` evidence default. Inventory, Promotion, Payment, Order and
BackOffice own execution. Fixture reward precision/provider/program values are
deliberate demo inputs, not generic defaults. Identity, contact and spending inputs
remain external. Every Store keeps its own admission scope.


The explicit `agoraApparelStoreReference` sample installs `agoraApparelStore`,
its `agoraApparelWeb` sales channel and `agoraApparelOnline` point of service on
COMMERCE. The Staged catalogue selects the same store code for publication.
For a fresh selection, the Web channel binds the deployed Apparel profile
`agoraapparel` to `WEB` through the `agoraCore` browser source. The unique Web
channel needs no extra default. This does not authorize client attribution.
Use Store's revision-checked adoption for an existing unbound channel.
Never replay the Store Sample to rewrite a historical association.
The next explicit Sample, `agoraApparelDelivery`, selects the Store, delivery
promise and return codes. Fulfillment resolves the current merchant and Store
currency inside the import partition. An existing record is managed in Axis.
Do not hardcode tenant placement or list unused currencies.
Coupons, coupon batches
and stock balances are not imported to Staged. Stock receiving/opening and coupon
issuance must use their operational Online owners with independent evidence.
Explicit `sample-v001/operations` contributions now carry opening instructions
in the same coordinated application profile, deferred until publication and
executed through the existing nImport custom-owner contract. They are not generic
record imports. Catalog publication alone does not establish sellable stock.
See [operational pack](operational-pack.md) for receipt coverage, ordering,
retry behavior and the deployment prerequisites for encrypted coupon retention. WCMS release and
Media manifests are unchanged. `test:data-ownership` enforces this separation.
Promotion authoring excludes operational analytics and budget spending. Category
and localized category records have explicit import headers. The admission test
checks actual owner policy validation and rejects unclaimed record files before
installation. Future frozen releases remain immutable and retained.

This customer application module owns its application sample data. Commerce and
WCMS schemas and publication operations remain framework-owned.

- Resolve active content and Commerce roots from their named sections in
  `data/manifest.json`; do not assume both use `sample-v001`.
- Include only Apparel merchandising assets and records. Shared renderer,
  type, template and commerce lifecycle contracts are intentional dependencies;
  another application's photos, product-media records and campaign copy are not.
- Keep the physical media files, asset manifest and derived Media records aligned.
  Multiple media identities may intentionally use the same owned file.
- Every media reference and component-media association must resolve an owned
  asset. Its component or product owner must exist in this application data pack.
- Every CMS page target must resolve a source component, including when the runtime
  previously retained a component imported by an older release.
- Hero component-media bindings must select the same images as the CMS slide data.
  Optional avatars must not force an application to import another pack's photos.
- Apply these checks to every retained content root. Preserve immutable old roots
  through the existing manifest's validated `retainedRoots` contract; unclaimed
  version folders can otherwise be discovered as extra imports. Generate forward
  releases through nTooling and keep old payload bytes, hashes and release codes.
- Select the operational Store reference before the Staged catalogue.
- Change content release versions and hashes together through the governed release
  lifecycle. The Native Local preparation recipe pins the selected version from `data/manifest.json`.
- Source removal does not delete previously imported runtime records. Shared media
  identities can still serve another application. Resolve usage and retire records
  through the owning Media/WCMS lifecycle before any live deletion.

Run `npm exec -- nodics test:suite --suite=project:data-ownership` and `npm exec -- nodics test:suite --suite=project:multi-domain` from the Kickoff
root. Application data and profiles remain customer-owned.


Dashboard artwork remains customer-owned in the consumed application profile's
`presentation.visual`. No unused top-level visual property is exported; Media
identity and asset ownership checks read the actual profile contribution.

### Product image intake

Keep the English and Arabic Product images and gallery order aligned with the
authored Product. Each primary and alternate use needs its own inactive Media
reference through the existing shared Media reference header. Reuse an existing
asset identity only as a proposal for that target. A second Product or a coupon
cannot inherit image-use rights from the original Product or CMS component.
Import creates intake records. Media retains review, approval, activation and
publication. No Sample supplies a positive decision or changes reuse rights.

Each CMS component and Media pair in the reference pack also needs its own
inactive intake. A matching file or a reference on a different component
cannot grant use. Verify the actual association, Media identity and physical
file through the existing content manifest and data ownership gate.

## Apparel coupon dates

Keep fixed offer and entitlement dates together. Recompute the three owner policy fingerprints, publication intents and manifest hashes when the Sample terms change. No automatic extension of installed campaigns.

## Product images in the Apparel Sample

Author the primary and secondary selections on the Product once. The gallery
and both translations reuse those choices from the same Commerce release.
Media owns the files and permission to reuse them. An alternate on another
Product still requires the exact permitted use. Keep its placement record.
Changing source does not replay an installed release.
