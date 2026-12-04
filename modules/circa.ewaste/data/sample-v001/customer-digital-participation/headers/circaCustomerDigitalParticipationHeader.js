/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";
/**
 * @module circa.ewaste/data/sample-v001/customer-digital-participation/headers/circaCustomerDigitalParticipationHeader
 * @description Selects Profile-owned credential-free adoption of the Digital participant group for Circa sample customers.
 * @owner circa.ewaste
 * @layer data
 * @override A separately reviewed import header may vary these bindings under the owning release and its original destination.
 */
module.exports = {
  profile: {
    circaCustomerDigitalParticipationData: {
      options: {
        enabled: true,
        schemaName: "customer",
        operation: "addReferenceGroupsAll",
        dataFilePrefix: "circaCustomerDigitalParticipationData",
        userGroups: ["adminGroup"],
      },
      query: { code: "$code", loginId: "$loginId" },
    },
  },
};
