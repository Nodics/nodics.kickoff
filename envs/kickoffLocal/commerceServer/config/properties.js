/*
    Nodics - Enterprice Micro-Services Management Framework

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.

 */

/**
 * @module kickoffLocal/commerceServer/config/properties
 * @description Selects the Commerce and Loyalty databases, listener ports, first-cart market and card provider.
 * @layer config
 * @owner commerceServer
 * @override Later deployment layers may extend these receiver choices. Implementing modules supply the defaults and enforce admission.
 * @property {Object} database Selects the local database names for this receiver while inheriting connection defaults.
 * @property {Object} servers Sets this receiver’s HTTP and HTTPS listener ports within the local environment.
 * @property {Object} cart Selects the initial jurisdiction and currency for a new customer basket.
 * @property {Object} commerce Selects the provider for card payments on this Commerce receiver.
 */
module.exports = {
  database: {
    default: {
      mongodb: {
        master: {
          databaseName: "kickoffLocalCommerce",
        },
      },
    },
    loyalty: {
      inheritToMembers: true,
      mongodb: {
        master: {
          databaseName: "kickoffLocalLoyalty",
        },
      },
    },
  },
  servers: {
    default: {
      endpoint: {
        httpPort: 4350,
        httpsPort: 4351,
      },
    },
  },
  cart: {
    customerApi: {
      defaultJurisdiction: "AE",
      defaultCurrency: "AED",
    },
  },
  commerce: {
    payment: {
      providerSelection: { CARD: "stripe-sandbox" },
    },
  },
};
