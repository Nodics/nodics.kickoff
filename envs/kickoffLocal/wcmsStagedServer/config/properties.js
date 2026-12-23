/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @module envs/kickoffLocal/wcmsStagedServer/config/properties
 * @description Selects the Staged WCMS database connection and listener ports, and denies the Nexus browser origin.
 * @layer config
 * @owner wcmsStagedServer
 * @override Later deployment layers may extend these receiver choices. Implementing modules supply the defaults and enforce admission.
 * @property {Object} database Selects the local database names for this receiver while inheriting connection defaults.
 * @property {Object} servers Sets this receiver’s HTTP and HTTPS listener ports within the local environment.
 * @property {Object} httpHardening Denies the public Nexus origin on the Staged authoring receiver.
 */
module.exports = {
  database: {
    default: {
      mongodb: {
        master: {
          URI: "mongodb://127.0.0.1:27017/?replicaSet=nodicsLocal",
          databaseName: "kickoffLocalWcmsStaged",
        },
      },
    },
  },
  servers: {
    default: {
      endpoint: {
        httpPort: 4312,
        httpsPort: 4313,
      },
    },
  },
  httpHardening: {
    cors: {
      originEndpointOverrides: { nexus: false },
    },
  },
};
