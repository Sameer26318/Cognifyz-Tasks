const express = require("express");
const bodyParser = require("body-parser");
const path = require("path");

const app = express();
const PORT = 3000;

// Set EJS as templating engine
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Middleware
app.use(express.static(path.join(__dirname, "public")));
app.use(bodyParser.urlencoded({ extended: true }));

// Temporary data store
let users = [];

// Routes
app.get("/", (req, res) => {
  res.render("index", { message: null, users });
});

app.post("/submit", (req, res) => {
  const { name, email, message } = req.body;

  if (!name || !email || !message) {
    return res.render("index", { message: "All fields are required!", users });
  }

  users.push({ name, email, message });
  res.render("index", { message: "✅ Data submitted successfully!", users });
});

// Start server
app.listen(PORT, () =>
  console.log(`Server running on http://localhost:${PORT}`)
);
