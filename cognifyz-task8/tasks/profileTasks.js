const Queue = require('bull');
const axios = require('axios');
const redis = require('../cache/redisClient');

const redisUrl = process.env.REDIS_URL || 'redis://127.0.0.1:6379';
const profileQueue = new Queue('profileUpdate', redisUrl);

// Process background task
profileQueue.process(async (job) => {
  const username = job.data.username;
  console.log(`Running background task: updating profile for ${username}`);

  try {
    const res = await axios.get(`https://api.github.com/users/${username}`);
    const profile = res.data;

    // Cache in Redis for 1 hour
    await redis.set(`github:${username}`, JSON.stringify(profile), 'EX', 3600);

    console.log(`Profile for ${username} updated in Redis`);
    return profile;
  } catch (err) {
    console.error('Background task error:', err);
    throw err;
  }
});

// Optional: repeated job every hour
profileQueue.add(
  { username: 'sameerpathan' }, // replace with your username
  { repeat: { cron: '0 * * * *' } } // every hour
);

module.exports = profileQueue;
