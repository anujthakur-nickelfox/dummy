import { injectable, BindingScope } from '@loopback/core';
import { repository } from '@loopback/repository';
import axios from 'axios';
import { EmployeeRepository, UserRepository } from '../repositories';
@injectable({ scope: BindingScope.SINGLETON })
export class NotificationService {
  private appId = process.env.ONESIGNAL_APP_ID!;
  private apiKey = process.env.ONESIGNAL_REST_API_KEY!;
  private apiUrl = 'https://api.onesignal.com/notifications';

  constructor(
    @repository(EmployeeRepository)
    private employeeRepository: EmployeeRepository,
    @repository(UserRepository)
    private userRepository: UserRepository
  ) { }

  async sendToExternalId(
    userId: string,
    title: string,
    message: string,
    data?: any
  ) {
    let user: any = await this.employeeRepository.findOne({
      where: {
        id: userId
      }
    })
    if (!user) {
      user = await this.userRepository.findOne({
        where: {
          id: userId
        }
      });
    }
    const body = {
      app_id: this.appId,
      include_player_ids: [user?.deviceId],
      headings: { en: title },
      contents: { en: message },
      data: data || {},
    };

    return this.execute(body);
  }

  async sendToMany(
    externalIds: string[],
    title: string,
    message: string,
    data?: any
  ) {
    const body = {
      app_id: this.appId,
      include_external_user_ids: externalIds,
      headings: { en: title },
      contents: { en: message },
      data: data || {},
    };

    return this.execute(body);
  }

  async sendBroadcast(title: string, message: string, data?: any) {
    const body = {
      app_id: this.appId,
      included_segments: ['All'],
      headings: { en: title },
      contents: { en: message },
      data: data || {},
    };

    return this.execute(body);
  }

  // Reusable request executor
  private async execute(body: any) {
    try {
      const response = await axios.post(
        this.apiUrl,
        body,
        {
          headers: {
            Authorization: `Basic ${this.apiKey}`,
            'Content-Type': 'application/json',
          },
        }
      );

      return response.data;

    } catch (err: any) {
      // Axios gives detailed error info — handle both cases
      const errorData = err.response?.data || err.message;
      console.error('OneSignal Error:', errorData);
      throw new Error(
        errorData?.errors?.[0] ||
        errorData?.errors ||
        'OneSignal send failed'
      );
    }
  }
}
