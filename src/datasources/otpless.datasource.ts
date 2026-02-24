import {inject, lifeCycleObserver, LifeCycleObserver} from '@loopback/core';
import {juggler} from '@loopback/repository';
const config = {
  name: 'otpless',
  connector: 'rest',
  baseURL: 'https://auth.otpless.app',
  crud: false,
  operations: [
    {
      template: {
        method: 'POST',
        url: 'https://auth.otpless.app/auth/otp/v1/send',
        headers: {
          'Content-Type': 'application/json',
          "clientId": "{clientId}",
          "clientSecret": "{clientSecret}"
        },
        body: "{otpData}"

      },
      functions: {
        sendOTP: ["clientId", "clientSecret", "otpData"]
      },
    },
    {
      template: {
        method: 'POST',
        url: 'https://auth.otpless.app/auth/otp/v1/resend',
        headers: {
          'Content-Type': 'application/json',
          "clientId": "{clientId}",
          "clientSecret": "{clientSecret}"
        },
        body: "{otpData}"

      },
      functions: {
        resendOTP: ["clientId", "clientSecret", "otpData"]
      },
    },
    {
      template: {
        method: 'POST',
        url: 'https://auth.otpless.app/auth/otp/v1/verify',
        headers: {
          'Content-Type': 'application/json',
          "clientId": "{clientId}",
          "clientSecret": "{clientSecret}"
        },
        body: "{otpData}"

      },
      functions: {
        verifyOTP: ["clientId", "clientSecret", "otpData"]
      },
    }
  ],
};

// Observe application's life cycle to disconnect the datasource when
// application is stopped. This allows the application to be shut down
// gracefully. The `stop()` method is inherited from `juggler.DataSource`.
// Learn more at https://loopback.io/doc/en/lb4/Life-cycle.html
@lifeCycleObserver('datasource')
export class OtplessDataSource extends juggler.DataSource
  implements LifeCycleObserver {
  static dataSourceName = 'otpless';
  static readonly defaultConfig = config;

  constructor(
    @inject('datasources.config.otpless', {optional: true})
    dsConfig: object = config,
  ) {
    super(dsConfig);
  }
}
