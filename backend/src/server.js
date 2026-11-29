import mongoose from 'mongoose';
import app from './app.js';
import { connectDB } from './config/db.js';
import { env, hasCloudinary, hasGemini } from './config/env.js';

let server;

const startServer = async () => {
  try {
    await connectDB();

    server = app.listen(env.PORT, () => {
      console.log(`LearnSphere AI API running on http://localhost:${env.PORT} (${env.NODE_ENV})`);
      console.log(
        `Integrations -> Gemini: ${hasGemini ? 'LIVE' : 'DEMO FALLBACK'} | Storage: ${
          hasCloudinary ? 'CLOUDINARY' : 'LOCAL /uploads'
        }`
      );
    });
  } catch (err) {
    console.error('Failed to start LearnSphere AI server:', err);
    process.exit(1);
  }
};

const shutdown = async (signal) => {
  console.log(`\n${signal} received. Shutting down gracefully...`);
  if (server) {
    server.close(async () => {
      await mongoose.connection.close();
      console.log('HTTP server and MongoDB connection closed.');
      process.exit(0);
    });
  } else {
    process.exit(0);
  }
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

startServer();
