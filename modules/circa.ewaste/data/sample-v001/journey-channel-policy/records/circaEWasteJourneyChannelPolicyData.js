/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";

/** @module circa.ewaste/data/circaEWasteJourneyChannelPolicyData @description Exact Native Circa channel admission, independent of Profile enrollment. @layer data @owner circa.ewaste
 * @override Select a separately reviewed circa.ewaste release to change the authored values while preserving previous installation receipts.
 */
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
