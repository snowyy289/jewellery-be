const jwt = require('jsonwebtoken');
const http = require('http');

// Vui lòng kiểm tra JWT_SECRET trong .env của backend
const secret = process.env.JWT_SECRET || 'fallback';
const token = jwt.sign({ id: 'some-user-id', email: 'test@example.com' }, secret);

const data = JSON.stringify({
  shipping_address: {
    full_name: "Test",
    phone: "0123456789",
    address_line: "123 Test",
    province: "HCM"
  },
  payment_method: "cod"
});

const options = {
  hostname: 'localhost',
  port: 4000,
  path: '/api/client/orders/checkout',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': data.length,
    'Authorization': `Bearer ${token}`
  }
};

const req = http.request(options, (res) => {
  console.log(`STATUS: ${res.statusCode}`);
  let body = '';
  res.on('data', (chunk) => body += chunk);
  res.on('end', () => console.log(`BODY: ${body}`));
});

req.on('error', (e) => console.error(e));
req.write(data);
req.end();
