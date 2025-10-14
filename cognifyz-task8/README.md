# Cognifyz Task 8 - Advanced Server-Side: Where Data Meets Intelligence

## Overview

This project demonstrates advanced server-side capabilities, integrating GitHub OAuth, Redis caching, and background job processing. Users can log in with GitHub, view their profile details, and the server handles caching and updates efficiently.

---

## Features

- GitHub OAuth login
- Profile display with avatar, bio, and stats
- Redis caching for faster response and reduced API calls
- Background job for profile updates
- Logout functionality
- Styled to resemble GitHub theme (login and profile pages)

---

## Folder Structure
cognifyz-task8/
│
├─ public/
│ ├─ index.html # Login page
│ ├─ profile.html # Profile page
│ └─ style.css # Shared styles (optional)
│
├─ tasks/
│ └─ profileTasks.js # Background job for updating Redis
│
├─ cache/
│ └─ redisClient.js # Redis client connection
│
├─ server.js # Express server with GitHub OAuth, Redis caching, background tasks
├─ package.json
├─ package-lock.json
└─ .env # Environment variables


---

## Requirements

- Node.js >= 18
- npm
- Redis server

---

## Setup Instructions

1. **Clone the repository:**
```bash
git clone <repo-url>
cd cognifyz-task8

2.Install dependencies:
npm install

3.Configure environment variables:
Copy .env.example to .env and add your GitHub OAuth credentials:
GITHUB_CLIENT_ID=your_client_id
GITHUB_CLIENT_SECRET=your_client_secret
SESSION_SECRET=some_random_secret

4.Start Redis server:
redis-server

5.Start the Node server:
node server.js

6.Open the app in browser:
http://localhost:3000

# How to Use

# Click Continue with GitHub on the login page.

# Authorize the application on GitHub.

# You will be redirected to /profile.html displaying:

# Avatar

# Name / Username

# Bio

# Stats: Repos, Followers, Following

# The profile data is cached in Redis for faster subsequent requests.

# Click Logout to end the session.