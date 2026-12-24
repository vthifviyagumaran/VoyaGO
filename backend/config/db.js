const mongoose = require('mongoose');

// Connects to MongoDB using the MONGO_URI environment variable.
module.exports = async function connectDB() {
  const conn = await mongoose.connect(process.env.MONGO_URI);
  console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
};
