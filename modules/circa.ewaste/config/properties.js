/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";

/** @module circa.ewaste/config/properties @description Selects Circa demo identity, visual references, the reviewed preparation and its sealed observation plan. @layer config @owner circa.ewaste @override Customer projects replace sample data selections and branding.
 * @property {Object} backofficeApplicationInitialization Selects the reviewed preparation. The owner resolves the selected application and its visual.
 * @property {Object} eWaste Identifies the Circa application and inherits its required scenario modules.
 * @property {Object} publish Pins the reviewed setup observation plan by source path and checksum.
 */
module.exports = {
  backofficeApplicationInitialization: {
    profiles: {
      circa: {
        preparationSelection: "reviewedCircaPreparation",
      },
    },
  },
  eWaste: {
    application: {
      code: "CIRCA_EWASTE",
      displayName: "Nodics Circa eWaste",
      projectModuleName: { $config: "context", name: "moduleCode" },
      visual: {
        mediaCode: "circa-hero-circular-value",
        alt: "Circa circular value",
      },
    },
  },
  publish: {
    setup: {
      observation: {
        plans: {
          "circa-native-reviewed": {
            "moduleName": { $config: "context", name: "moduleCode" },
            "path": "test/evidence/setup-observation/circa-native-reviewed-revision-39.json",
            "checksum": "a181a6f86f12f08f6d2c1e50f03b1afb6dbcdccc8482d2c07371dd6b13b26b6a",
          }
        },
      },
    },
  },
};
