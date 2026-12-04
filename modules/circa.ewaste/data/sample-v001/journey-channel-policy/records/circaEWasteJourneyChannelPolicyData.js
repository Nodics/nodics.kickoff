/* Nodics. Copyright (c) 2026. Governed by the root LICENSE. */
"use strict";

/** @module circa.ewaste/data/circaEWasteJourneyChannelPolicyData @description Exact Native Circa channel admission, independent of Profile enrollment. @layer data @owner circa.ewaste */
module.exports = {
  circaJourneyChannelPolicy: {
    code: "CIRCA_EWASTE",
    tenant: "default",
    channelAuthentication: {
      enabled: true,
      channels: { TELEGRAM: { enabled: true, seamlessSignIn: true } },
    },
  },
};
