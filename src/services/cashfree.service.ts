import { bind, BindingScope, inject, Provider } from '@loopback/core';
import { getService } from '@loopback/service-proxy';
import { CashfreeDataSource } from '../datasources/cashfree.datasource';



export interface Cashfree {
  // this is where you define the Node.js methods that will be
  // mapped to REST/SOAP/gRPC operations as stated in the datasource
  // json file.
  [methodName: string]: (...args: any[]) => Promise<any>;
}

export class CashfreeProvider implements Provider<Cashfree> {
  constructor(
    // cashfree must match the name property in the datasource json file
    @inject('datasources.cashfree')
    protected dataSource: CashfreeDataSource = new CashfreeDataSource(),
  ) { }

  value(): Promise<Cashfree> {
    return getService(this.dataSource);
  }
}
@bind({ scope: BindingScope.TRANSIENT })
export class CashfreeService {
  constructor(
    /* Add @inject to inject parameters */
    @inject('services.Cashfree')
    protected cashfreeService: Cashfree,

  ) { }

  async authorize(
  ): Promise<any> {
    try {
      const authorize = await this.cashfreeService.authorize(process.env.CASHFREE_CLIENT_ID, process.env.CASHFREE_CLIENT_SECRET);
      // console.log(authorize)
      if (authorize.status === 'SUCCESS') {
        return authorize.data.token;
      }else{
        return Promise.reject(authorize.message);
      }
    } catch (error) {
      console.log(error)
      return Promise.reject(error);
    }

    

  }

  async ifscVerification(
    ifsc: string
  ): Promise<any> {
    try {
      const authorize = await this.authorize();
      const ifscVerification = await this.cashfreeService.ifscVerification(authorize, ifsc);
      return ifscVerification;
    } catch (error) {
      console.log(error)
      return Promise.reject(error);
    }
  }

  async vehicleRCVerification(
    data: any
  ): Promise<any> {
    try {
      const vehicleRCVerification = await this.cashfreeService.vehicleRCVerification(process.env.CASHFREE_CLIENT_ID, process.env.CASHFREE_CLIENT_SECRET, data);
      return vehicleRCVerification;
    } catch (error) {
      // console.log(error)
      return Promise.reject(error);
    }
  }

  async livelinessVerification(
    data: any
  ): Promise<any> {
    try {
      const livelinessVerification = await this.cashfreeService.livelinessVerification(process.env.CASHFREE_CLIENT_ID, process.env.CASHFREE_CLIENT_SECRET, data);
      console.log("LIVELINESS VERIFICATION RESPONSE")
      console.log(livelinessVerification)
      return livelinessVerification;
    } catch (error) {
      console.log("ERROR ON LIVELINESS VERIFICATION")
      console.log(error)
      return Promise.reject(error);
    }
  }

  async bankAccountVerification(
    data: any
  ): Promise<any> {
    try {
      const bankAccountVerification = await this.cashfreeService.bankAccountVerification(process.env.CASHFREE_CLIENT_ID, process.env.CASHFREE_CLIENT_SECRET, data);
      return bankAccountVerification;
    } catch (error) {
      // console.log(error)
      return Promise.reject(error);
    }
  }

  async gstinVerification(
    data: any
  ): Promise<any> {
    try {
      const gstinVerification = await this.cashfreeService.gstinVerification(process.env.CASHFREE_CLIENT_ID, process.env.CASHFREE_CLIENT_SECRET, data);
      return gstinVerification;
    } catch (error) {
      // console.log(error)
      return Promise.reject(error);
    }
  }
}
