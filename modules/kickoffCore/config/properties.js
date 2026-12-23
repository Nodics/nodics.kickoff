/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";

/**
 * @module nodics.kickoff/modules/kickoffCore/config/properties
 * @description Selects the optional Kickoff documentation bundle and CMS baseline.
 * @layer config
 * @owner kickoffCore
 * @override Later customer layers override actual project selections through normal configuration layering.
 * @property {Object} data Points the documentation reader at the project manifest section.
 * @property {Object} backofficeApplicationInitialization Offers project documentation as a guided Axis setup choice.
 * @property {Object} cms Supplies the project documentation publication selection for CMS.
 */
module.exports = {
  data: {
    contentPacks: {
      packs: {
        kickoffDocumentation: {
          source: {
            manifestSection: "documentation",
          },
          presentation: {
            title: "Nodics Kickoff documentation",
          },
        },
      },
    },

  },
  backofficeApplicationInitialization: {
    profiles: {
      kickoffdocs: {
        reader: true,
        type: "DOCUMENTATION_BUNDLE",
        owner: { $config: "context", name: "projectCode" },
        applicationCode: "axis",
        presentation: {
          order: 500,
          summary:
            "Reference-project documentation content pack and Online delivery profile.",
        },
      },
    },
  },
  cms: {
    publication: {
      baselines: {
        kickoffdocs: {
          contentPackCode: "kickoffDocumentation",
        },
      },
    },
  },
};
