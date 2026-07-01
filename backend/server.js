require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const path = require('path');
const fs = require('fs');

const authRoutes = require('./routes/authRoutes');
const videoRoutes = require('./routes/videoRoutes');
const recoveryRoutes = require('./routes/recoveryRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const progressRoutes = require('./routes/progressRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const authMiddleware = require('./middleware/auth');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 5000;
const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:3000,http://localhost:3001,http://localhost:5173,http://127.0.0.1:3000,http://127.0.0.1:3001,http://127.0.0.1:5173').split(',');

app.use(cors({
  origin: allowedOrigins,
  credentials: true,
}));
app.use(express.json());
app.use(morgan('dev'));

const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use('/uploads', express.static(uploadsDir));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'sports-coaching-backend' });
});

app.get('/api/docs', (req, res) => {
  const docsPath = path.join(__dirname, 'docs', 'api-docs.md');
  if (!fs.existsSync(docsPath)) {
    return res.status(404).json({ message: 'Documentation not found.' });
  }

  res.type('text/plain').send(fs.readFileSync(docsPath, 'utf8'));
});

app.use('/api/auth', authRoutes);
app.use('/api/videos', authMiddleware, videoRoutes);
app.use('/api/analysis', authMiddleware, videoRoutes);
app.use('/api/recovery', authMiddleware, recoveryRoutes);
app.use('/api/dashboard', authMiddleware, dashboardRoutes);
app.use('/api/progress', authMiddleware, progressRoutes);
app.use('/api/notifications', authMiddleware, notificationRoutes);

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found.' });
});

app.use(errorHandler);

const connectToDatabase = async () => {
  const localUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/sports-coach';

  try {
    await mongoose.connect(localUri);
    console.log(`MongoDB connected successfully at ${localUri}`);
    return;
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);

    if (process.env.MONGO_URI) {
      console.warn('Unable to connect using MONGO_URI. Falling back to in-memory MongoDB for development only.');
    } else {
      console.warn('No local MongoDB found. Falling back to in-memory MongoDB for development only. Install MongoDB or set MONGO_URI for persistence.');
    }
  }

  try {
    const mongoServer = await MongoMemoryServer.create();
    const mongoUri = mongoServer.getUri();
    await mongoose.connect(mongoUri);
    console.log(`MongoDB connected successfully using in-memory server at ${mongoUri}`);
  } catch (error) {
    console.error('In-memory MongoDB connection failed:', error.message);
    console.warn('Continuing without a database connection. Install MongoDB and set MONGO_URI to enable persistence.');
  }
};

connectToDatabase();

app.listen(PORT, () => {
  console.log(`Server ready on http://localhost:${PORT}`);
});
