
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? ['https://yourdomain.com'] // Replace with your production domain
    : ['http://localhost:5173', 'http://127.0.0.1:5173', 'capacitor://localhost'], // Allow Vite dev server and Capacitor
  credentials: true
}));
app.use(express.json({ limit: '10mb' })); // Allow larger payloads for images
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// MongoDB Connection Logic
// Use 127.0.0.1 instead of localhost to avoid IPv6 issues
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/village_connect';

console.log('⏳ Attempting to connect to MongoDB at:', MONGODB_URI);

mongoose.connect(MONGODB_URI)
  .then(async () => {
    console.log('✅ Village Hub successfully connected to MongoDB');
    
    // ENSURE DATABASE APPEARS IN COMPASS
    // Compass won't show the DB until a collection exists with at least one document.
    const collections = await mongoose.connection.db.listCollections().toArray();
    if (collections.length === 0) {
      console.log('📦 Initializing fresh database for Compass visibility...');
      await mongoose.connection.db.collection('system_logs').insertOne({
        event: 'database_initialized',
        timestamp: new Date(),
        message: 'Village Connect Backend Started'
      });
      console.log('✨ Database "village_connect" should now be visible in MongoDB Compass.');
    }

    // Seed sample data
    await seedSampleData();
  })
  .catch(err => {
    console.error('❌ MongoDB Connection Error!');
    console.error('1. Ensure MongoDB Community Server is installed.');
    console.error('2. Ensure the "MongoDB Action" or service is running.');
    console.error('Details:', err.message);
  });

// --- Database Schemas ---

const UserSchema = new mongoose.Schema({
  phone: { type: String, required: true, unique: true },
  name: String,
  village: String,
  role: { type: String, enum: ['user', 'provider'], default: 'user' },
  kycStatus: { type: String, enum: ['none', 'pending', 'verified'], default: 'none' },
  balance: { type: Number, default: 250 },
  avatar: String,
  createdAt: { type: Date, default: Date.now }
});

const MandiSchema = new mongoose.Schema({
  sellerId: String,
  sellerName: String,
  cropName: { type: String, required: true },
  category: { type: String, enum: ['Grains', 'Fruits', 'Vegetables', 'Other'], default: 'Grains' },
  price: { type: Number, required: true },
  quantity: String,
  image: String,
  location: String,
  status: { type: String, enum: ['active', 'sold'], default: 'active' },
  type: { type: String, enum: ['fixed', 'auction'], default: 'fixed' },
  endTime: Date,
  bidsCount: { type: Number, default: 0 },
  bidHistory: [{
    bidderName: String,
    amount: Number,
    timestamp: { type: Date, default: Date.now },
    isUser: Boolean
  }],
  createdAt: { type: Date, default: Date.now }
});

const TransactionSchema = new mongoose.Schema({
  userId: String,
  type: { type: String, enum: ['credit', 'debit'] },
  amount: Number,
  description: String,
  date: { type: Date, default: Date.now }
});

const BookingSchema = new mongoose.Schema({
  customerId: String,
  customerName: String,
  providerId: String,
  providerName: String,
  category: String,
  status: { type: String, enum: ['Pending', 'Accepted', 'In Progress', 'Completed', 'Cancelled'], default: 'Pending' },
  amount: Number,
  pickup: String,
  drop: String,
  paymentMethod: String,
  date: { type: Date, default: Date.now }
});

const ProviderSchema = new mongoose.Schema({
  phone: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  category: { type: String, enum: ['transport', 'worker', 'medical'], required: true },
  subcategory: String, // e.g., 'tractor', 'electrician', 'hospital'
  rating: { type: Number, default: 0 },
  ratingCount: { type: Number, default: 0 },
  experience: { type: Number, default: 0 },
  jobsCompleted: { type: Number, default: 0 },
  bio: String,
  price: String,
  priceValue: { type: Number, default: 0 },
  vehicleType: String,
  workerType: String,
  medicalType: String,
  capacity: String,
  isAvailable: { type: Boolean, default: true },
  verified: { type: Boolean, default: false },
  coordinates: {
    lat: Number,
    lng: Number
  },
  address: String,
  avatar: String,
  createdAt: { type: Date, default: Date.now }
});

const ChatSchema = new mongoose.Schema({
  threadId: { type: String, required: true },
  senderId: String,
  senderName: String,
  message: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  type: { type: String, enum: ['text', 'image', 'location'], default: 'text' },
  metadata: mongoose.Schema.Types.Mixed
});

const NotificationSchema = new mongoose.Schema({
  userId: String,
  type: { type: String, enum: ['mandi', 'service', 'reward', 'emergency', 'system'], default: 'system' },
  title: String,
  message: String,
  actionPath: String,
  isRead: { type: Boolean, default: false },
  timestamp: { type: Date, default: Date.now }
});

const EmergencySchema = new mongoose.Schema({
  requesterId: String,
  requesterName: String,
  type: { type: String, enum: ['fire', 'medical', 'accident', 'crime'], required: true },
  status: { type: String, enum: ['Pending', 'Dispatched', 'Arriving', 'Resolved'], default: 'Pending' },
  location: {
    lat: Number,
    lng: Number
  },
  description: String,
  responderId: String,
  responderName: String,
  timestamp: { type: Date, default: Date.now },
  resolvedAt: Date
});

const KycSchema = new mongoose.Schema({
  userId: String,
  documentType: { type: String, enum: ['aadhar', 'pan', 'voter_id', 'driving_license'], required: true },
  documentNumber: String,
  frontImage: String, // base64 or URL
  backImage: String,
  selfieImage: String,
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  submittedAt: { type: Date, default: Date.now },
  reviewedAt: Date,
  reviewerNotes: String
});

const EducationSchema = new mongoose.Schema({
  title: { type: String, required: true },
  category: { type: String, enum: ['farming', 'health', 'education', 'business'], default: 'farming' },
  content: String,
  videoUrl: String,
  duration: Number, // in minutes
  difficulty: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
  tags: [String],
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', UserSchema);
const Mandi = mongoose.model('Mandi', MandiSchema);
const Transaction = mongoose.model('Transaction', TransactionSchema);
const Booking = mongoose.model('Booking', BookingSchema);
const Provider = mongoose.model('Provider', ProviderSchema);
const Chat = mongoose.model('Chat', ChatSchema);
const Notification = mongoose.model('Notification', NotificationSchema);
const Emergency = mongoose.model('Emergency', EmergencySchema);
const Kyc = mongoose.model('Kyc', KycSchema);
const Education = mongoose.model('Education', EducationSchema);

// --- Sample Data Seeding ---
async function seedSampleData() {
  try {
    // Seed providers if none exist
    const providerCount = await Provider.countDocuments();
    if (providerCount === 0) {
      console.log('🌱 Seeding sample service providers...');
      const sampleProviders = [
        {
          phone: '9876543210',
          name: 'Rajesh Kumar',
          category: 'transport',
          subcategory: 'pickup',
          rating: 4.8,
          ratingCount: 124,
          experience: 8,
          jobsCompleted: 450,
          bio: 'Reliable pickup and drop service for crops and heavy goods.',
          price: '₹20/km',
          priceValue: 20,
          vehicleType: 'pickup',
          capacity: '1.5 Tons',
          isAvailable: true,
          verified: true,
          coordinates: { lat: 28.6139, lng: 77.2090 },
          address: 'Delhi NCR'
        },
        {
          phone: '9876543211',
          name: 'Priya Sharma',
          category: 'worker',
          subcategory: 'electrician',
          rating: 4.9,
          ratingCount: 89,
          experience: 5,
          jobsCompleted: 234,
          bio: 'Certified electrician with 5+ years experience.',
          price: '₹300/visit',
          priceValue: 300,
          workerType: 'electrician',
          isAvailable: true,
          verified: true,
          coordinates: { lat: 28.7041, lng: 77.1025 },
          address: 'Gurgaon'
        },
        {
          phone: '9876543212',
          name: 'Dr. Amit Singh',
          category: 'medical',
          subcategory: 'clinic',
          rating: 4.7,
          ratingCount: 156,
          experience: 12,
          jobsCompleted: 1200,
          bio: 'General physician available for consultations.',
          price: '₹200/consultation',
          priceValue: 200,
          medicalType: 'doctor',
          isAvailable: true,
          verified: true,
          coordinates: { lat: 28.4595, lng: 77.0266 },
          address: 'Noida'
        }
      ];
      
      await Provider.insertMany(sampleProviders);
      console.log('✅ Sample providers added');
    }

    // Seed educational content if none exists
    const educationCount = await Education.countDocuments();
    if (educationCount === 0) {
      console.log('📚 Seeding educational content...');
      const sampleEducation = [
        {
          title: 'Organic Farming 101',
          category: 'farming',
          content: 'Learn the basics of organic farming including soil preparation, seed selection, and natural pest control methods.',
          duration: 12,
          difficulty: 'beginner',
          tags: ['organic', 'basics', 'soil', 'seeds']
        },
        {
          title: 'Modern Irrigation Techniques',
          category: 'farming',
          content: 'Discover efficient irrigation methods like drip irrigation and sprinkler systems to conserve water.',
          duration: 8,
          difficulty: 'intermediate',
          tags: ['irrigation', 'water', 'efficiency']
        },
        {
          title: 'Pest Management Without Chemicals',
          category: 'farming',
          content: 'Natural methods to control pests including companion planting, beneficial insects, and organic sprays.',
          duration: 15,
          difficulty: 'intermediate',
          tags: ['pests', 'organic', 'natural']
        },
        {
          title: 'Basic Health & Hygiene',
          category: 'health',
          content: 'Essential health practices for rural communities including sanitation, nutrition, and disease prevention.',
          duration: 10,
          difficulty: 'beginner',
          tags: ['health', 'hygiene', 'nutrition']
        }
      ];
      
      await Education.insertMany(sampleEducation);
      console.log('✅ Educational content added');
    }
  } catch (err) {
    console.error('❌ Error seeding sample data:', err.message);
  }
}

// --- API Routes ---

app.get('/api/ping', (req, res) => {
  res.json({ 
    status: 'online', 
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    time: new Date() 
  });
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { phone } = req.body;
    let user = await User.findOne({ phone });
    if (!user) {
      user = new User({ phone });
      await user.save();
      console.log(`👤 New User in DB: ${phone}`);
    }
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: 'DB Auth failed' });
  }
});

app.patch('/api/user/:phone', async (req, res) => {
  try {
    const user = await User.findOneAndUpdate(
      { phone: req.params.phone },
      { $set: req.body },
      { new: true }
    );
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: 'DB Update failed' });
  }
});

app.get('/api/mandi', async (req, res) => {
  try {
    const listings = await Mandi.find({ status: 'active' }).sort({ createdAt: -1 });
    res.json(listings);
  } catch (err) {
    res.status(500).json({ error: 'DB Fetch failed' });
  }
});

app.post('/api/mandi/listing', async (req, res) => {
  try {
    const listing = new Mandi(req.body);
    await listing.save();
    console.log(`🌾 New Mandi Listing: ${listing.cropName}`);
    res.json(listing);
  } catch (err) {
    res.status(500).json({ error: 'DB Save failed' });
  }
});

app.post('/api/wallet/:phone/transaction', async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const { amount, type, description } = req.body;
    const phone = req.params.phone;
    const user = await User.findOne({ phone }).session(session);
    
    if (!user) throw new Error('User not found');
    if (type === 'debit' && user.balance < amount) throw new Error('Insufficient funds');

    user.balance += (type === 'credit' ? amount : -amount);
    await user.save({ session });
    
    const transaction = new Transaction({ userId: phone, type, amount, description });
    await transaction.save({ session });
    
    await session.commitTransaction();
    res.json({ newBalance: user.balance });
  } catch (err) {
    await session.abortTransaction();
    res.status(400).json({ error: err.message });
  } finally {
    session.endSession();
  }
});

app.post('/api/bookings', async (req, res) => {
  try {
    const booking = new Booking(req.body);
    await booking.save();
    res.json(booking);
  } catch (err) {
    res.status(500).json({ error: 'DB Booking failed' });
  }
});

app.get('/api/bookings/user/:phone', async (req, res) => {
  try {
    const bookings = await Booking.find({ customerId: req.params.phone }).sort({ date: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: 'DB Fetch failed' });
  }
});

app.get('/api/bookings/provider/:phone', async (req, res) => {
  try {
    const bookings = await Booking.find({ providerId: req.params.phone }).sort({ date: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: 'DB Fetch failed' });
  }
});

app.patch('/api/bookings/:id/status', async (req, res) => {
  try {
    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { $set: { status: req.body.status } },
      { new: true }
    );
    res.json(booking);
  } catch (err) {
    res.status(500).json({ error: 'DB Status update failed' });
  }
});

// --- Provider Management ---
app.post('/api/providers', async (req, res) => {
  try {
    const provider = new Provider(req.body);
    await provider.save();
    console.log(`👷 New Service Provider: ${provider.name}`);
    res.json(provider);
  } catch (err) {
    res.status(500).json({ error: 'DB Provider save failed' });
  }
});

app.get('/api/providers', async (req, res) => {
  try {
    const { category, lat, lng, radius = 10 } = req.query;
    let query = {};
    
    if (category) query.category = category;
    
    // If location provided, filter by distance
    if (lat && lng) {
      // Simple distance filter (in km)
      const providers = await Provider.find(query);
      const filtered = providers.filter(p => {
        if (!p.coordinates) return false;
        const distance = Math.sqrt(
          Math.pow(p.coordinates.lat - parseFloat(lat), 2) + 
          Math.pow(p.coordinates.lng - parseFloat(lng), 2)
        ) * 111; // rough km conversion
        return distance <= parseFloat(radius);
      });
      res.json(filtered);
    } else {
      const providers = await Provider.find(query);
      res.json(providers);
    }
  } catch (err) {
    res.status(500).json({ error: 'DB Providers fetch failed' });
  }
});

app.get('/api/providers/:phone', async (req, res) => {
  try {
    const provider = await Provider.findOne({ phone: req.params.phone });
    res.json(provider);
  } catch (err) {
    res.status(500).json({ error: 'DB Provider fetch failed' });
  }
});

app.patch('/api/providers/:phone', async (req, res) => {
  try {
    const provider = await Provider.findOneAndUpdate(
      { phone: req.params.phone },
      { $set: req.body },
      { new: true }
    );
    res.json(provider);
  } catch (err) {
    res.status(500).json({ error: 'DB Provider update failed' });
  }
});

// --- Chat System ---
app.post('/api/chat/messages', async (req, res) => {
  try {
    const message = new Chat(req.body);
    await message.save();
    res.json(message);
  } catch (err) {
    res.status(500).json({ error: 'DB Message save failed' });
  }
});

app.get('/api/chat/messages/:threadId', async (req, res) => {
  try {
    const messages = await Chat.find({ threadId: req.params.threadId })
      .sort({ timestamp: 1 })
      .limit(100);
    res.json(messages);
  } catch (err) {
    res.status(500).json({ error: 'DB Messages fetch failed' });
  }
});

// --- Notifications ---
app.post('/api/notifications', async (req, res) => {
  try {
    const notification = new Notification(req.body);
    await notification.save();
    res.json(notification);
  } catch (err) {
    res.status(500).json({ error: 'DB Notification save failed' });
  }
});

app.get('/api/notifications/:userId', async (req, res) => {
  try {
    const notifications = await Notification.find({ userId: req.params.userId })
      .sort({ timestamp: -1 })
      .limit(50);
    res.json(notifications);
  } catch (err) {
    res.status(500).json({ error: 'DB Notifications fetch failed' });
  }
});

app.patch('/api/notifications/:id/read', async (req, res) => {
  try {
    const notification = await Notification.findByIdAndUpdate(
      req.params.id,
      { $set: { isRead: true } },
      { new: true }
    );
    res.json(notification);
  } catch (err) {
    res.status(500).json({ error: 'DB Notification update failed' });
  }
});

// --- Emergency Services ---
app.post('/api/emergency', async (req, res) => {
  try {
    const emergency = new Emergency(req.body);
    await emergency.save();
    
    // Create notification for emergency responders
    const notification = new Notification({
      userId: 'emergency_team',
      type: 'emergency',
      title: 'Emergency Alert',
      message: `${emergency.type.toUpperCase()} emergency reported by ${emergency.requesterName}`,
      actionPath: `/emergency/${emergency._id}`
    });
    await notification.save();
    
    res.json(emergency);
  } catch (err) {
    res.status(500).json({ error: 'DB Emergency save failed' });
  }
});

app.get('/api/emergency/:id', async (req, res) => {
  try {
    const emergency = await Emergency.findById(req.params.id);
    res.json(emergency);
  } catch (err) {
    res.status(500).json({ error: 'DB Emergency fetch failed' });
  }
});

app.patch('/api/emergency/:id', async (req, res) => {
  try {
    const emergency = await Emergency.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    );
    res.json(emergency);
  } catch (err) {
    res.status(500).json({ error: 'DB Emergency update failed' });
  }
});

app.get('/api/emergency/active', async (req, res) => {
  try {
    const emergencies = await Emergency.find({ 
      status: { $in: ['Pending', 'Dispatched', 'Arriving'] }
    }).sort({ timestamp: -1 });
    res.json(emergencies);
  } catch (err) {
    res.status(500).json({ error: 'DB Active emergencies fetch failed' });
  }
});

// --- KYC Management ---
app.post('/api/kyc', async (req, res) => {
  try {
    const kyc = new Kyc(req.body);
    await kyc.save();
    
    // Update user KYC status
    await User.findOneAndUpdate(
      { phone: kyc.userId },
      { $set: { kycStatus: 'pending' } }
    );
    
    res.json(kyc);
  } catch (err) {
    res.status(500).json({ error: 'DB KYC save failed' });
  }
});

app.get('/api/kyc/:userId', async (req, res) => {
  try {
    const kyc = await Kyc.findOne({ userId: req.params.userId });
    res.json(kyc);
  } catch (err) {
    res.status(500).json({ error: 'DB KYC fetch failed' });
  }
});

app.patch('/api/kyc/:id', async (req, res) => {
  try {
    const kyc = await Kyc.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    );
    
    // Update user KYC status if approved/rejected
    if (kyc.status !== 'pending') {
      await User.findOneAndUpdate(
        { phone: kyc.userId },
        { $set: { kycStatus: kyc.status } }
      );
    }
    
    res.json(kyc);
  } catch (err) {
    res.status(500).json({ error: 'DB KYC update failed' });
  }
});

// --- Educational Content ---
app.post('/api/education', async (req, res) => {
  try {
    const content = new Education(req.body);
    await content.save();
    res.json(content);
  } catch (err) {
    res.status(500).json({ error: 'DB Education save failed' });
  }
});

app.get('/api/education', async (req, res) => {
  try {
    const { category, difficulty } = req.query;
    let query = {};
    
    if (category) query.category = category;
    if (difficulty) query.difficulty = difficulty;
    
    const content = await Education.find(query).sort({ createdAt: -1 });
    res.json(content);
  } catch (err) {
    res.status(500).json({ error: 'DB Education fetch failed' });
  }
});

app.get('/api/education/:id', async (req, res) => {
  try {
    const content = await Education.findById(req.params.id);
    res.json(content);
  } catch (err) {
    res.status(500).json({ error: 'DB Education fetch failed' });
  }
});

// --- Weather Caching ---
app.post('/api/weather', async (req, res) => {
  try {
    // Simple weather cache - in production you'd use a proper cache
    const { lat, lng, data } = req.body;
    // For now, just return success - frontend handles external API
    res.json({ cached: true, lat, lng });
  } catch (err) {
    res.status(500).json({ error: 'Weather cache failed' });
  }
});

// Start Server on 0.0.0.0 to allow network-wide access
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Village Connect Backend active at http://127.0.0.1:${PORT}`);
  console.log(`🌐 API Documentation: http://127.0.0.1:${PORT}/api/ping`);
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ 
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  });
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('🛑 Shutting down gracefully...');
  await mongoose.connection.close();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('🛑 Shutting down gracefully...');
  await mongoose.connection.close();
  process.exit(0);
});
