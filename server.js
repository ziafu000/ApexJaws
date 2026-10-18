const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 3005;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

const server = http.createServer((req, res) => {
  const safeUrl = req.url === '/' ? '/index.html' : req.url.split('?')[0];
  const filePath = path.join(__dirname, safeUrl);
  const ext = path.extname(filePath).toLowerCase();

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('404 Not Found');
      return;
    }
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': 'no-cache, no-store, must-revalidate'
    });
    res.end(content);
  });
});

// ============================================================================
// ULTRA-LIGHTWEIGHT ZERO-DEPENDENCY RFC 6455 WEBSOCKET MULTIPLAYER SERVER
// ============================================================================
const clients = new Map(); // socket -> player state

function encodeWsFrame(dataStr) {
  const payload = Buffer.from(dataStr, 'utf8');
  const len = payload.length;
  let header;
  if (len < 126) {
    header = Buffer.alloc(2);
    header[0] = 0x81; // FIN + text frame
    header[1] = len;
  } else if (len < 65536) {
    header = Buffer.alloc(4);
    header[0] = 0x81;
    header[1] = 126;
    header.writeUInt16BE(len, 2);
  } else {
    header = Buffer.alloc(10);
    header[0] = 0x81;
    header[1] = 127;
    header.writeBigUInt64BE(BigInt(len), 2);
  }
  return Buffer.concat([header, payload]);
}

function decodeWsFrames(buffer) {
  const messages = [];
  let offset = 0;

  while (offset + 2 <= buffer.length) {
    const firstByte = buffer[offset];
    const opcode = firstByte & 0x0f;
    const secondByte = buffer[offset + 1];
    const isMasked = Boolean(secondByte & 0x80);
    let payloadLen = secondByte & 0x7f;
    let headerLen = 2;

    if (opcode === 0x8) {
      return { messages, close: true, remaining: Buffer.alloc(0) };
    }

    if (payloadLen === 126) {
      if (offset + 4 > buffer.length) break;
      payloadLen = buffer.readUInt16BE(offset + 2);
      headerLen = 4;
    } else if (payloadLen === 127) {
      if (offset + 10 > buffer.length) break;
      payloadLen = Number(buffer.readBigUInt64BE(offset + 2));
      headerLen = 10;
    }

    const maskLen = isMasked ? 4 : 0;
    const totalFrameLen = headerLen + maskLen + payloadLen;
    if (offset + totalFrameLen > buffer.length) break;

    const payload = Buffer.alloc(payloadLen);
    if (isMasked) {
      const maskOffset = offset + headerLen;
      const dataOffset = maskOffset + 4;
      for (let i = 0; i < payloadLen; i++) {
        payload[i] = buffer[dataOffset + i] ^ buffer[maskOffset + (i & 3)];
      }
    } else {
      buffer.copy(payload, 0, offset + headerLen, offset + totalFrameLen);
    }

    if (opcode === 0x1) {
      messages.push(payload.toString('utf8'));
    }
    offset += totalFrameLen;
  }

  return { messages, close: false, remaining: buffer.slice(offset) };
}

function broadcast(obj, excludeSocket = null) {
  const frame = encodeWsFrame(JSON.stringify(obj));
  for (const [sock] of clients.entries()) {
    if (sock !== excludeSocket && !sock.destroyed) {
      try {
        sock.write(frame);
      } catch (_) {}
    }
  }
}

server.on('upgrade', (req, socket) => {
  const key = req.headers['sec-websocket-key'];
  if (!key) {
    socket.destroy();
    return;
  }

  const acceptKey = crypto
    .createHash('sha1')
    .update(key + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11')
    .digest('base64');

  const headers = [
    'HTTP/1.1 101 Switching Protocols',
    'Upgrade: websocket',
    'Connection: Upgrade',
    `Sec-WebSocket-Accept: ${acceptKey}`,
    '\r\n'
  ];
  socket.write(headers.join('\r\n'));

  const playerId = 'p_' + crypto.randomBytes(4).toString('hex');
  const playerState = {
    id: playerId,
    name: 'Sát Thủ Đại Dương',
    skin: 'greatwhite',
    x: 0,
    y: 8,
    z: 0,
    yaw: 0,
    pitch: 0,
    scale: 1.0,
    level: 1,
    score: 0,
    hp: 100,
    maxHp: 100,
    isBoosting: false,
    isFrenzy: false,
    isLunging: false,
    lastSeen: Date.now()
  };

  clients.set(socket, playerState);

  // Send welcome packet with assigned ID
  socket.write(
    encodeWsFrame(
      JSON.stringify({
        type: 'welcome',
        id: playerId
      })
    )
  );

  let rxBuffer = Buffer.alloc(0);

  socket.on('data', (chunk) => {
    rxBuffer = Buffer.concat([rxBuffer, chunk]);
    const decoded = decodeWsFrames(rxBuffer);
    rxBuffer = decoded.remaining;

    if (decoded.close) {
      socket.end();
      return;
    }

    for (const raw of decoded.messages) {
      try {
        const msg = JSON.parse(raw);
        const st = clients.get(socket);
        if (!st) continue;
        st.lastSeen = Date.now();

        if (msg.type === 'state') {
          st.name = String(msg.name || st.name).slice(0, 18);
          st.skin = msg.skin || st.skin;
          st.x = Number(msg.x) || 0;
          st.y = Number(msg.y) || 0;
          st.z = Number(msg.z) || 0;
          st.yaw = Number(msg.yaw) || 0;
          st.pitch = Number(msg.pitch) || 0;
          st.scale = Number(msg.scale) || 1;
          st.level = Number(msg.level) || 1;
          st.score = Number(msg.score) || 0;
          st.hp = Number(msg.hp) || 100;
          st.maxHp = Number(msg.maxHp) || 100;
          st.isBoosting = Boolean(msg.isBoosting);
          st.isFrenzy = Boolean(msg.isFrenzy);
          st.isLunging = Boolean(msg.isLunging);
        } else if (msg.type === 'pvp_bite') {
          broadcast(
            {
              type: 'pvp_bite',
              attackerId: st.id,
              attackerName: st.name,
              targetId: msg.targetId,
              damage: Number(msg.damage) || 24
            },
            null
          );
        } else if (msg.type === 'kill_feed') {
          broadcast({
            type: 'kill_feed',
            text: String(msg.text || '').slice(0, 80),
            color: msg.color || '#ffd200'
          });
        }
      } catch (_) {}
    }
  });

  const cleanup = () => {
    const st = clients.get(socket);
    if (st) {
      clients.delete(socket);
      broadcast({ type: 'player_left', id: st.id });
    }
  };

  socket.on('close', cleanup);
  socket.on('error', cleanup);
});

// 20Hz World Snapshot Broadcast to all connected players
setInterval(() => {
  const now = Date.now();
  const players = [];
  for (const [sock, st] of clients.entries()) {
    if (now - st.lastSeen > 15000 || sock.destroyed) {
      clients.delete(sock);
      continue;
    }
    players.push(st);
  }
  if (players.length > 0) {
    broadcast({ type: 'world_state', players });
  }
}, 50);

server.listen(PORT, () => {
  console.log(`🦈 APEX JAWS 3D Multiplayer Server running at http://localhost:${PORT}`);
});
