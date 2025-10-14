const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
app.use(bodyParser.urlencoded({ extended: true }));
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));

// Temporary storage
const submissions = [];

// Render form
app.get('/', (req, res) => {
  res.render('index', { message: null });
});

// Handle submission
app.post('/submit', (req, res) => {
  const { name, email, age, password } = req.body;
  const errors = [];

  if(!name || !email || !age || !password){
    errors.push("All fields are required.");
  }

  if(age < 18){
    errors.push("Must be at least 18 years old.");
  }

  if(password.length < 6){
    errors.push("Password must be at least 6 characters.");
  }

  if(errors.length > 0){
    return res.render('index', { message: errors.join('<br>') });
  }

  submissions.push({ name, email, age, password });
  res.render('index', { message: "Form submitted successfully!" });
});

// Optional: view submissions
app.get('/submissions', (req, res) => {
  res.json(submissions);
});

app.listen(3000, () => console.log('Server running on http://localhost:3000'));
