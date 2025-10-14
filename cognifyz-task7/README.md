# Task 7: Advanced API Usage & External API Integration

## Project Overview
This project demonstrates **secure OAuth 2.0 authentication** and **external API integration** using the GitHub REST API. Users can log in using their GitHub account, and their profile information is displayed in a clean, GitHub-style interface.

---

## Features
- **OAuth 2.0 Login:** Secure authentication using GitHub OAuth App (Client ID + Client Secret)
- **External API Integration:** Fetches user profile data via GitHub API
- **Profile Details Displayed:**
  - Avatar
  - Name or username
  - Bio (if available)
  - Public repository count
- **Session Management:** User session is stored server-side, with a logout feature
- **Error Handling:** Gracefully handles failed API calls
- **GitHub-style UI:** Dark theme, login button with inline GitHub logo, and clean profile card

---

## Tech Stack
- **Frontend:** HTML, CSS, JavaScript
- **Backend:** Node.js with Express
- **API:** GitHub REST API
- **Authentication:** OAuth 2.0
- **Libraries:** axios, express-session, dotenv, cors

---

## Project Structure


---

## How to Run

1. Clone the repository:
```bash
git clone <your-repo-url>
cd cognifyz-task7

2. Install dependencies:
npm install

3.Create a .env file in the project root:

GITHUB_CLIENT_ID=your_client_id
GITHUB_CLIENT_SECRET=your_client_secret
SESSION_SECRET=your_session_secret

4.Start the server:
node server.js

5.Open in your browser:
http://localhost:3000

6.Click "Continue with GitHub" to log in and see your profile.