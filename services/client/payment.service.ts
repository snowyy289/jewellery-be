import crypto from 'crypto';
import querystring from 'querystring';
import moment from 'moment';
import Payment from "../../models/payment.model";
import Order from "../../models/order.model";

// ==================== VNPay Methods ====================
const getVNPayConfig = () => ({
  tmnCode: process.env.VNPAY_TMN_CODE || '',
  hashSecret: process.env.VNPAY_HASH_SECRET || '',
  url: process.env.VNPAY_URL || 'https://sandbox.vnpayment.vn/paymentv2/vpcpay.html',
  returnUrl: process.env.VNPAY_RETURN_URL || 'http://localhost:4001/api/client/payment/vnpay/return'
});

const createVNPayUrl = (orderId: string, amount: number, orderInfo: string, ipAddr: string): string => {
  const date = new Date();
  const createDate = moment(date).format('YYYYMMDDHHmmss');
  const expireDate = moment(date).add(15, 'minutes').format('YYYYMMDDHHmmss');

  const vnpayConfig = getVNPayConfig();
  let vnp_Params: any = {
    vnp_Version: '2.1.0',
    vnp_Command: 'pay',
    vnp_TmnCode: vnpayConfig.tmnCode,
    vnp_Locale: 'vn',
    vnp_CurrCode: 'VND',
    vnp_TxnRef: orderId,
    vnp_OrderInfo: orderInfo,
    vnp_OrderType: 'other',
    vnp_Amount: amount * 100,
    vnp_ReturnUrl: vnpayConfig.returnUrl,
    vnp_IpAddr: ipAddr,
    vnp_CreateDate: createDate,
    vnp_ExpireDate: expireDate
  };

  // Sort parameters
  vnp_Params = sortObject(vnp_Params);

  // Create signature
  const signData = new URLSearchParams(vnp_Params).toString();
  const hmac = crypto.createHmac('sha512', vnpayConfig.hashSecret);
  const signed = hmac.update(Buffer.from(signData, 'utf-8')).digest('hex');
  vnp_Params['vnp_SecureHash'] = signed;

  return vnpayConfig.url + '?' + new URLSearchParams(vnp_Params).toString();
};

const verifyVNPaySignature = (vnpParams: any): boolean => {
  const vnpayConfig = getVNPayConfig();
  if (vnpayConfig.tmnCode === 'YOUR_TMN_CODE' || !vnpayConfig.tmnCode) return true; // Mock mode

  const secureHash = vnpParams['vnp_SecureHash'];
  delete vnpParams['vnp_SecureHash'];
  delete vnpParams['vnp_SecureHashType'];

  const sortedParams = sortObject(vnpParams);
  const signData = new URLSearchParams(sortedParams).toString();
  const hmac = crypto.createHmac('sha512', vnpayConfig.hashSecret);
  const signed = hmac.update(Buffer.from(signData, 'utf-8')).digest('hex');

  return secureHash === signed;
};

// ==================== MoMo Methods ====================
const getMoMoConfig = () => ({
  partnerCode: process.env.MOMO_PARTNER_CODE || '',
  accessKey: process.env.MOMO_ACCESS_KEY || '',
  secretKey: process.env.MOMO_SECRET_KEY || '',
  endpoint: process.env.MOMO_ENDPOINT || 'https://test-payment.momo.vn/v2/gateway/api/create',
  returnUrl: process.env.MOMO_RETURN_URL || 'http://localhost:4001/api/client/payment/momo/return',
  notifyUrl: process.env.MOMO_NOTIFY_URL || 'http://localhost:4001/api/client/payment/momo/notify'
});

const createMoMoPayment = async (orderId: string, amount: number, orderInfo: string, requestId: string): Promise<any> => {
  const momoConfig = getMoMoConfig();
  const rawSignature = `accessKey=${momoConfig.accessKey}&amount=${amount}&extraData=&ipnUrl=${momoConfig.notifyUrl}&orderId=${orderId}&orderInfo=${orderInfo}&partnerCode=${momoConfig.partnerCode}&redirectUrl=${momoConfig.returnUrl}&requestId=${requestId}&requestType=captureWallet`;

  const signature = crypto.createHmac('sha256', momoConfig.secretKey).update(rawSignature).digest('hex');

  const requestBody = {
    partnerCode: momoConfig.partnerCode,
    accessKey: momoConfig.accessKey,
    requestId: requestId,
    amount: amount,
    orderId: orderId,
    orderInfo: orderInfo,
    redirectUrl: momoConfig.returnUrl,
    ipnUrl: momoConfig.notifyUrl,
    extraData: '',
    requestType: 'captureWallet',
    signature: signature,
    lang: 'vi'
  };

  const response = await fetch(momoConfig.endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(requestBody)
  });

  return await response.json();
};

const verifyMoMoSignature = (params: any): boolean => {
  const momoConfig = getMoMoConfig();
  if (momoConfig.partnerCode === 'YOUR_PARTNER_CODE' || !momoConfig.partnerCode) return true; // Mock mode

  const { partnerCode, orderId, requestId, amount, orderInfo, orderType, transId, resultCode, message, payType, responseTime, extraData, signature } = params;

  const rawSignature = `accessKey=${momoConfig.accessKey}&amount=${amount}&extraData=${extraData}&message=${message}&orderId=${orderId}&orderInfo=${orderInfo}&orderType=${orderType}&partnerCode=${partnerCode}&payType=${payType}&requestId=${requestId}&responseTime=${responseTime}&resultCode=${resultCode}&transId=${transId}`;

  const generatedSignature = crypto.createHmac('sha256', momoConfig.secretKey).update(rawSignature).digest('hex');

  return signature === generatedSignature;
};

// ==================== ZaloPay Methods ====================
const getZaloPayConfig = () => ({
  appId: process.env.ZALOPAY_APP_ID || '',
  key1: process.env.ZALOPAY_KEY1 || '',
  key2: process.env.ZALOPAY_KEY2 || '',
  endpoint: process.env.ZALOPAY_ENDPOINT
    ? (process.env.ZALOPAY_ENDPOINT.endsWith('/v2/create') ? process.env.ZALOPAY_ENDPOINT : `${process.env.ZALOPAY_ENDPOINT}/v2/create`)
    : 'https://sb-openapi.zalopay.vn/v2/create',
  callbackUrl: process.env.ZALOPAY_CALLBACK_URL || 'http://localhost:4001/api/client/payment/zalopay/callback'
});

const createZaloPayOrder = async (orderId: string, amount: number, description: string): Promise<any> => {
  const zalopayConfig = getZaloPayConfig();
  const transId = `${moment().format('YYMMDD')}_${orderId}`;
  const appTransId = transId;

  // Use localtunnel for callback if available
  const callbackUrl = process.env.LOCALTUNNEL_URL ? `${process.env.LOCALTUNNEL_URL}/api/client/payment/zalopay/callback` : zalopayConfig.callbackUrl;

  // Create return URL that goes to backend first (browser redirect)
  const returnUrl = `http://localhost:4000/api/client/payment/zalopay/return`;

  const embedData = { redirecturl: returnUrl };
  const items = [{}];
  const appTime = Date.now();

  const data = `${zalopayConfig.appId}|${appTransId}|user123|${amount}|${appTime}|${JSON.stringify(embedData)}|${JSON.stringify(items)}`;
  const mac = crypto.createHmac('sha256', zalopayConfig.key1).update(data).digest('hex');

  const orderData: any = {
    app_id: zalopayConfig.appId,
    app_trans_id: appTransId,
    app_user: 'user123',
    app_time: appTime,
    item: JSON.stringify(items),
    embed_data: JSON.stringify(embedData),
    amount: amount,
    description: description,
    bank_code: '',
    mac: mac,
    callback_url: callbackUrl
  };

  console.log('[BE ZALOPAY] === Gui request toi ZaloPay ===');
  console.log('[BE ZALOPAY] Endpoint:', zalopayConfig.endpoint);
  console.log('[BE ZALOPAY] appId:', zalopayConfig.appId);
  console.log('[BE ZALOPAY] appTransId:', appTransId);
  console.log('[BE ZALOPAY] amount:', amount);
  console.log('[BE ZALOPAY] callbackUrl:', callbackUrl);
  console.log('[BE ZALOPAY] returnUrl (embedData):', returnUrl);

  const response = await fetch(zalopayConfig.endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(orderData).toString()
  });

  const result: any = await response.json();
  console.log('[BE ZALOPAY] === Response tu ZaloPay ===');
  console.log('[BE ZALOPAY] return_code:', result.return_code);
  console.log('[BE ZALOPAY] return_message:', result.return_message);
  console.log('[BE ZALOPAY] order_url:', result.order_url);
  console.log('[BE ZALOPAY] Full result:', JSON.stringify(result));
  return result;
};

const verifyZaloPayMAC = (callbackData: any): boolean => {
  const zalopayConfig = getZaloPayConfig();
  if (zalopayConfig.appId === 'YOUR_APP_ID' || !zalopayConfig.appId) return true; // Mock mode

  const { data: dataStr, mac: receivedMac } = callbackData;
  const calculatedMac = crypto.createHmac('sha256', zalopayConfig.key2).update(dataStr).digest('hex');
  return receivedMac === calculatedMac;
};

// ==================== Utility Methods ====================
const sortObject = (obj: any): any => {
  const sorted: any = {};
  Object.keys(obj).sort().forEach(key => {
    sorted[key] = obj[key];
  });
  return sorted;
};

const generateRequestId = (): string => {
  return `${Date.now()}${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
};

// ==================== Payment Service ====================
export const paymentService = {
  /**
   * Create payment for order
   */
  createPayment: async (orderId: string, paymentMethod: string, ipAddr: string) => {
    try {
      const order = await Order.findById(orderId);
      if (!order) throw new Error('Order not found');

      if (order.payment_status === 'paid') {
        throw new Error('Order has already been paid');
      }

      const successfulPayment = await Payment.findOne({
        order_id: orderId,
        payment_status: 'success'
      });

      if (successfulPayment) throw new Error('Order has already been paid');

      // Soft-delete and fail any previous pending/failed payment attempts
      await Payment.updateMany(
        { order_id: orderId, payment_status: { $ne: 'success' } },
        { $set: { deleted: true, payment_status: 'failed', error_message: 'Replaced by new payment attempt' } }
      );

      const transactionId = `PAY${Date.now()}${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

      const payment = await Payment.create({
        order_id: orderId,
        order_code: order.order_code,
        payment_method: paymentMethod,
        payment_status: 'pending',
        amount: order.total,
        currency: 'VND',
        transaction_id: transactionId,
        expired_at: new Date(Date.now() + 15 * 60 * 1000),
        createBy: order.user_id
      });

      let paymentUrl = '';
      let additionalData: any = {};

      switch (paymentMethod) {
        case 'vnpay':
          const vnpayConfig = getVNPayConfig();
          paymentUrl = createVNPayUrl(order.order_code, order.total, `Thanh toan don hang ${order.order_code}`, ipAddr);
          break;

        case 'momo':
          const momoConfig = getMoMoConfig();
          const requestId = generateRequestId();
          const momoResult = await createMoMoPayment(order.order_code, order.total, `Thanh toan don hang ${order.order_code}`, requestId);
          if (momoResult.resultCode === 0) {
            paymentUrl = momoResult.payUrl;
            additionalData = { deeplink: momoResult.deeplink, qrCodeUrl: momoResult.qrCodeUrl };
          } else {
            throw new Error(momoResult.message || 'MoMo payment creation failed');
          }
          break;

        case 'zalopay':
          const zalopayConfig = getZaloPayConfig();
          console.log('[BE SERVICE] === Tao ZaloPay order ===');
          console.log('[BE SERVICE] orderId:', order.order_code, '| amount:', order.total);
          const zalopayResult = await createZaloPayOrder(order.order_code, order.total, `Thanh toan don hang ${order.order_code}`);
          console.log('[BE SERVICE] ZaloPay result return_code:', zalopayResult.return_code);
          if (zalopayResult.return_code === 1) {
            paymentUrl = zalopayResult.order_url;
            console.log('[BE SERVICE] paymentUrl se tra ve FE:', paymentUrl);
            additionalData = { zpTransToken: zalopayResult.zp_trans_token, orderToken: zalopayResult.app_trans_id };
          } else {
            console.error('[BE SERVICE] ZaloPay THAT BAI:', zalopayResult.return_message, zalopayResult);
            throw new Error(zalopayResult.return_message || 'ZaloPay payment creation failed');
          }
          break;

        case 'cod':
          payment.payment_status = 'pending';
          await payment.save();
          return { payment, paymentUrl: null, message: 'Order placed successfully. Payment on delivery.' };

        default:
          throw new Error('Invalid payment method');
      }

      payment.payment_url = paymentUrl;
      payment.metadata = additionalData;
      await payment.save();

      return { payment, paymentUrl, ...additionalData };
    } catch (error) {
      throw error;
    }
  },

  /**
   * Process VNPay callback
   */
  processVNPayCallback: async (vnpParams: any) => {
    try {
      if (!verifyVNPaySignature({ ...vnpParams })) {
        throw new Error('Invalid signature');
      }

      const orderId = vnpParams['vnp_TxnRef'];
      const responseCode = vnpParams['vnp_ResponseCode'];
      const isSuccess = responseCode === '00';

      const payment = await Payment.findOne({ order_code: orderId, payment_method: 'vnpay' });
      if (!payment) throw new Error('Payment not found');

      payment.gateway_transaction_id = vnpParams['vnp_TransactionNo'];
      payment.gateway_response = vnpParams;
      payment.signature_verified = true;

      if (isSuccess) {
        payment.payment_status = 'success';
        payment.paid_at = new Date();

        const order = await Order.findById(payment.order_id);
        if (order) {
          order.payment_status = 'paid';
          order.payment_id = payment._id;
          await order.save();
        }
      } else {
        payment.payment_status = 'failed';
        payment.error_message = 'Payment failed';
        
        const order = await Order.findById(payment.order_id);
        if (order && order.payment_status !== 'paid') {
          order.payment_status = 'failed';
          order.status = 'cancelled';
          order.cancellation_reason = 'Payment failed or cancelled';
          await order.save();
        }
      }

      await payment.save();
      return { payment, isSuccess, message: isSuccess ? 'Payment successful' : 'Payment failed' };
    } catch (error) {
      throw error;
    }
  },

  /**
   * Process MoMo callback
   */
  processMoMoCallback: async (momoParams: any) => {
    try {
      if (!verifyMoMoSignature(momoParams)) {
        throw new Error('Invalid signature');
      }

      const orderId = momoParams.orderId;
      const resultCode = parseInt(momoParams.resultCode);
      const isSuccess = resultCode === 0;

      const payment = await Payment.findOne({ order_code: orderId, payment_method: 'momo' });
      if (!payment) throw new Error('Payment not found');

      payment.gateway_transaction_id = momoParams.transId;
      payment.gateway_response = momoParams;
      payment.signature_verified = true;

      if (isSuccess) {
        payment.payment_status = 'success';
        payment.paid_at = new Date();

        const order = await Order.findById(payment.order_id);
        if (order) {
          order.payment_status = 'paid';
          order.payment_id = payment._id;
          await order.save();
        }
      } else {
        payment.payment_status = 'failed';
        payment.error_message = momoParams.message || 'Payment failed';
        
        const order = await Order.findById(payment.order_id);
        if (order && order.payment_status !== 'paid') {
          order.payment_status = 'failed';
          order.status = 'cancelled';
          order.cancellation_reason = momoParams.message || 'Payment failed or cancelled';
          await order.save();
        }
      }

      await payment.save();
      return { payment, isSuccess, message: isSuccess ? 'Payment successful' : momoParams.message };
    } catch (error) {
      throw error;
    }
  },

  /**
   * Process ZaloPay callback
   */
  processZaloPayCallback: async (callbackData: any) => {
    try {
      if (!verifyZaloPayMAC(callbackData)) {
        throw new Error('Invalid MAC');
      }

      const data = JSON.parse(callbackData.data);
      const appTransId = data.app_trans_id || '';
      const orderId = appTransId.split('_').slice(1).join('_');
      const status = data.status || 0;
      const isSuccess = status === 1;

      const payment = await Payment.findOne({ order_code: orderId, payment_method: 'zalopay' });
      if (!payment) throw new Error('Payment not found');

      payment.gateway_transaction_id = data.zp_trans_id || '';
      payment.gateway_response = callbackData;
      payment.signature_verified = true;

      if (isSuccess) {
        payment.payment_status = 'success';
        payment.paid_at = new Date();

        const order = await Order.findById(payment.order_id);
        if (order) {
          order.payment_status = 'paid';
          order.payment_id = payment._id;
          await order.save();
        }
      } else {
        payment.payment_status = 'failed';
        payment.error_message = 'Payment failed';
        
        const order = await Order.findById(payment.order_id);
        if (order && order.payment_status !== 'paid') {
          order.payment_status = 'failed';
          order.status = 'cancelled';
          order.cancellation_reason = 'Payment failed or cancelled';
          await order.save();
        }
      }

      await payment.save();
      return { payment, isSuccess, message: isSuccess ? 'Payment successful' : 'Payment failed' };
    } catch (error) {
      throw error;
    }
  },

  /**
   * Process ZaloPay return
   */
  processZaloPayReturn: async (queryParams: any) => {
    try {
      const status = queryParams.status;
      const appTransId = queryParams.apptransid;
      if (!appTransId) return null;

      const orderId = appTransId.split('_').slice(1).join('_');
      const isSuccess = status === '1';

      const payment = await Payment.findOne({ order_code: orderId, payment_method: 'zalopay' });
      if (!payment) throw new Error('Payment not found');

      if (isSuccess && payment.payment_status !== 'success') {
        payment.payment_status = 'success';
        payment.paid_at = new Date();

        const order = await Order.findById(payment.order_id);
        if (order && order.payment_status !== 'paid') {
          order.payment_status = 'paid';
          order.payment_id = payment._id;
          await order.save();
        }
        await payment.save();
      } else if (!isSuccess && payment.payment_status !== 'success') {
        payment.payment_status = 'failed';
        payment.error_message = 'Payment failed from return URL';
        await payment.save();
        
        const order = await Order.findById(payment.order_id);
        if (order && order.payment_status !== 'paid') {
          order.payment_status = 'failed';
          order.status = 'cancelled';
          order.cancellation_reason = 'Payment failed or cancelled';
          await order.save();
        }
      }

      return { payment, isSuccess, message: isSuccess ? 'Payment successful' : 'Payment failed' };
    } catch (error) {
      throw error;
    }
  },

  /**
   * Get payment by order code
   */
  getPaymentByOrderCode: async (orderCode: string) => {
    try {
      const payment = await Payment.findOne({ order_code: orderCode, deleted: false }).populate('order_id');
      return payment;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Get payment status
   */
  getPaymentStatus: async (transactionId: string) => {
    try {
      const payment = await Payment.findOne({ transaction_id: transactionId, deleted: false });
      if (!payment) throw new Error('Payment not found');

      return {
        transaction_id: payment.transaction_id,
        payment_status: payment.payment_status,
        amount: payment.amount,
        paid_at: payment.paid_at,
        error_message: payment.error_message
      };
    } catch (error) {
      throw error;
    }
  },

  /**
   * Confirm COD payment (admin)
   */
  confirmCODPayment: async (orderId: string, adminId: string) => {
    try {
      const payment = await Payment.findOne({
        order_id: orderId,
        payment_method: 'cod',
        payment_status: 'pending'
      });

      if (!payment) throw new Error('COD payment not found or already confirmed');

      payment.payment_status = 'success';
      payment.paid_at = new Date();
      payment.updateBy = adminId as any;
      await payment.save();

      const order = await Order.findById(orderId);
      if (order) {
        order.payment_status = 'paid';
        order.updateBy = adminId as any;
        await order.save();
      }

      return payment;
    } catch (error) {
      throw error;
    }
  }
};
