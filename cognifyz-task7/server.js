import express from "express";
import axios from "axios";
import dotenv from "dotenv";
import cors from "cors";
import session from "express-session";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static("public"));

app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: true,
  })
);

// 🧭 Step 1: Redirect user to GitHub for authentication
app.get("/auth/github", (req, res) => {
  const redirect_uri = "http://localhost:3000/auth/github/callback";
  const githubAuthURL = `https://github.com/login/oauth/authorize?client_id=${process.env.GITHUB_CLIENT_ID}&redirect_uri=${redirect_uri}&scope=read:user,repo`;
  res.redirect(githubAuthURL);
});

// 🧭 Step 2: GitHub redirects here with a code
app.get("/auth/github/callback", async (req, res) => {
  const { code } = req.query;

  if (!code) return res.status(400).send("Missing code parameter");

  try {
    // Exchange code for access token
    const tokenResponse = await axios.post(
      "https://github.com/login/oauth/access_token",
      {
        client_id: process.env.GITHUB_CLIENT_ID,
        client_secret: process.env.GITHUB_CLIENT_SECRET,
        code,
      },
      { headers: { Accept: "application/json" } }
    );

    const access_token = tokenResponse.data.access_token;
    req.session.access_token = access_token;

    res.redirect("/profile.html");
  } catch (err) {
    console.error("Token Exchange Error:", err.message);
    res.status(500).send("OAuth Token Exchange Failed");
  }
});

// 🧭 Step 3: Fetch user data using stored token
app.get("/api/github/profile", async (req, res) => {
  const token = req.session.access_token;
  if (!token) return res.status(401).json({ message: "Unauthorized" });

  try {
    const response = await axios.get("https://api.github.com/user", {
      headers: { Authorization: `Bearer ${token}` },
    });
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch user profile", error: error.message });
  }
});

// Logout
app.get("/logout", (req, res) => {
  req.session.destroy();
  res.redirect("/");
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () =>
  console.log(`✅ Server running at http://localhost:${PORT}`)
);
 
