import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer } from 'http';
import { Server } from 'socket.io';
import morgan from 'morgan';
import cron from 'node-cron';
import authRoutes from './routes/auth.js';
import profileRoutes from './routes/profile.js';
import jobRoutes from './routes/jobs.js';
import applicationRoutes from './routes/applications.js';
import notificationRoutes from './routes/notifications.js';
import savedJobsRoutes from './routes/savedJobs.js';
import messagesRoutes from './routes/messages.js';
import chatRoutes from './routes/chat.js';
import externalJobsRoutes from './routes/externalJobs.js';
import { aggregateAllJobs } from './services/jobAggregator.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: 'http://localhost:5174',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    credentials: true
  }
});

// Make io accessible to routes
app.set('io', io);

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware - Morgan
app.use(morgan('dev'));

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI)
	.then(() => {
		console.log('✅ MongoDB Connected');
	})
	.catch((err) => {
		console.error('MongoDB connection error:', err);
		process.exit(1);
	});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/saved-jobs', savedJobsRoutes);
app.use('/api/messages', messagesRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/external-jobs', externalJobsRoutes);

// Health check route
app.get('/', (req, res) => {
  res.json({ message: 'Job Project API is running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: err.message || 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

const PORT = process.env.PORT || 5000;

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('✅ Client connected:', socket.id);

  // Join user-specific room
  socket.on('join', (userId) => {
    socket.join(`user_${userId}`);
    console.log(`User ${userId} joined their room`);
  });

  // Join employer-specific room for job updates
  socket.on('joinEmployer', (employerId) => {
    socket.join(`employer_${employerId}`);
    console.log(`Employer ${employerId} joined their room`);
  });

  // Join job-specific room
  socket.on('joinJob', (jobId) => {
    socket.join(`job_${jobId}`);
    console.log(`Joined job room: ${jobId}`);
  });

  socket.on('disconnect', () => {
    console.log('❌ Client disconnected:', socket.id);
  });
});

httpServer.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 Socket.IO server ready for real-time connections`);

  // Schedule job aggregation daily at 6:00 AM
  if (process.env.JOB_AGGREGATION_ENABLED === 'true') {
    cron.schedule('0 6 * * *', async () => {
      console.log('📅 Running scheduled job aggregation...');
      try {
        await aggregateAllJobs();
      } catch (error) {
        console.error('❌ Scheduled aggregation failed:', error);
      }
    });
    console.log('📅 Job aggregation scheduled for 6:00 AM daily');

    // Run initial aggregation on startup (optional, after 30 seconds)
    setTimeout(async () => {
      console.log('🔄 Running initial job aggregation...');
      try {
        await aggregateAllJobs();
      } catch (error) {
        console.error('❌ Initial aggregation failed:', error);
      }
    }, 30000);
  } else {
    console.log('ℹ️ Job aggregation is disabled. Set JOB_AGGREGATION_ENABLED=true to enable.');
  }
});