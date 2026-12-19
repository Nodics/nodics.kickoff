# agora.apparel contracts

The Agora accelerator owns the standard catalogue, channel and web
capabilities. This reference module selects Apparel records through its
[manifest](../../data/manifest.json). Preserve the linked Store, catalogue,
variants, prices, Media and opening stock. Each receiver checks its own
prerequisites and current user authority before writing or publishing.

## Reward checkout fixture

Only the [optional spending check](../examples/README.md#reward-checkout-scope)
uses the customer wallet and spending ceiling. Its inputs belong in the
project test scope. Ordinary startup and Sample import require neither
the acceptance tokens nor a funded shopper. The check can spend rewards
and allocate a coupon. Never use it to establish readiness.
