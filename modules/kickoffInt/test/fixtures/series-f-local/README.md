# Series F Local acceptance fixture

These are the original test-only CMS, Media, and Experience Studio import sources. Keep their historical versions and checksums with the fixture. They belong outside the shipping data baseline. Existing runtime receipts retain the releases originally imported through the owner APIs.

The archived manifest selects the numbered content datasets from `sample-v002` for the `AXIS_SERIES_F_ACCEPTANCE` tenant on WCMS Staged. In `sample-v001`, the `seriesFcmsTypeCode` header prefix also matches the renderer dataset. The JS importer merges both files by exported record key. This explains why replaying the older header can add renderer fields to a CMS type record even though the two versions contain identical individual content datasets. Use the pinned release and file checksums when comparing historical results. [Archived release manifest](data/manifest.json)

Call `require("./materialize.cjs")()` to reconstruct both original source trees in a new temporary directory. Pass that directory to the owning import reader for historical verification and remove it afterward. The checked-in JavaScript includes inline documentation. The reconstructed files match the archived checksums.
