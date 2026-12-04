/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";

/**
 * @module agora.apparel/config/properties
 * @description Selects the owner-backed Sample profile for agora.apparel.
 * @layer config
 * @owner agora.apparel
 * @override Project, environment, server, node, tenant, or customer layers may override these defaults through Nodics configuration layering.
 */
module.exports = {
  backofficeApplicationInitialization: {
    profiles: { agoraapparel: {} },
  },
};
