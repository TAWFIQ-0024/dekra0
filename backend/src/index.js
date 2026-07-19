const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();

app.use(cors({
  origin: [
    process.env.FRONTEND_URL || 'http://localhost:3000',
    'http://localhost:3000',
    'http://localhost:5173'
  ],
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

app.get('/', (req, res) => {
  res.json({
    message: 'DEKRA API — Gestion Réservation Contrôle Technique',
    version: '1.0.0',
    status: 'online'
  });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'DEKRA API is running', timestamp: new Date() });
});

try { app.use('/api/auth', require('./routes/auth.routes')); console.log('✓ /api/auth'); } catch (e) { console.error('✗ auth:', e.message); }
try { app.use('/api/clients', require('./routes/client.routes')); console.log('✓ /api/clients'); } catch (e) { console.error('✗ clients:', e.message); }
try { app.use('/api/vehicules', require('./routes/vehicule.routes')); console.log('✓ /api/vehicules'); } catch (e) { console.error('✗ vehicules:', e.message); }
try { app.use('/api/reservations', require('./routes/reservation.routes')); console.log('✓ /api/reservations'); } catch (e) { console.error('✗ reservations:', e.message); }
try { app.use('/api/controles', require('./routes/controle.routes')); console.log('✓ /api/controles'); } catch (e) { console.error('✗ controles:', e.message); }
try { app.use('/api/admin', require('./routes/admin.routes')); console.log('✓ /api/admin'); } catch (e) { console.error('✗ admin:', e.message); }


app.use((req, res) => {
  res.status(404).json({ message: 'Route non trouvée', path: req.path });
});

app.use((err, req, res, next) => {
  console.error('[ERROR]', err.message);
  res.status(500).json({
    message: 'Erreur interne',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 DEKRA Backend running on port ${PORT}`);
  console.log(`📊 ENV: ${process.env.NODE_ENV || 'development'}`);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`❌ Port ${PORT} is already in use!`);
    console.error(`   → Another backend instance is still running.`);
    console.error(`   → Run this to free it: npx kill-port ${PORT}`);
    console.error(`   → Or close the other terminal running the backend.`);
  } else {
    console.error('❌ Server error:', err.message);
  }
  process.exit(1);
});

// Graceful shutdown to free the port on nodemon restarts
const gracefulShutdown = (signal) => {
  console.log(`\n🛑 Received ${signal}, shutting down gracefully...`);
  server.close(() => {
    console.log('✅ HTTP server closed, port freed.');
    process.exit(0);
  });
};

process.on('SIGINT', () => gracefulShutdown('SIGINT'));
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGUSR2', () => gracefulShutdown('SIGUSR2'));
