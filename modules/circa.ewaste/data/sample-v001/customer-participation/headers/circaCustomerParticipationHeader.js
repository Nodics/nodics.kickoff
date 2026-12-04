/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

"use strict";
/**
 * @module circa.ewaste/data/sample-v001/customer-participation/headers/circaCustomerParticipationHeader
 * @description Selects Profile-owned credential-free customer group adoption for the Circa sample.
 * @owner circa.ewaste
 * @layer data
 * @override A separately reviewed import header may vary these bindings under the owning release and its original destination.
 */
module.exports = {
  profile: {
    circaCustomerParticipationData: {
      options: {
        enabled: true,
        schemaName: "customer",
        operation: "addReferenceGroupsAll",
        dataFilePrefix: "circaCustomerParticipationData",
        userGroups: ["adminGroup"],
      },
      query: { code: "$code", loginId: "$loginId" },
    },
  },
};
