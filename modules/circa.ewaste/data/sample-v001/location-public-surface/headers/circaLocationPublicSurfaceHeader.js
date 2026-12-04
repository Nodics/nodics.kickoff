/* Nodics. Copyright (c) 2026. Governed by the root LICENSE. */
"use strict";

/** @module circa.ewaste/data/circaLocationPublicSurfaceHeader @description Updates the existing active tenant map usage through its Location owner. @layer data-header @owner circa.ewaste */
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
