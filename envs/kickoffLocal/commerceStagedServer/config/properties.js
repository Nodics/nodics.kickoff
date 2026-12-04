/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @module envs/kickoffLocal/commerceStagedServer/config/properties
 * @description Selects the Commerce Staged database and listener ports.
 * @layer config
 * @owner commerceStagedServer
 * @override Later deployment layers may extend these receiver choices. Implementing modules supply the defaults and enforce admission.
 */
module.exports = {
  database: {
    default: {
      mongodb: {
        master: {
          databaseName: "kickoffLocalCommerceStaged",
        },
      },
    },
  },
  servers: {
    default: {
      endpoint: {
        httpPort: 4352,
        httpsPort: 4353,
      },
    },
  },
};
