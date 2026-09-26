import dotenv from 'dotenv';

dotenv.config();

const SPARROW_TOKEN = process.env.SPARROW_SMS_TOKEN || 'demo-token';
const SPARROW_SENDER = process.env.SPARROW_SMS_IDENTITY || 'Demo';

export const sendSMS = async (to: string, message: string) => {
  // In a real production environment, we would make the actual HTTP call to Sparrow SMS API
  console.log(`[SPARROW SMS API MOCK] Sending to ${to}: "${message}"`);
  
  if (process.env.NODE_ENV === 'production') {
    try {
      const response = await fetch('http://api.sparrowsms.com/v2/sms/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: SPARROW_TOKEN,
          from: SPARROW_SENDER,
          to: to,
          text: message
        })
      });
      const data = await response.json();
      console.log('Sparrow API Response:', data);
    } catch (error) {
      console.error('Failed to send real SMS:', error);
    }
  }
};
