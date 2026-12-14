import http from 'node:http';
import { logRequest } from './modules/logger.js';
import { handleRequest } from './modules/router.js';

const PORT = process.env.PORT || 3000;

const server = http.createServer((req, res) => {
  // Logger attaches a "finish" listener, so it must be called before handling
  logRequest(req, res);
  handleRequest(req, res);
});

server.listen(PORT, () => {
   console.log(`Server running at http://localhost:${PORT}`);
});