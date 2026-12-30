require('dotenv').config({ quiet: true });
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

// Fail early if required configuration is missing.
for (const key of ['MONGO_URI', 'JWT_SECRET']) {
  if (!process.env[key]) {
    console.error(`Missing ${key}. Copy .env.example to .env and set it.`);
    process.exit(1);
  }
}

const app = express();
// Only the three frontends listed in CLIENT_URLS may call the API from a browser.
app.use(cors({ origin: (process.env.CLIENT_URLS || '').split(',') }));
app.use(express.json());
// Serves uploaded car images.
app.use('/uploads', express.static(require('path').join(__dirname, 'uploads')));

app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'VoyaGo API' }));

const routes = {
  auth: 'auth', users: 'user', destinations: 'destination', packages: 'package', hotels: 'hotel',
  transports: 'transport', cars: 'car', 'travel-bookings': 'travelBooking', 'package-bookings': 'packageBooking',
  'car-rentals': 'carRental', enquiries: 'enquiry',
};
for (const [path, file] of Object.entries(routes)) {
  app.use(`/api/${path}`, require(`./routes/${file}Routes`));
}

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
connectDB()
  .then(() => app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`)))
  .catch((err) => {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  });