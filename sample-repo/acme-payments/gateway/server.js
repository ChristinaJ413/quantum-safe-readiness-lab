// Business function: API Gateway termination proxy routing incoming payment requests.

const https = require('https');
const fs = require('fs');
const path = require('path');

// Mock certificate and key loading (paths illustrative for demo)
const options = {
  key: fs.readFileSync(path.join(__dirname, '../infra/certs/mock-server.key'), { flag: 'a+' }),
  cert: fs.readFileSync(path.join(__dirname, '../infra/certs/mock-server.crt'), { flag: 'a+' }),
  // PLANTED-9: Node https server configured for TLS 1.2 with ECDHE P-256 (secp256r1)
  minVersion: 'TLSv1.2',
  maxVersion: 'TLSv1.2',
  ecdhCurve: 'prime256v1:secp256r1',
  ciphers: 'ECDHE-ECDSA-AES256-GCM-SHA384:ECDHE-RSA-AES256-GCM-SHA384:ECDHE-RSA-AES128-GCM-SHA256'
};

const server = https.createServer(options, (req, res) => {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ status: 'ok', gateway: 'acme-edge-proxy', tls: 'TLSv1.2-ECDHE-P256' }));
});

const PORT = process.env.GATEWAY_PORT || 8443;
if (require.main === module) {
  server.listen(PORT, '127.0.0.1', () => {
    console.log(`Payment gateway running on port ${PORT}`);
  });
}

module.exports = server;
