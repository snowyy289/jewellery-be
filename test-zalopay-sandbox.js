require('dotenv').config();
const crypto = require('crypto');
const moment = require('moment');

const zalopayConfig = {
  appId: process.env.ZALOPAY_APP_ID || '2554',
  key1: process.env.ZALOPAY_KEY1 || 'sdngKKJmqEMzvh5QQcdD2A9XBSKUNaYn',
  key2: process.env.ZALOPAY_KEY2 || 'trMrHtvjo6myautxDUiAcYsVtaeQ8nhf',
  endpoint: process.env.ZALOPAY_ENDPOINT 
    ? (process.env.ZALOPAY_ENDPOINT.endsWith('/v2/create') ? process.env.ZALOPAY_ENDPOINT : `${process.env.ZALOPAY_ENDPOINT}/v2/create`)
    : 'https://sb-openapi.zalopay.vn/v2/create',
};

async function testZaloPay() {
  const transId = `${moment().format('YYMMDD')}_${Date.now()}`;
  const amount = 50000;
  const embedData = { redirecturl: 'http://localhost:3000' };
  const items = [{}];
  const appTime = Date.now();

  const data = `${zalopayConfig.appId}|${transId}|user123|${amount}|${appTime}|${JSON.stringify(embedData)}|${JSON.stringify(items)}`;
  const mac = crypto.createHmac('sha256', zalopayConfig.key1).update(data).digest('hex');

  const orderData = {
    app_id: zalopayConfig.appId,
    app_trans_id: transId,
    app_user: 'user123',
    app_time: appTime,
    item: JSON.stringify(items),
    embed_data: JSON.stringify(embedData),
    amount: amount,
    description: 'Test payment',
    bank_code: '',
    mac: mac,
    callback_url: 'http://localhost:4001/api/client/payment/zalopay/callback'
  };

  console.log("Endpoint:", zalopayConfig.endpoint);
  try {
    const response = await fetch(zalopayConfig.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(orderData).toString()
    });

    const data = await response.json();
    console.log("Response:", data);
  } catch (error) {
    console.error("Error:", error);
  }
}

testZaloPay();
