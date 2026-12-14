const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

// In-memory users store for demo. Replace with DB in production.
let users = [
  { id: 101, name: 'Abel Tesfaye', phone: '+251911234567', location: 'Addis Ababa, Zone 4', requestedRole: 'citizen', registrationDate: '2 hours ago', documents: ['National ID'], reason: 'Wants alerts', language: 'am', verificationStatus: 'pending', riskScore: 0.1 },
  { id: 102, name: 'Sara Mengiste', phone: '+251922345678', location: 'Hawassa', requestedRole: 'tech-admin', registrationDate: '4 hours ago', documents: ['National ID', 'Cert'], reason: 'Field engineer', language: 'en', verificationStatus: 'pending', riskScore: 0.2 }
];

app.get('/users', (req, res) => {
  res.json(users);
});

app.post('/users', (req, res) => {
  const newUser = { id: Date.now(), verificationStatus: 'pending', ...req.body };
  users.unshift(newUser);
  io.emit('user:created', newUser);
  io.emit('pending:count', users.filter(u => u.verificationStatus === 'pending').length);
  res.status(201).json(newUser);
});

app.post('/users/:id/status', (req, res) => {
  const id = Number(req.params.id);
  const { verificationStatus } = req.body;
  const u = users.find(x => x.id === id);
  if (!u) return res.status(404).send('Not found');
  u.verificationStatus = verificationStatus;
  io.emit('user:updated', u);
  io.emit('pending:count', users.filter(x => x.verificationStatus === 'pending').length);
  res.json(u);
});

io.on('connection', (socket) => {
  console.log('socket connected', socket.id);
  socket.on('disconnect', () => console.log('socket disconnected', socket.id));
});

const port = process.env.PORT || 4000;
server.listen(port, () => console.log(`Realtime server listening on ${port}`));
