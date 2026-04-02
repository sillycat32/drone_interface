const express = require('express');
const http = require('http');
const socketIo = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

// Removed WebSocket connection to drone - now using HTTP endpoints

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb' }));
app.use(express.raw({ type: 'image/*', limit: '50mb' }));
app.use(express.static('public'));

app.post('/update-image', (req, res) => {
  let imageData;
  
  // Handle JSON body with base64 image
  if (req.body && req.body.image) {
    imageData = req.body.image;
  }
  // Handle binary image upload
  else if (req.body && req.body.length) {
    imageData = req.body.toString('base64');
  }
  
  if (imageData) {
    // Broadcast image to all connected web clients
    io.emit('image', imageData);
    console.log('Image updated and broadcast to clients');
    res.json({ success: true, message: 'Image updated' });
  } else {
    res.status(400).json({ success: false, message: 'No image data provided' });
  }
});

// HTTP endpoint for drone telemetry data
app.post('/telemetry', (req, res) => {
  const telemetryData = req.body;

  // Emergency response mode: return 550 for this first telemetry after emergency press
  if (emergencyActive) {
    emergencyActive = false;
    io.emit('status', { emergencyActive: false });
    console.log('Telemetry received during emergency mode (returning 550)');
    return res.status(550).json({ success: false, message: 'Emergency stop in effect' });
  }
  
  if (telemetryData) {
    // Broadcast telemetry to all connected web clients
    io.emit('telemetry', telemetryData);
    console.log('Telemetry received and broadcast to clients:', telemetryData);
    res.json({ success: true, message: 'Telemetry received' });
  } else {
    res.status(400).json({ success: false, message: 'No telemetry data provided' });
  }
});

let emergencyActive = false;

io.on('connection', (socket) => {
  console.log('a user connected');
  socket.on('emergency', (state) => {
    console.log('Emergency command received:', state);
    // Set emergency flag so the next telemetry POST returns status 550
    emergencyActive = true;
    // Keep this available for the UI / debug
    io.emit('status', { emergencyActive: true });
  });
});

server.listen(3005, () => {
  console.log('Server running on port 3005');
});