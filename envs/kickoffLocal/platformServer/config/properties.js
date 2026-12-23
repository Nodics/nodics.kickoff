/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @module kickoffLocal/platformServer/config/properties
 * @description Selects the Platform database, listener ports and Copilot API exposure for Native Local.
 * @layer config
 * @owner platformServer
 * @override Later deployment layers may extend these receiver choices. Implementing modules supply the defaults and enforce admission.
 * @property {Object} database Selects the local database names for this receiver while inheriting connection defaults.
 * @property {Object} servers Sets this receiver’s HTTP and HTTPS listener ports within the local environment.
 * @property {Object} copilot Enables the assistant API on Platform. Provider settings remain with the provider modules.
 */

module.exports = {
  database: {
    default: {
      mongodb: {
        master: {
          databaseName: "kickoffLocalPlatform",
        },
      },
    },
  },
  servers: {
    default: {
      endpoint: {
        httpPort: 4300,
        httpsPort: 4301,
      },
    },
  },
  copilot: {
    api: {
      enabled: true,
    },
  },
};
