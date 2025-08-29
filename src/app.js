import express from 'express';
import cors from 'cors';
import leadRoutes from './routes/leadRoutes.js';
import errorHandler from './middleware/errorHandler.js';
import notFoundHandler from './middleware/notFoundHandler.js';

// Initialize the database connection and schema
import './config/db.js';

const app = express();

// Middleware
// More robust CORS configuration to handle preflight OPTIONS requests from browsers.
// This allows frontend applications to properly communicate with the API.
app.use(cors({
  origin: '*', // WARNING: For development only. In production, restrict this to your frontend's domain.
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Origin', 'X-Requested-With', 'Content-Type', 'Accept', 'Authorization'],
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check route
app.get('/', (req, res) => {
  res.status(200).json({ message: 'Lead Generation API is healthy' });
});

// API Routes
app.use('/api/v1/leads', leadRoutes);

// 404 Not Found Handler
app.use(notFoundHandler);

// Global Error Handler
app.use(errorHandler);

export default app;