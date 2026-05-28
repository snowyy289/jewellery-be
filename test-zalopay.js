const http = require('http');

const data = JSON.stringify({
  order_id: '6655c65a4c5855f4ad611111', // Dummy ID, but maybe I should fetch a real order from DB?
  payment_method: 'zalopay'
});

const req = http.request('http://localhost:4000/api/client/payment/create', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': data.length
  }
}, (res) => {
  let body = '';
  res.on('data', chunk => body += chunk);
  res.on('end', () => {
    console.log('STATUS:', res.statusCode);
    console.log('RESPONSE:', body);
  });
});

req.on('error', console.error);
req.write(data);
req.end();
