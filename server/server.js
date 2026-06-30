import './config/env.js';
import { corsOptions } from './config/cors.js';
import http from 'http';
import { Server } from 'socket.io';
import app from './app.js';
import { connectDB } from './config/db.js';
import { setupSocket } from './socket/index.js';

const PORT = process.env.PORT || 5050;
await connectDB();

const server = http.createServer(app);
const io = new Server(server, {
  cors: corsOptions
});

app.set('io', io);
setupSocket(io);

server.listen(PORT, () => {
  console.log(`ChatSphere API running on port ${PORT}`);
});


