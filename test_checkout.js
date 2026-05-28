const http = require('http');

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
    'Content-Length': data.length
  }
};

const req = http.request(options, (res) => {
  console.log(`STATUS: ${res.statusCode}`);
  console.log(`HEADERS: ${JSON.stringify(res.headers)}`);
  res.setEncoding('utf8');
  let body = '';
  res.on('data', (chunk) => {
    body += chunk;
  });
  res.on('end', () => {
    console.log(`BODY: ${body}`);
  });
});

req.on('error', (e) => {
  console.error(`problem with request: ${e.message}`);
});

req.write(data);
req.end();
