import app from './app.js';
import http from 'http';

const server = http.createServer(app);

const PORT = process.env.PORT_SRV || 3000;
const HOST = process.env.HOST || '0.0.0.0';

server.listen(PORT, HOST, () => {
  console.log(`🔥 Server is running on port http://${HOST}:${PORT}`);
});