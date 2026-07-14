import 'dotenv/config';
import { createServer } from 'http';
import { parse } from 'url';
import next from 'next';
import { Server as SocketIOServer } from 'socket.io';
import os from 'os';

const dev = process.env.NODE_ENV !== 'production';
const hostname = process.env.HOST || '0.0.0.0';
const port = parseInt(process.env.PORT || '3000', 10);

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

// Récupérer l'IP locale du PC
function getLocalIP(): string {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name] || []) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return '127.0.0.1';
}

app.prepare().then(() => {
  const httpServer = createServer((req, res) => {
    const parsedUrl = parse(req.url!, true);
    handle(req, res, parsedUrl);
  });

  // ─── Socket.IO Server ──────────────────
  const io = new SocketIOServer(httpServer, {
    path: '/api/socketio',
    cors: { origin: '*' },
    transports: ['websocket', 'polling'],
  });

  // ─── Salles (rooms) ────────────────────
  io.on('connection', (socket) => {
    console.log(`🔌 Connexion: ${socket.id}`);

    // Rejoindre une salle par rôle
    socket.on('join:room', (room: string) => {
      socket.join(room);
      console.log(`   → ${socket.id} a rejoint la salle "${room}"`);
    });

    // Rejoindre la salle d'une table (client)
    socket.on('join:table', (tableId: string) => {
      socket.join(`table:${tableId}`);
      console.log(`   → Client rejoint table:${tableId}`);
    });

    // ═══ Événements Commandes ═══

    // Nouvelle commande
    socket.on('order:new', (data) => {
      io.to('kitchen').emit('order:new', data);
      io.to('waiters').emit('order:new', data);
      io.to('admin').emit('order:new', data);
      console.log(`   📋 Nouvelle commande table ${data.tableId}`);
    });

    // Commande modifiée
    socket.on('order:updated', (data) => {
      io.to(`table:${data.tableId}`).emit('order:updated', data);
      io.to('kitchen').emit('order:updated', data);
      io.to('waiters').emit('order:updated', data);
      io.to('admin').emit('order:updated', data);
    });

    // Changement de statut
    socket.on('order:status', (data) => {
      io.to(`table:${data.tableId}`).emit('order:status', data);
      io.to('waiters').emit('order:status', data);
      io.to('kitchen').emit('order:status', data);
      io.to('cashier').emit('order:status', data);
      io.to('admin').emit('order:status', data);
    });

    // Plat prêt (cuisine → serveur)
    socket.on('item:ready', (data) => {
      io.to('waiters').emit('item:ready', data);
      io.to(`table:${data.tableId}`).emit('item:ready', data);
      console.log(`   ✅ Plat prêt — Table ${data.tableId}`);
    });

    // Commande annulée
    socket.on('order:cancelled', (data) => {
      io.to(`table:${data.tableId}`).emit('order:cancelled', data);
      io.to('kitchen').emit('order:cancelled', data);
      io.to('waiters').emit('order:cancelled', data);
      io.to('admin').emit('order:cancelled', data);
    });

    // Commande refusée (cuisine)
    socket.on('order:refused', (data) => {
      io.to(`table:${data.tableId}`).emit('order:refused', data);
      io.to('waiters').emit('order:refused', data);
    });

    // ═══ Événements Tables ═══

    // Appel serveur
    socket.on('table:call', (data) => {
      io.to('waiters').emit('table:call', data);
      console.log(`   🔔 Table ${data.tableId} appelle le serveur`);
    });

    // Demande d'addition
    socket.on('bill:request', (data) => {
      io.to('waiters').emit('bill:request', data);
      io.to('cashier').emit('bill:request', data);
      console.log(`   💰 Table ${data.tableId} demande l'addition`);
    });

    socket.on('disconnect', () => {
      console.log(`🔌 Déconnexion: ${socket.id}`);
    });
  });

  // ─── Lancer le serveur ─────────────────
  httpServer.listen(port, hostname, () => {
    const localIP = getLocalIP();
    console.log('');
    console.log('  ╔══════════════════════════════════════════════════╗');
    console.log('  ║                                                  ║');
    console.log('  ║   🇨🇲  TchopiResto — Commandez, on tchop !       ║');
    console.log('  ║                                                  ║');
    console.log('  ╠══════════════════════════════════════════════════╣');
    console.log(`  ║   Local:   http://localhost:${port}                ║`);
    console.log(`  ║   Réseau:  http://${localIP}:${port}         ║`);
    console.log('  ║                                                  ║');
    console.log('  ║   Les clients scannent le QR Code pour           ║');
    console.log(`  ║   accéder au menu: http://${localIP}:${port}/table/1 ║`);
    console.log('  ║                                                  ║');
    console.log('  ╚══════════════════════════════════════════════════╝');
    console.log('');
  });
});
