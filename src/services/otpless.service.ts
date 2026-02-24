import {bind, BindingScope, inject, Provider} from '@loopback/core';
import {getService} from '@loopback/service-proxy';
import {OtplessDataSource} from '../datasources/otpless.datasource';



export interface Otpless {
  // this is where you define the Node.js methods that will be
  // mapped to REST/SOAP/gRPC operations as stated in the datasource
  // json file.
  [methodName: string]: (...args: any[]) => Promise<any>;
}

export class OtplessProvider implements Provider<Otpless> {
  constructor(
    // Otpless must match the name property in the datasource json file
    @inject('datasources.otpless')
    protected dataSource: OtplessDataSource = new OtplessDataSource(),
  ) { }

  value(): Promise<Otpless> {
    return getService(this.dataSource);
  }
}
@bind({scope: BindingScope.TRANSIENT})
export class OtplessService {
  constructor(
    /* Add @inject to inject parameters */
    @inject('services.Otpless')
    protected otplessService: Otpless,

  ) { }

  async sendOTP(
    data: any
  ): Promise<any> {
    try {
      let otpData = {
        "phoneNumber": data.phoneNumber,
        "otpLength": 6,
        "channels": [
          "WHATSAPP",

        ],       
         "expiry": 60
      }
      const sendOTP = await this.otplessService.sendOTP(process.env.OTPLESS_CLIENT_ID, process.env.OTPLESS_CLIENT_SECRET, otpData);
      return sendOTP;
    } catch (error) {
      console.log(error)
    }

  }

  async verifyOTP(
    data: any
  ): Promise<any> {
    try {
      let otpData = {
        "otp": data.otp,
        "orderId": data.orderId,
        "phoneNumber": data.phoneNumber
      }
      console.log(otpData);
      const verifyOTP = await this.otplessService.verifyOTP(process.env.OTPLESS_CLIENT_ID, process.env.OTPLESS_CLIENT_SECRET, otpData);
      console.log(verifyOTP);
      return verifyOTP;
    } catch (error) {
      console.log(error)
    }
  }

  async resendOTP(
    data: any
  ): Promise<any> {
    try {
      let otpData = {
        "orderId": data.orderId,
      }
      const resendOTP = await this.otplessService.resendOTP(process.env.OTPLESS_CLIENT_ID, process.env.OTPLESS_CLIENT_SECRET, otpData);
      console.log(resendOTP);
      return resendOTP;
    } catch (error) {
      console.log(error)
    }
  }
}
