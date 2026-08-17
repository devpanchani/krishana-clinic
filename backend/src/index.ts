import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

// Load environment variables first
dotenv.config();

import authRoutes from './routes/authRoutes';
import patientRoutes from './routes/patientRoutes';
import productRoutes from './routes/productRoutes';
import orderRoutes from './routes/orderRoutes';
import appointmentRoutes from './routes/appointmentRoutes';
import doctorRoutes from './routes/doctorRoutes';
import recommendationRoutes from './routes/recommendationRoutes';
import analyticsRoutes from './routes/analyticsRoutes';
import leadRoutes from './routes/leadRoutes';
import quizRoutes from './routes/quizRoutes';
import { initializeAllCronJobs } from './services/reminderService';

const app = express();
const PORT = process.env.PORT || 5000;

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    message: 'Krishna Ayurved API is running 🌿',
    timestamp: new Date().toISOString(),
  });
});

// ─── Routes ──────────────────────────────────────────────────────────────────
app.use('/api/auth',            authRoutes);           // Task 1.1 ✅
app.use('/api/patients',        patientRoutes);        // Task 1.4 ✅
app.use('/api/products',        productRoutes);        // Task 1.5 ✅
app.use('/api/orders',          orderRoutes);          // Task 1.6 + 3.3 ✅
app.use('/api/appointments',    appointmentRoutes);    // Task 2.1 ✅
app.use('/api/doctor',          doctorRoutes);         // Task 3.1 + 3.2 ✅
app.use('/api/recommendations', recommendationRoutes); // Task 3.5 ✅
app.use('/api/analytics',       analyticsRoutes);      // Task 3.6 ✅
app.use('/api/leads',           leadRoutes);
app.use('/api/quiz',            quizRoutes);            // Task 5.1 ✅

// ─── Global Error Handler ─────────────────────────────────────────────────────
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('❌ Unhandled error:', err.message);
  res.status(500).json({
    success: false,
    error: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error',
  });
});

// ─── 404 Handler ──────────────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ success: false, error: 'Route not found' });
});

// ─── Start Server ─────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🌿 Krishna Ayurved API running on http://localhost:${PORT}`);
  console.log(`📋 Health check: http://localhost:${PORT}/api/health\n`);

  // Initialize all cron jobs (Task 2.4 ✅)
  initializeAllCronJobs();
});

export default app;
