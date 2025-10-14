require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const path = require('path');

const User = require('./models/User');
const Item = require('./models/Item');

const app = express();
app.use(express.json());
app.use(cors());

// Serve frontend
app.use(express.static(path.join(__dirname, 'public')));

// Config
const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/task6db';
const JWT_SECRET = process.env.JWT_SECRET || 'secretKey';

// Connect MongoDB
mongoose.connect(MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('Connected to MongoDB'))
.catch(err => { console.error('MongoDB connection error:', err); process.exit(1); });

// ---------------- Middleware ----------------
function auth(req, res, next) {
  const authHeader = req.header('Authorization');
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;
  if (!token) return res.status(401).json({ error: 'Access denied. No token provided.' });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.id;
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token.' });
  }
}

// ---------------- Auth Routes ----------------
app.post('/register', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ error: 'Username and password required.' });

    const existing = await User.findOne({ username });
    if (existing) return res.status(400).json({ error: 'Username already exists.' });

    const user = new User({ username, password });
    await user.save();
    return res.status(201).json({ message: 'User registered successfully.' });
  } catch { return res.status(500).json({ error: 'Server error.' }); }
});

app.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ error: 'Username and password required.' });

    const user = await User.findOne({ username });
    if (!user) return res.status(400).json({ error: 'Invalid credentials.' });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(400).json({ error: 'Invalid credentials.' });

    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '2h' });
    return res.json({ token });
  } catch { return res.status(500).json({ error: 'Server error.' }); }
});

// ---------------- Item CRUD ----------------
app.get('/api/items', auth, async (req, res) => {
  try {
    const items = await Item.find({ userId: req.userId }).sort({ createdAt: -1 });
    return res.json(items);
  } catch { return res.status(500).json({ error: 'Server error.' }); }
});

app.post('/api/items', auth, async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name) return res.status(400).json({ error: 'Name is required.' });

    const item = new Item({ name, description, userId: req.userId });
    await item.save();
    return res.status(201).json(item);
  } catch { return res.status(500).json({ error: 'Server error.' }); }
});

app.put('/api/items/:id', auth, async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ error: 'Item not found.' });
    if (item.userId.toString() !== req.userId) return res.status(403).json({ error: 'Not authorized.' });

    const { name, description } = req.body;
    item.name = name ?? item.name;
    item.description = description ?? item.description;
    await item.save();
    return res.json(item);
  } catch { return res.status(500).json({ error: 'Server error.' }); }
});

app.delete('/api/items/:id', auth, async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ error: 'Item not found.' });
    if (item.userId.toString() !== req.userId) return res.status(403).json({ error: 'Not authorized.' });

    await item.remove();
    return res.json({ message: 'Item deleted successfully.' });
  } catch { return res.status(500).json({ error: 'Server error.' }); }
});

// Serve index.html for frontend
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ---------------- Start server ----------------
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
