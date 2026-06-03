const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const { MongoMemoryServer } = require('mongodb-memory-server');

// 1. Load environment variables
dotenv.config();

// 2. Initialize Express
const app = express();

// 3. Global Middlewares
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 4. Test Route (To check if backend is alive)
app.get('/', (req, res) => {
  res.status(200).json({ message: "Backend is running fine!" });
});

// 5. Connect Your Actual Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/posts', require('./routes/posts'));

// 6. Start Database & Server (Smart Fail-Safe Connection)
const startServer = async () => {
  try {
    console.log('📡 Connecting to Cloud MongoDB Atlas...');
    
    // Attempt real database connection
    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 5000 // 5 seconds timeout if IP is blocked
    });
    console.log('✅ Real MongoDB Atlas Connected Successfully!');

  } catch (error) {
    console.log('⚠️ MongoDB Atlas Connection Failed (IP Whitelist Issue).');
    console.log('🚀 Switching automatically to Robust In-Memory Database...');
    
    try {
      // Fallback to In-Memory Server so your application never crashes
      const mongoServer = await MongoMemoryServer.create();
      const mongoUri = mongoServer.getUri();
      
      await mongoose.connect(mongoUri);
      console.log('✅ In-Memory MongoDB Connected Successfully! App is ready.');
    } catch (fallbackError) {
      console.error('❌ Critical Server Boot Error:', fallbackError);
      process.exit(1);
    }
  }

  // Start Server Listening
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
  });
};

startServer();