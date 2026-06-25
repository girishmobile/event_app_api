// server.js
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const connectDB = require("./config/db");

const authRoutes = require('./routes/auth');
const eventRoutes = require('./routes/event.routes');
const usersRoutes = require('./routes/user.routes');
const categoryRoutes = require('./routes/category.routes');
const authMiddleware = require('./middleware/authMiddleware');
const User = require('./models/user');
const app = express();
app.use(express.json());
app.use(cors());

//MongooDB connection

connectDB();

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/category', categoryRoutes);

// Profile API
app.get('/api/profile', authMiddleware, async (req, res) => {
  try {

    const user = await User.findById(req.userId).select('-password');
    if (!user) {
      return res.status(404).json({
        status: false,
        message: "User not found"
      });
    }

    res.json({
      status: true,
      message: "PROFILE",
      user
    });

  } catch (error) {

    res.status(500).json({
      status: false,
      error: error.message
    });

  }
});

const PORT = process.env.PORT || 8080;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`✅ Server running on http://192.168.0.233:${PORT}`);
});
/**
 * 
// // Start server
// //app.listen(PORT, () => {
//   console.log(`✅ Server running on http://localhost:${PORT}`);
// });
 */