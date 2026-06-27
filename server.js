// Top Hat Tussle 3D online relay server
// Run with: npm install && npm start
// Then in the game choose Online Multiplayer and use ws://localhost:8080

const http = require('http');
const WebSocket = require('ws');

const PORT = process.env.PORT || 8080;
const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('Top Hat Tussle online server is running. Open index.html and connect to ws://localhost:' + PORT + '\n');
});

const wss = new WebSocket.Server({ server });
const rooms = new Map();

function getRoom(name) {
  if (!rooms.has(name)) rooms.set(name, new Set());
  return rooms.get(name);
}

wss.on('connection', (ws, req) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const roomName = url.searchParams.get('room') || 'tophat';
  const role = url.searchParams.get('role') || 'player';
  ws.roomName = roomName;
  ws.role = role;
  const room = getRoom(roomName);
  room.add(ws);

  ws.send(JSON.stringify({ type: 'server', message: `Connected to room ${roomName} as ${role}` }));

  ws.on('message', data => {
    for (const other of room) {
      if (other !== ws && other.readyState === WebSocket.OPEN) {
        other.send(data.toString());
      }
    }
  });

  ws.on('close', () => {
    room.delete(ws);
    if (room.size === 0) rooms.delete(roomName);
  });
});

server.listen(PORT, () => {
  console.log(`Top Hat Tussle online server running on ws://localhost:${PORT}`);
});
