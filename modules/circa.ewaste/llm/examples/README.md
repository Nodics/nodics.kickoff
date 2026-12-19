# Circa extension examples

Use this content pack's `config/properties.js` for its application identity,
visual references and reviewed preparation selection. Its data manifest owns the
optional branding, Sample policy records and package recipes. Business owners
validate adopted records at the existing service boundary.

This content pack registers no backend router, services or utility registries.
Extend reusable Waste operations in their existing Framework or accelerator
owners. A reference application can select supported behaviour and supply its
own governed records through the normal manifest.

Reject an extension that grants arrival from a browser claim, changes Profile
identity authority, or bypasses eWaste verification. Test accepted fresh/direct-
distance arrival, stale and invalid coordinates, permission denial and preserved
drafts through the existing journey contracts. From the Kickoff root, run
`node --test modules/circa.ewaste/test/circaJourneyPolicy.test.js` to check
the inherited and adopted arrival policies. Live channel acceptance is a separate gate.

## Sealed setup evidence placement

Read the [application descriptor](../../config/properties.js). For a source
check from the Kickoff root, this example prints the selected revision, number
of stages and verified digest. It reads only the bound file. nPublish remains
responsible for runtime validation, including receiver and actor checks.

```sh
node <<'NODE'
const fs = require('node:fs')
const crypto = require('node:crypto')
const root = './modules/circa.ewaste/'
const plans = require(root + 'config/properties.js').publish.setup.observation.plans
const selection = plans['circa-native-reviewed']
const bytes = fs.readFileSync(root + selection.path)
const digest = crypto.createHash('sha256').update(bytes).digest('hex')
if (digest !== selection.checksum) throw new Error('Observation checksum mismatch')
const { code, revision, stages } = JSON.parse(bytes)
if (code !== 'circa-native-reviewed') throw new Error('Unexpected observation')
console.log({ revision, stages: stages.length, digest })
NODE
```

Keep the independent reviewed catalogue as a test assertion. It cannot select
a plan, authorize a release or certify a live receiver. Keep revision 25 and
all retained envelopes unchanged for replay. A changed selection needs the
existing review process. Never select by filename order or refresh a digest
to make a mismatch pass.

## Optional network employee

Import the persona through Profile. Check approved point scope separately before treating an operator as assigned.

## Historical selections

Check the [owner contract](../contracts/README.md) and [manifest](../../data/manifest.json)
before using any scenario. These references describe the original fixtures,
decisions or commands. They confer no current permission, terms or readiness.

- [Prior setup](demo-dataset-history.md) and [adoption evidence](demo-adoption-history.md)
- [Arrival](arrival-acceptance.md), [release history](demo-release-history.md) and [Commerce sequence](commerce-demo-evidence.md)
- [ITEM fixture](circa-coupon-acceptance-selection.md) and [demo credits](circa-local-demo-credit.md)
- [Promotion setup](circa-promotion-setup.md), [Retail](local-fixed-expiry-operational-selection.md) and [other issuers](remaining-fixed-expiry-operational-selection.md)
- [Agreement selection](local-agreement-boost-selection.md), [proposals](monetary-proposal-history.md) and [outlet commands](monetary-outlet-commands.md)
