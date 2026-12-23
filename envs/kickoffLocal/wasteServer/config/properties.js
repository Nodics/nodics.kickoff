/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @module kickoffLocal/wasteServer/config/properties
 * @description Selects the Waste and Location databases, Waste listener ports and OpenAI adapter for this receiver.
 * @layer config
 * @owner wasteServer
 * @override Later deployment layers may extend these receiver choices. Implementing modules supply the defaults and enforce admission.
 * @property {Object} database Selects the local database names for this receiver while inheriting connection defaults.
 * @property {Object} servers Sets this receiver’s HTTP and HTTPS listener ports within the local environment.
 * @property {Object} copilot Admits the OpenAI adapter for Waste without replacing its model and connection defaults.
 */
module.exports = {
  database: {
    default: {
      mongodb: {
        master: {
          databaseName: "kickoffLocalWaste",
        },
      },
    },
    location: {
      inheritToMembers: true,
      mongodb: {
        master: {
          databaseName: "kickoffLocalLocation",
        },
      },
    },
  },
  servers: {
    default: {
      endpoint: {
        httpPort: 4370,
        httpsPort: 4371,
      },
    },
  },
  copilot: {
    providers: {
      adapters: {
        openai: { enabled: true },
      },
    },
  },
};
