const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 3005;
const MAX_RX_BUFFER = 65536;
const VALID_SKINS = new Set([
  'greatwhite',
  'hammerhead',
  'goblin',
  'megalodon',
  'mecha',
  'magma',
  'abyss'
]);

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
  const rawPath = req.url === '/' ? '/index.html' : req.url.split('?')[0];
  let decodedPath = '/index.html';
  try {
    decodedPath = decodeURIComponent(rawPath);
  } catch (_) {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('400 Bad Request');
    return;
  }

  const filePath = path.resolve(__dirname, '.' + decodedPath);
  const relPath = path.relative(__dirname, filePath);
  if (relPath.startsWith('..') || path.isAbsolute(relPath)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('403 Forbidden');
    return;
  }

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
// HIGH-THROUGHPUT ZERO-DEPENDENCY RFC 6455 WEBSOCKET MULTIPLAYER SERVER
// ============================================================================
const clients = new Map(); // socket -> player state

function encodeWsFrame(dataStr, opcode = 0x81) {
  const payload = Buffer.isBuffer(dataStr) ? dataStr : Buffer.from(dataStr, 'utf8');
  const len = payload.length;
  let header;
  if (len < 126) {
    header = Buffer.allocUnsafe(2);
    header[0] = opcode;
    header[1] = len;
  } else if (len < 65536) {
    header = Buffer.allocUnsafe(4);
    header[0] = opcode;
    header[1] = 126;
    header.writeUInt16BE(len, 2);
  } else {
    header = Buffer.allocUnsafe(10);
    header[0] = opcode;
    header[1] = 127;
    header.writeBigUInt64BE(BigInt(len), 2);
  }
  return Buffer.concat([header, payload]);
}

function decodeWsFrames(buffer) {
  const messages = [];
  const pings = [];
  let offset = 0;

  while (offset + 2 <= buffer.length) {
    const firstByte = buffer[offset];
    const opcode = firstByte & 0x0f;
    const secondByte = buffer[offset + 1];
    const isMasked = Boolean(secondByte & 0x80);
    let payloadLen = secondByte & 0x7f;
    let headerLen = 2;

    if (opcode === 0x8) {
      return { messages, pings, close: true, remaining: Buffer.alloc(0) };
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

    if (payloadLen > MAX_RX_BUFFER) {
      return { messages, pings, close: true, remaining: Buffer.alloc(0) };
    }

    const maskLen = isMasked ? 4 : 0;
    const totalFrameLen = headerLen + maskLen + payloadLen;
    if (offset + totalFrameLen > buffer.length) break;

    const payload = Buffer.allocUnsafe(payloadLen);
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
    } else if (opcode === 0x9) {
      pings.push(payload);
    }
    offset += totalFrameLen;
  }

  return {
    messages,
    pings,
    close: false,
    remaining: offset === 0 ? buffer : buffer.subarray(offset)
  };
}

function clampNum(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return n < min ? min : n > max ? max : n;
}

function broadcast(obj, excludeSocket = null) {
  if (clients.size === 0) return;
  const frame = encodeWsFrame(JSON.stringify(obj));
  for (const [sock] of clients.entries()) {
    if (sock !== excludeSocket && !sock.destroyed && sock.writable) {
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

  // Disable Nagle algorithm for ultra-low-latency real-time position sync
  socket.setNoDelay(true);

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
    if (rxBuffer.length + chunk.length > MAX_RX_BUFFER) {
      socket.destroy();
      return;
    }
    rxBuffer = rxBuffer.length === 0 ? chunk : Buffer.concat([rxBuffer, chunk]);
    const decoded = decodeWsFrames(rxBuffer);
    rxBuffer = decoded.remaining;

    if (decoded.close) {
      socket.end();
      return;
    }

    for (let p = 0; p < decoded.pings.length; p++) {
      if (!socket.destroyed && socket.writable) {
        socket.write(encodeWsFrame(decoded.pings[p], 0x8a));
      }
    }

    for (let i = 0; i < decoded.messages.length; i++) {
      const raw = decoded.messages[i];
      try {
        const msg = JSON.parse(raw);
        const st = clients.get(socket);
        if (!st) continue;
        st.lastSeen = Date.now();

        if (msg.type === 'state') {
          st.name = String(msg.name || st.name).slice(0, 18);
          st.skin = VALID_SKINS.has(msg.skin) ? msg.skin : st.skin;
          st.x = +clampNum(msg.x, -250, 250, 0).toFixed(2);
          st.y = +clampNum(msg.y, -40, 80, 8).toFixed(2);
          st.z = +clampNum(msg.z, -250, 250, 0).toFixed(2);
          st.yaw = +clampNum(msg.yaw, -1000, 1000, 0).toFixed(3);
          st.pitch = +clampNum(msg.pitch, -2, 2, 0).toFixed(3);
          st.scale = +clampNum(msg.scale, 0.5, 4.0, 1.0).toFixed(2);
          st.level = clampNum(msg.level, 1, 5, 1);
          st.score = Math.floor(clampNum(msg.score, 0, 9999999, 0));
          st.hp = Math.ceil(clampNum(msg.hp, 0, 1000, 100));
          st.maxHp = Math.ceil(clampNum(msg.maxHp, 50, 1000, 100));
          st.isBoosting = Boolean(msg.isBoosting);
          st.isFrenzy = Boolean(msg.isFrenzy);
          st.isLunging = Boolean(msg.isLunging);
        } else if (msg.type === 'pvp_bite') {
          broadcast(
            {
              type: 'pvp_bite',
              attackerId: st.id,
              attackerName: st.name,
              targetId: String(msg.targetId || ''),
              damage: clampNum(msg.damage, 5, 160, 26)
            },
            null
          );
        } else if (msg.type === 'kill_feed') {
          broadcast({
            type: 'kill_feed',
            text: String(msg.text || '').slice(0, 90),
            color: String(msg.color || '#f5b700').slice(0, 16)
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

// 20Hz Pre-Allocated World Snapshot Broadcast Loop
const snapshotPlayers = [];
setInterval(() => {
  if (clients.size === 0) return;
  const now = Date.now();
  snapshotPlayers.length = 0;

  for (const [sock, st] of clients.entries()) {
    if (now - st.lastSeen > 15000 || sock.destroyed) {
      clients.delete(sock);
      continue;
    }
    snapshotPlayers.push(st);
  }
  if (snapshotPlayers.length > 0) {
    broadcast({ type: 'world_state', players: snapshotPlayers });
  }
}, 50);

server.listen(PORT, () => {
  console.log(`APEX JAWS 3D Multiplayer Server running at http://localhost:${PORT}`);
});
