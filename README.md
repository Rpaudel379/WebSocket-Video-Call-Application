# WebSocket Video Call Application

A real-time video calling application built from scratch using WebSockets, demonstrating **server-relayed** video streaming without relying on WebRTC. This project was created to understand the fundamentals of real-time video transmission over WebSockets.

**Architecture:** This uses a **client-server-client** model where all video streams pass through a central WebSocket server that broadcasts them to other participants. This differs from true peer-to-peer (P2P) where clients connect directly to each other.

> **Note:** This implementation is for understanding purpose. For production video calling applications, WebRTC is the recommended approach due to its optimized peer-to-peer architecture and built-in handling of NAT traversal, bandwidth adaptation, and latency optimization.

## Overview

This application enables users to create and join video call rooms using a simple room code system. The host creates a room, receives a unique code, and attendants can join using that code. Video streams are captured via the browser's MediaRecorder API, transmitted through WebSocket connections, and rendered on the client side using Media Source Extensions (MSE).

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         Frontend                             │
│  (Vite + TypeScript + Tailwind + shadcn/ui)                 │
│                                                              │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐ │
│  │  Home Screen │───▶│  API Calls   │───▶│  Room UI     │ │
│  │  - Host Room │    │  /host       │    │  - Video     │ │
│  │  - Join Room │    │  /join       │    │  - Controls  │ │
│  └──────────────┘    └──────────────┘    └──────────────┘ │
│                            │                      │          │
│                            │                      │          │
└────────────────────────────┼──────────────────────┼──────────┘
                             ▼                      ▼
                    ┌────────────────────────────────────┐
                    │         Backend Server              │
                    │   (Express + TypeScript)            │
                    │                                     │
                    │  ┌──────────────────────────────┐  │
                    │  │   REST API Endpoints         │  │
                    │  │   - POST /host               │  │
                    │  │   - GET  /join?code=XXX      │  │
                    │  └──────────────────────────────┘  │
                    │                                     │
                    │  ┌──────────────────────────────┐  │
                    │  │   WebSocket Server (ws)      │  │
                    │  │   - Connection Management    │  │
                    │  │   - Stream Broadcasting      │  │
                    │  └──────────────────────────────┘  │
                    │                                     │
                    │  ┌──────────────────────────────┐  │
                    │  │   In-Memory Storage          │  │
                    │  │   - Rooms Map                │  │
                    │  │   - Code → RoomID Map        │  │
                    │  └──────────────────────────────┘  │
                    └────────────────────────────────────┘
```

## How It Works

### 1. Hosting a Room

**Frontend:**

- User clicks "Create Room" button
- Calls `POST /host` endpoint

**Backend:**

- Generates unique `roomId`
- Creates room entry in `Map<roomId, Room>`
- Generates 8-character room code (e.g., `N8PYVQAH`)
- Maps code to roomId in `Map<code, roomId>`
- Creates JWT token with `roomId` and `role: "host"`
- Responds with `{ token, code }`

**Frontend:**

- Receives token and code
- Connects to WebSocket server with token in query parameter
- UI transitions to meeting room interface

### 2. Joining a Room

**Frontend:**

- Attendant enters room code
- Calls `GET /join?code={code}`

**Backend:**

- Validates room code
- Retrieves associated `roomId`
- Generates JWT token with `roomId` and `role: "attendant"`
- Responds with `{ token }`

**Frontend:**

- On success: Connects to WebSocket with token and enters room UI
- On failure: Displays error notification via shadcn Sonner

### 3. Video Streaming Flow

#### Capturing Video (Frontend)

```typescript
const stream = await navigator.mediaDevices.getUserMedia({
  video: true,
  audio: true,
});

// Display local video
videoRef.current.srcObject = stream;

// Start recording and send chunks
const recorder = new MediaRecorder(stream, {
  mimeType: 'video/webm; codecs="vp8,opus"',
});

recorder.start(1000); // 1-second chunks

recorder.ondataavailable = (e: BlobEvent) => {
  sendDataFromSocket(e.data);
};
```

#### WebSocket Connection (Backend)

```typescript
server.on("upgrade", (request, socket, head) => {
  // Extract and validate JWT token from query params
  // Verify room exists and token is valid
  // Accept WebSocket connection
});
```

#### Broadcasting Streams (Backend)

```typescript
ws.on("message", (data: Buffer) => {
  // Combine userId (32 bytes) + video chunk
  const id = Buffer.alloc(32);
  id.write(userId);
  const message = Buffer.concat([id, data]);

  // Broadcast to all clients in the room
  broadcastToRoom(roomId, message);
});
```

#### Receiving and Rendering (Frontend)

```typescript
ws.onmessage = async (event) => {
  const raw = new Uint8Array(await event.data.arrayBuffer());
  const id = new TextDecoder().decode(raw.slice(0, 32)).trim();
  const chunk = raw.slice(32);

  // Store chunks in queue per user
  streams[id].chunk.push(chunk);

  // Create VideoStreamPlayer component for new users
};
```

#### Video Playback with MSE

```typescript
const mediaSource = new MediaSource();
videoElement.src = URL.createObjectURL(mediaSource);

mediaSource.addEventListener("sourceopen", () => {
  const sourceBuffer = mediaSource.addSourceBuffer(
    'video/webm; codecs="vp8,opus"'
  );

  // Append chunks from queue every 1 second
  setInterval(() => {
    const chunk = appendChunk();
    if (!sourceBuffer.updating && chunk) {
      sourceBuffer.appendBuffer(chunk);
    }
  }, 900);
});
```

## Features

- ✅ Room-based video calling with unique codes
- ✅ Camera on/off toggle
- ✅ Multiple participants support
- ✅ Custom WebSocket implementation (no Socket.IO)
- ✅ JWT-based session management
- ✅ Real-time video streaming using MediaRecorder + MSE

## Tech Stack

### Frontend

- **Framework:** Vite + TypeScript
- **Styling:** Tailwind CSS
- **UI Components:** shadcn/ui
- **Runtime:** Bun or Node.js
- **Video APIs:** MediaRecorder API, MediaSource Extensions (MSE)

### Backend

- **Runtime:** Bun or Node.js
- **Framework:** Express
- **WebSocket:** `ws` library (custom implementation)
- **Authentication:** `jsonwebtoken`
- **Language:** TypeScript
- **Storage:** In-memory Map structures

### Codecs

- **Primary:** `video/webm; codecs="vp8,opus"` (recommended, minimal latency)
- **Alternative:** `video/mp4; codecs="avc1.42E01E, mp4a.40.2"` (supported but ~10s lag)

## Understanding Codecs and Keyframes

To build a real-time video call application, understanding video codecs and keyframe intervals is crucial for achieving smooth playback with minimal latency.

### Keyframe Fundamentals

Video streams consist of:

- **Keyframes (I-frames):** Complete image frames that can be decoded independently
- **Delta frames (P/B-frames):** Only store differences from previous frames

**Why This Matters:**

```typescript
// MediaSource can only start playback from a keyframe
sourceBuffer.appendBuffer(chunk); // Will buffer until keyframe arrives
```

The MSE (Media Source Extensions) API requires a keyframe to initialize the SourceBuffer. If chunks arrive without keyframes, the browser will buffer them until a keyframe is received, causing significant delays or simply close the source buffer.

### Key Takeaways

1. **MSE requires keyframes** to start/continue playback smoothly
2. Understanding these concepts is essential for debugging buffering issues and latency problems

## Limitations & Trade-offs

### Performance Issues

- **High Latency:** WebSocket-based video transmission introduces 1-10 second delays depending on network conditions and codec choice
- **Bandwidth Inefficiency:** All streams go through a central server, creating a bottleneck as users scale
- **Server Load:** Backend must relay every video chunk to all participants, consuming significant CPU and bandwidth

### Missing Features

- ❌ No NAT traversal (STUN/TURN servers)
- ❌ No adaptive bitrate streaming
- ❌ No packet loss recovery
- ❌ No echo cancellation or noise suppression
- ❌ Limited scalability (server becomes bottleneck)
- ❌ No screen sharing
- ❌ No recording functionality
- ❌ No chat or text messaging

### Why WebRTC Is Better

WebRTC provides:

- **Direct peer-to-peer connections** (lower latency, no server relay bottleneck)
- Automatic NAT traversal
- Adaptive bitrate based on network conditions
- Built-in jitter buffers and packet loss concealment
- Industry-standard protocols (SRTP, DTLS)
- Hardware-accelerated encoding/decoding
- Better scalability with SFU (Selective Forwarding Unit) architectures

### Architecture Comparison

- **This Project:** Client → Server → Client (all streams relayed through central server)
- **WebRTC P2P:** Client ↔ Client (direct connection between peers)
- **WebRTC SFU:** Client → SFU → Clients (smart forwarding, no transcoding)

## Educational Value

This project demonstrates:

- How video streaming works at a fundamental level
- WebSocket connection management and authentication
- Media capture and encoding in the browser
- Media Source Extensions (MSE) for playback
- JWT-based session handling
- Building real-time applications from scratch

## Getting Started

### Prerequisites

- Bun or Node.js (v18+)
- Modern browser with MediaRecorder and MSE support

### Installation

```bash
# Clone repository
git clone <repository-url>

# Install frontend dependencies
cd frontend
bun install # or npm install

# Install backend dependencies
cd ../backend
bun install # or npm install
```

### Running the Application

```bash
# Start backend
cd backend
bun run dev # or npm run dev

# Start frontend (in another terminal)
cd frontend
bun run dev # or npm run dev
```

### Environment Variables

**Backend (.env)**

```env
jwtsecret=your-secret-key
```

## License

MIT

## Contributing

Contributions are welcome! This project serves as a learning resource, so improvements to documentation, code clarity, and educational content are especially appreciated.

---

**Disclaimer:** This implementation is for educational purposes only. For production video calling applications, use WebRTC.
