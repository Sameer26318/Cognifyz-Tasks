require('dotenv').config();
const express = require('express');
const session = require('express-session');
const morgan = require('morgan');
const bodyParser = require('body-parser');
const axios = require('axios');
const path = require('path');
const profileQueue = require('./tasks/profileTasks'); // Background job
const redis = require('./cache/redisClient');         // Redis cache

const app = express();
const PORT = process.env.PORT || 3000;

// ------------------ MIDDLEWARE ------------------

// Logging every request
app.use(morgan('dev'));

// Body parsing
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Session management
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: true
}));

// Custom middleware: timestamp + method + URL
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Serve static frontend files
app.use(express.static(path.join(__dirname, 'public')));

// ------------------ ROUTES ------------------

// Home page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ------------------ GITHUB OAUTH ------------------

// Start GitHub OAuth login
app.get('/auth/github', (req, res) => {
  const clientId = process.env.GITHUB_CLIENT_ID;
  const redirectUri = 'http://localhost:3000/auth/github/callback';
  const scope = 'read:user'; // Add any extra scopes if needed

  const githubAuthUrl = `https://github.com/login/oauth/authorize?client_id=${clientId}&redirect_uri=${redirectUri}&scope=${scope}`;

  res.redirect(githubAuthUrl);
});

// GitHub OAuth callback
app.get('/auth/github/callback', async (req, res) => {
  const code = req.query.code;
  if (!code) return res.redirect('/');

  try {
    // Exchange code for access token
    const tokenRes = await axios.post(
      'https://github.com/login/oauth/access_token',
      {
        client_id: process.env.GITHUB_CLIENT_ID,
        client_secret: process.env.GITHUB_CLIENT_SECRET,
        code
      },
      { headers: { Accept: 'application/json' } }
    );

    const accessToken = tokenRes.data.access_token;
    req.session.accessToken = accessToken;

    // Fetch user profile from GitHub
    const profileRes = await axios.get('https://api.github.com/user', {
      headers: { Authorization: `token ${accessToken}` }
    });

    req.session.user = profileRes.data;

    // Add background job to update profile in Redis
    profileQueue.add({ username: profileRes.data.login });

    res.redirect('/profile.html');
  } catch (err) {
    console.error(err);
    res.send('Authentication failed');
  }
});

// Logout route
app.get('/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/');
});

// ------------------ API ROUTES ------------------

// Get user profile with Redis caching
app.get('/api/profile', async (req, res) => {
  if (!req.session.user) return res.status(401).json({ error: 'Not logged in' });

  const username = req.session.user.login;
  const cacheKey = `github:${username}`;

  try {
    // Check Redis cache
    const cachedProfile = await redis.get(cacheKey);
    if (cachedProfile) {
      console.log('Serving profile from Redis cache');
      return res.json(JSON.parse(cachedProfile));
    }

    // Fetch from GitHub API
    const response = await axios.get(`https://api.github.com/users/${username}`);
    const profileData = response.data;

    // Cache in Redis for 1 hour
    await redis.set(cacheKey, JSON.stringify(profileData), 'EX', 3600);

    console.log('Profile fetched from GitHub and cached');
    res.json(profileData);
  } catch (err) {
    console.error('Error fetching profile:', err);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
