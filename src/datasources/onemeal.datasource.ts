import { inject, lifeCycleObserver, LifeCycleObserver } from '@loopback/core';
import { juggler } from '@loopback/repository';

const config = {
  name: 'onemeal',
  connector: 'mongodb',
  url: 'mongodb://onemeal:onemeal-2024@143.244.137.236:27017/onemeal?authMechanism=DEFAULT&authSource=onemeal',
  host: '127.0.0.1',
  port: 27107,
  user: 'onemeal',
  password: 'onemeal-2024',
  database: 'onemeal',
  authSource: 'onemeal',
  useNewUrlParser: true
};


// const config = {
//   name: 'onemeal',
//   connector: 'mongodb',
//   url: 'mongodb://localhost:27017/onemeal',
//   host: '',
//   port: 27107,
//   user: '',
//   password: '',
//   database: 'onemeal',
//   authSource: '',
//   useNewUrlParser: true
// };


// Observe application's life cycle to disconnect the datasource when
// application is stopped. This allows the application to be shut down
// gracefully. The `stop()` method is inherited from `juggler.DataSource`.
// Learn more at https://loopback.io/doc/en/lb4/Life-cycle.html
@lifeCycleObserver('datasource')
export class OnemealDataSource extends juggler.DataSource
  implements LifeCycleObserver {
  static dataSourceName = 'onemeal';
  static readonly defaultConfig = config;

  constructor(
    @inject('datasources.config.onemeal', { optional: true })
    dsConfig: object = config,
  ) {
    super(dsConfig);
  }
}
