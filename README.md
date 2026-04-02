# Drone Interface

A web interface for monitoring a drone.

## Setup

1. Install dependencies: `npm install`

2. Run the server: `npm start` (runs on port 3005)

3. For testing, run the mock drone: `npm run mock-drone`

4. Open http://localhost:3005 in your browser.

## Features

- Display telemetry data: XYZ coordinates, roll/pitch/yaw, battery health/voltage/state of charge, velocities, current mode
- Display live camera feed from drone (majority of the frame)
- Emergency stop button
- Professional black and white theme

## Integration

The drone sends telemetry and image data via HTTP POST requests to the server.

### Drone HTTP Endpoints

The drone should send POST requests to:

- **Telemetry**: `POST http://server-ip:3005/telemetry`
  - Content-Type: `application/json`
  - Body: JSON object with telemetry data

- **Images**: `POST http://server-ip:3005/update-image`
  - Content-Type: `application/json`
  - Body: `{"image": "base64-encoded-jpeg-data"}`

### Telemetry Data Format

The telemetry JSON should contain:
```json
{
  "x": 0.0,
  "y": 0.0,
  "z": 10.0,
  "roll": 0.0,
  "pitch": 0.0,
  "yaw": 0.0,
  "batteryHealth": "Good",
  "voltage": 12.5,
  "soc": 85,
  "mode": "landed",
  "vx": 0.0,
  "vy": 0.0,
  "vz": 0.0
}
```

### Emergency Commands

Emergency stop commands are currently logged on the server. For production use, you may want to add an HTTP endpoint for the drone to receive emergency commands.# drone_interface
