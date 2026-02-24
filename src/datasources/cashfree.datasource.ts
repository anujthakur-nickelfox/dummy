import { inject, lifeCycleObserver, LifeCycleObserver } from '@loopback/core';
import { juggler } from '@loopback/repository';
const config = {
  name: 'cashfree',
  connector: 'rest',
  baseURL: 'https://api.cashfree.com',
  crud: false,
  operations: [
    {
      template: {
        method: 'POST',
        url: 'https://api.cashfree.com/payout/v1/authorize',
        headers: {
          "x-client-id": "{clientId}",
          "x-client-secret": "{clientSecret}"
        },
      },
      functions: {
        authorize: ["clientId", "clientSecret"]
      },
    },
    {
      template: {
        method: 'POST',
        url: 'https://api.cashfree.com/verification/liveliness',
        headers: {
          'accept': 'application/json',
          'Content-Type': 'multipart/form-data',
          "x-client-id": "{clientId}",
          "x-client-secret": "{clientSecret}"
        },
        "form": "{data}"

      },
      functions: {
        livelinessVerification: ["clientId", "clientSecret", "data"]
      },
    },
    {
      template: {
        method: 'GET',
        url: 'https://api.cashfree.com/payout/v1/ifsc/{ifsc}',
        headers: {
          'Content-Type': 'application/json',
          "Authorization": "Bearer {token}",
        },
      },
      functions: {
        ifscVerification: ["token", "ifsc"]
      },
    },
    {
      template: {
        method: 'POST',
        url: 'https://api.cashfree.com/verification/vehicle-rc',
        headers: {
          'Content-Type': 'application/json',
          "x-client-id": "{clientId}",
          "x-client-secret": "{clientSecret}"
        },
        body: "{data}"

      },
      functions: {
        vehicleRCVerification: ["clientId", "clientSecret", "data"]
      },
    },
    {
      template: {
        method: 'GET',
        url: 'https://api.cashfree.com/verification/bank-account/sync',
        headers: {
          'Content-Type': 'application/json',
          "x-client-id": "{clientId}",
          "x-client-secret": "{clientSecret}"
        },
        body: "{data}"
      },
      functions: {
        bankAccountVerification: ["clientId", "clientSecret", "data"]
      },
    },
    {
      template: {
        method: 'GET',
        url: 'https://api.cashfree.com/verification/gstin',
        headers: {
          'Content-Type': 'application/json',
          "x-client-id": "{clientId}",
          "x-client-secret": "{clientSecret}"
        },
        body: "{data}"
      },
      functions: {
        gstinVerification: ["clientId", "clientSecret", "data"]
      },
    },
  ],
};

// Observe application's life cycle to disconnect the datasource when
// application is stopped. This allows the application to be shut down
// gracefully. The `stop()` method is inherited from `juggler.DataSource`.
// Learn more at https://loopback.io/doc/en/lb4/Life-cycle.html
@lifeCycleObserver('datasource')
export class CashfreeDataSource extends juggler.DataSource
  implements LifeCycleObserver {
  static dataSourceName = 'cashfree';
  static readonly defaultConfig = config;

  constructor(
    @inject('datasources.config.cashfree', { optional: true })
    dsConfig: object = config,
  ) {
    super(dsConfig);
  }
}
