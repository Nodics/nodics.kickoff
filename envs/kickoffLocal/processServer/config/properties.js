/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @module kickoffLocal/processServer/config/properties
 * @description Selects the employee-mail composition, Process databases and listener ports. Communication and Nexus reuse the Engagement database.
 * @owner processServer
 * @layer config
 * @override Later deployment layers may extend these receiver choices. Implementing modules supply the defaults and enforce admission.
 * @property {Object} activeModules Selects the employee mail composition for Process.
 * @property {Object} database Selects the local database names for this receiver while inheriting connection defaults.
 * @property {Object} servers Sets this receiver’s HTTP and HTTPS listener ports within the local environment.
 */
module.exports = {
  activeModules: {
    compositions: {
      employeeMail: {
        selection: "employee",
      },
    },
  },
  database: {
    default: {
      mongodb: {
        master: {
          databaseName: "kickoffLocalProcess",
        },
      },
    },
    cronjob: {
      mongodb: {
        master: {
          databaseName: "kickoffLocalCron",
        },
      },
    },
    communication: {
      inheritToMembers: true,
      mongodb: {
        master: {
          databaseName: {
            $config: "ref",
            path: ["database", "engagement", "mongodb", "master", "databaseName"],
          },
        },
      },
    },
    engagement: {
      inheritToMembers: true,
      mongodb: {
        master: {
          databaseName: "kickoffLocalEngagement",
        },
      },
    },
    nexus: {
      inheritToMembers: true,
      mongodb: {
        master: {
          databaseName: {
            $config: "ref",
            path: ["database", "engagement", "mongodb", "master", "databaseName"],
          },
        },
      },
    },
  },
  servers: {
    default: {
      endpoint: {
        httpPort: 4330,
        httpsPort: 4331,
      },
    },
  },
};
