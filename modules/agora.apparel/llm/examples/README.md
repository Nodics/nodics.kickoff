# agora.apparel examples

## Reward checkout scope

This is an optional, effectful acceptance case. Use the project-root
[fixture](../../../../test/fixtures/acceptance.json) under `loyaltyRewardCheckout`.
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


Keep tokens and contact data private. The Sample supplies its own initialization
choices. This fixture cannot import or publish data.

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

## Bind an existing reward-checkout fixture

Run from the Kickoff root with Platform, Commerce and Apparel active. Native
Local serves the Operational Loyalty API on Commerce. The shell variables below
must come from your authorized test setup or secret store; no example invents
customer IDs, contact details or a spending ceiling. Required-value expressions
stop before execution when any prerequisite has not been supplied.

```sh
NODICS_LOYALTY_CHECKOUT_CUSTOMER_CODE="${TEST_CUSTOMER_CODE:?existing Profile customer code required}" \
NODICS_LOYALTY_CHECKOUT_WALLET_CODE="${TEST_WALLET_CODE:?existing funded customer wallet required}" \
NODICS_LOYALTY_CHECKOUT_MAXIMUM_REWARD_AMOUNT="${APPROVED_TEST_REWARD_LIMIT:?explicit positive decimal spending limit required}" \
NODICS_LOYALTY_CHECKOUT_CUSTOMER_EMAIL="${TEST_CUSTOMER_EMAIL:?required}" \
NODICS_LOYALTY_CHECKOUT_CUSTOMER_FIRST_NAME="${TEST_CUSTOMER_FIRST_NAME:?required}" \
NODICS_LOYALTY_CHECKOUT_CUSTOMER_LAST_NAME="${TEST_CUSTOMER_LAST_NAME:?required}" \
NODICS_LOYALTY_CHECKOUT_ADDRESS_LINE1="${TEST_ADDRESS_LINE1:?required}" \
NODICS_LOYALTY_CHECKOUT_ADDRESS_CITY="${TEST_ADDRESS_CITY:?required}" \
NODICS_LOYALTY_CHECKOUT_ADDRESS_REGION="${TEST_ADDRESS_REGION:?required}" \
NODICS_LOYALTY_CHECKOUT_ADDRESS_POSTAL_CODE="${TEST_ADDRESS_POSTAL_CODE:?required}" \
NODICS_LOYALTY_CHECKOUT_ADDRESS_COUNTRY="${TEST_ADDRESS_COUNTRY:?required}" \
NODICS_LOYALTY_CHECKOUT_CUSTOMER_TOKEN="${TEST_CUSTOMER_TOKEN:?authorized customer token required}" \
NODICS_LOYALTY_ACCEPTANCE_SERVICE_TOKEN="${TEST_LOYALTY_READ_TOKEN:?authorized Loyalty wallet and Commerce payment evidence token required}" \
AXIS_AUTH_TOKEN="${TEST_EMPLOYEE_TOKEN:?authorized employee token required}" \
npm exec -- nodics project:run acceptance:loyalty-reward-checkout --execute
```

The limit remains an exact decimal string; do not use shell arithmetic or infer it
from the product name. Customer login/password inputs are an alternative to an
already-issued customer token, as documented by the framework suite. nTooling
resolves the selected environment and semantic runtime roles normally; this
example introduces no endpoint catalogue or credentials into project properties.

Use `npm exec -- nodics project:run acceptance:loyalty-reward-checkout --help` for inert help.
A complete, correlated owner API result exits 0. A missing prerequisite,
denial or evidence mismatch exits 1. Inspect the retained cart and order
before retrying a failed checkout. Separate Loyalty persistence checks cover
raw stored fields.

## Apparel coupon dates

The three Release 0 coupons run for 60 days from the first Sample import. A retry keeps that original date. Publish the captured Staged versions before planning budgets and issuance. Use the active Promotion setup and opening receipts for Sample quantities. Promotion creates the coupon units and Inventory records physical stock.
