/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";

/** @module circa.ewaste/config/properties @description Selects Circa demo identity, visual references, the reviewed preparation and its sealed observation plan. @layer config @owner circa.ewaste @override Customer projects replace sample data selections and branding. */
module.exports = {
  backofficeApplicationInitialization: {
    profiles: {
      circa: {
        applicationCode: { $config: "ref", path: "eWaste.application.code" },
        preparationSelection: "reviewedCircaPreparation",
        presentation: {
          visual: {
            mediaCode: { $config: "ref", path: "eWaste.application.visual.mediaCode" },
            alt: { $config: "ref", path: "eWaste.application.visual.alt" },
          },
        },
      },
    },
  },
  eWaste: {
    application: {
      code: "CIRCA_EWASTE",
      displayName: "Nodics Circa eWaste",
      frontendModuleName: "nodics.circa.eWaste",
      projectModuleName: { $config: "context", name: "moduleCode" },
      visual: {
        mediaCode: "circa-hero-circular-value",
        alt: "Circa circular value",
      },
      requiredScenarioModules: [
        {
          $config: "ref",
          module: "eWaste",
          path: "eWaste.application.requiredScenarioModules",
          spread: true,
        },
        "wasteRecycling",
      ],
    },
  },
  publish: {
    setup: {
      observation: {
        plans: {
          "circa-native-reviewed": {
            "moduleName": { $config: "context", name: "moduleCode" },
            "path": "test/evidence/setup-observation/circa-native-reviewed-revision-30.json",
            "checksum": "5b7b5f94e697f1124e22a9b96371ae834f07dad24d215ba8572c9d6764b4e029",
          }
        },
      },
    },
  },
};
