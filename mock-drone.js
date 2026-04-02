const http = require('http');

console.log('Mock Drone HTTP client running - sending data to server on port 3005');

let telemetry = {
  x: 0,
  y: 0,
  z: 10,
  roll: 0,
  pitch: 0,
  yaw: 0,
  batteryHealth: 'Good',
  voltage: 12.5,
  soc: 85,
  mode: 'landed',
  vx: 0,
  vy: 0,
  vz: 0
};

let imageCounter = 0;

// Mock base64 image (a small red square for testing)
const mockImage = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';

// Function to send HTTP POST request
function sendHttpPost(endpoint, data) {
  const postData = JSON.stringify(data);
  
  const options = {
    hostname: 'localhost',
    port: 3005,
    path: endpoint,
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(postData)
    }
  };

  const req = http.request(options, (res) => {
    let body = '';
    res.on('data', (chunk) => {
      body += chunk;
    });
    res.on('end', () => {
      if (res.statusCode === 200) {
        console.log(`HTTP ${endpoint} sent successfully`);
      } else {
        console.log(`HTTP ${endpoint} failed: ${res.statusCode} - ${body}`);
      }
    });
  });

  req.on('error', (e) => {
    console.error(`HTTP ${endpoint} error: ${e.message}`);
  });

  req.write(postData);
  req.end();
}

// Periodically send telemetry
setInterval(() => {
  telemetry.x += Math.random() * 2 - 1;
  telemetry.y += Math.random() * 2 - 1;
  telemetry.z += Math.random() * 2 - 1 + 10;
  telemetry.roll += Math.random() * 10 - 5;
  telemetry.pitch += Math.random() * 10 - 5;
  telemetry.yaw += Math.random() * 10 - 5;
  telemetry.soc = Math.max(0, Math.min(100, telemetry.soc + Math.random() * 4 - 2));
  telemetry.voltage = 11.5 + Math.random() * 2; // Random voltage between 11.5-13.5V
  telemetry.vx = Math.random() * 4 - 2;
  telemetry.vy = Math.random() * 4 - 2;
  telemetry.vz = Math.random() * 4 - 2;
  // Cycle modes
  const modes = ['landed', 'manual', 'autonomous', 'landing'];
  telemetry.mode = modes[Math.floor(Math.random() * modes.length)];
  
  sendHttpPost('/telemetry', telemetry);
}, 1000);

// Send image every 200ms (5 FPS for smooth video)
setInterval(() => {
  sendHttpPost('/update-image', { image: mockImage });
  imageCounter++;
}, 200);

console.log('Mock drone started - sending telemetry every 1 second and images every 200ms (5 FPS)');