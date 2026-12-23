/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @module envs/kickoffLocal/wcmsOnlineServer/config/properties
 * @description Selects the Online database and listener ports while reusing the Staged MongoDB connection.
 * @layer config
 * @owner wcmsOnlineServer
 * @override Later deployment layers may extend these receiver choices. Implementing modules supply the defaults and enforce admission.
 * @property {Object} database Selects the local database names for this receiver while inheriting connection defaults.
 * @property {Object} servers Sets this receiver’s HTTP and HTTPS listener ports within the local environment.
 */
module.exports = {
  database: {
    default: {
      mongodb: {
        master: {
          URI: {
            "$config": "runtime",
            "name": "cmsStaged",
            "path": "database.default.mongodb.master.URI"
          },
          databaseName: "kickoffLocalWcmsOnline",
        },
      },
    },
  },
  servers: {
    default: {
      endpoint: {
        httpPort: 4314,
        httpsPort: 4315,
      },
    },
  },
};
