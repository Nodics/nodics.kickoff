/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";

/** @module circa.ewaste/data/circaLocationPublicSurfaceHeader @description Updates the existing active tenant map usage through its Location owner. @layer data @owner circa.ewaste
 * @override Select a separately reviewed circa.ewaste release to change the destination or import operation.
 */
module.exports = {
  locationMap: {
    circaLocationPublicSurfaceData: {
      options: {
        enabled: true,
        schemaName: "locationMapUsage",
        operation: "update",
        dataFilePrefix: "circaLocationPublicSurfaceData",
        tenants: ["default"],
      },
      query: {
        code: "$code",
        tenant: "$tenant",
        status: "ACTIVE",
        surfaceCodes: "CIRCA",
        publicApplicationSurfaceCodes: { $exists: false },
      },
    },
  },
};
