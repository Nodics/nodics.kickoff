# agora.apparel contracts

## Reward checkout fixture

Kickoff holds the reviewed declarative fixture at
`test/fixtures/acceptance.json` under `loyaltyRewardCheckout`.
Commerce's `loyaltyRewardProvider` owns the protected acceptance suite and rules.
nTooling resolves that fixture in the selected Platform context. API operations
use Platform, Commerce and the active Operational receiver that owns `loyaltyApi`.
Native Local serves that API on Commerce.
Known selections are the Style Pass 5 coupon/digital variant, Agora store, default
points program and the deployed Loyalty reward provider. Product price is not
authorization to spend; the maximum spend has no authored default.

Customer/wallet identity, checkout contact, shipping address and maximum reward
amount use existing nConfig `$config: env` bindings with no fallback. Missing or
empty bindings resolve as absent and the framework fixture validation rejects
before API activity. Provide a real, isolated, funded test wallet whose owner
matches the existing Profile customer and Commerce principal. Never invent IDs,
grant permissions, or seed wallet/ledger rows to make acceptance pass.

See the [invocation example](../examples/README.md) for every binding. Credentials
are separate external inputs; never commit real identifiers, contact data or
tokens. This application's sealed Sample recipe supplies the CMS and
initialization choices. Acceptance evidence may select different fixture data.

Execution requires `--execute` and spends rewards/allocates a coupon. It does not
start servers, register a customer, fund a wallet, or issue privileged credentials.
The service token must already have both `loyalty.wallet.read` and `commerce.payment.read`;
Commerce must already have its normal reserve/capture grants. Denial is an error,
not a request to mutate permissions. Review correlated cart/order evidence after
failure before retrying, since the checkout might have completed.

The command checks the exact wallet balance deltas and ledger entries against
the retained reservation and redemption. It also reads the Checkout checkpoint,
Order, Payment authorization and capture, and Digital delivery for the owned
entitlement. Agreement across those owner APIs returns `PASSED` with
`fullAcceptance: true` and exit 0. A prerequisite, denial or evidence mismatch
exits 1. Loyalty’s native persistence checks separately cover which fields may
be retained in storage. Supplying the fixture alone performs no live operation.
