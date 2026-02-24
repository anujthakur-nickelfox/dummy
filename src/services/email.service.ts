import { injectable, BindingScope } from '@loopback/core';
import axios from 'axios';
import { HttpErrors } from '@loopback/rest';

@injectable({ scope: BindingScope.TRANSIENT })
export class SenderEmailService {
  private readonly API_BASE = 'https://api.sender.net/v2';
  private readonly TOKEN = process.env.SENDER_API_KEY;

  private headers = {
    'Authorization': `Bearer ${this.TOKEN}`,
    'Content-Type': 'application/json',
  };

  async sendPasswordEmail(email: string, name: string, password: string) {
    try {
      // 1️⃣ Create subscriber
      const sub = await axios.post(`${this.API_BASE}/subscribers`, {
        email,
        name,
        status: 'active',
      }, { headers: this.headers });

      const subscriberId = sub.data.data?.id;

      // 2️⃣ Create temporary group
      const groupRes = await axios.post(`${this.API_BASE}/groups`, {
        title: `Employee_Password_${Date.now()}`,
      }, { headers: this.headers });

      const groupId = groupRes.data.data.id;

      // 3️⃣ Add subscriber to group
      await axios.post(`${this.API_BASE}/subscribers/groups/${groupId}`, {
        subscribers: [email],
      }, { headers: this.headers });

      // 4️⃣ Create email campaign
      const campaignRes = await axios.post(`${this.API_BASE}/campaigns`, {
        name: `Employee Password - ${name}`,
        subject: 'Your Onemeal Account Credentials',
        content: `
    <div style="font-family: Arial, sans-serif; background-color: #f8f8f8; padding: 30px;">
      <div style="max-width: 600px; margin: auto; background: #ffffff; border-radius: 8px; overflow: hidden;">
        
        <!-- Header -->
        <div style="background-color: #FFE59F; padding: 20px; text-align: center;">
          <a href="https://onemeal.co.in" target="_blank">
            <img src="https://onemeal.co.in/public/group-187@2x.png" alt="Onemeal Logo" 
                 style="max-width: 150px; height: auto;">
          </a>
        </div>

        <!-- Body -->
        <div style="padding: 30px; color: #333;">
          <p style="font-size: 16px;">Hi <strong>${name}</strong>,</p>
          <p>Your Onemeal employee account has been successfully created.</p>

          <div style="background-color: #f4f4f4; border-left: 4px solid #ff6b00; padding: 10px 15px; margin: 20px 0;">
            <p style="margin: 0;"><strong>Email:</strong> ${email}</p>
            <p style="margin: 0;"><strong>Password:</strong> ${password}</p>
          </div>

         

          <p style="margin-top: 25px;">Best regards,<br>
          <strong>Onemeal Support Team</strong></p>
        </div>

        <!-- Footer -->
        <div style="background-color: #f4f4f4; padding: 15px; text-align: center; font-size: 13px; color: #777;">
          <p>© ${new Date().getFullYear()} Onemeal. All rights reserved.</p>
          <a href="{{unsubscribe_link}}" style="color: #999;">{{unsubscribe_text}}</a>
        </div>

      </div>
    </div>
  `,
        content_type: 'html',
        from: 'Onemeal Support',
        reply_to: 'support@onemeal.co.in',
        groups: [groupId],
      }, { headers: this.headers });


      const campaignId = campaignRes.data.data.id;

      // 5️⃣ Send campaign
      await axios.post(`${this.API_BASE}/campaigns/${campaignId}/send`, {}, { headers: this.headers });

      console.log(`Password email sent to ${email}`);
    } catch (err: any) {
      console.error('Sender.net email send failed:', err.response?.data || err.message);
      throw new HttpErrors.InternalServerError('Failed to send employee password email');
    }
  }
}
