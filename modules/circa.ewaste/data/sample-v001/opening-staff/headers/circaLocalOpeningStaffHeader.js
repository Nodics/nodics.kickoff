/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";
/**
 * @module circa.ewaste/data/sample-v001/opening-staff/headers/circaLocalOpeningStaffHeader
 * @description Selects only Profile's additive existing-employee owner action for the three approved issuer humans.
 * @owner circa.ewaste
 * @layer data
 * @override A separately reviewed import header may vary these bindings under the owning release and its original destination.
 */
module.exports = {
  profile: {
    circaLocalOpeningStaffData: {
      options: { enabled: true, schemaName: "employee", operation: "addReferenceGroupsAll",
        dataFilePrefix: "circaLocalOpeningStaffData", tenants: ["default"] },
      query: { code: "$code", loginId: "$loginId" },
    },
  },
};
