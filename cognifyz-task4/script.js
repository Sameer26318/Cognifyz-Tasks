const app = document.getElementById('app');

// -------- Client-side routing --------
function router() {
  const hash = window.location.hash || '#/home';
  if (hash === '#/home') {
    loadHome();
  } else if (hash === '#/register') {
    loadForm();
  } else {
    loadHome();
  }
}

window.addEventListener('hashchange', router);
window.addEventListener('load', router);

// -------- Home Page --------
function loadHome() {
  app.innerHTML = `
    <h1>Welcome Home</h1>
    <p>This is dynamically loaded using JavaScript.</p>
    <button id="goRegister">Go to Register Page</button>
  `;
  document.getElementById('goRegister').addEventListener('click', () => {
    window.location.hash = '#/register';
  });
}

// -------- Registration Form --------
function loadForm() {
  app.innerHTML = `
    <form id="registerForm">
      <h2>Register</h2>

      <label>Username</label>
      <input type="text" id="username" required />
      <span id="usernameError" class="error"></span>

      <label>Email</label>
      <input type="email" id="email" required />
      <span id="emailError" class="error"></span>

      <label>Password</label>
      <input type="password" id="password" required />
      <span id="passwordError" class="error"></span>

      <div id="strengthBar">
        <div id="barFill"></div>
      </div>

      <button type="submit">Submit</button>
      <button type="button" id="goHome">Go Home</button>
      <div id="formMessage" class="success"></div>
    </form>
  `;

  document.getElementById('goHome').addEventListener('click', () => {
    window.location.hash = '#/home';
  });

  addFormValidation();
}

// -------- Form Validation & Feedback --------
function addFormValidation() {
  const form = document.getElementById('registerForm');
  const username = document.getElementById('username');
  const email = document.getElementById('email');
  const password = document.getElementById('password');
  const usernameError = document.getElementById('usernameError');
  const emailError = document.getElementById('emailError');
  const passwordError = document.getElementById('passwordError');
  const formMessage = document.getElementById('formMessage');
  const bar = document.getElementById('barFill');

  const emailPattern = /^[^ ]+@[^ ]+\.[a-z]{2,3}$/;
  const strongPassword = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/;

  // --- Real-time Username ---
  username.addEventListener('input', () => {
    if (username.value.length < 5) usernameError.textContent = "Too short (min 5)";
    else if (username.value.length > 15) usernameError.textContent = "Too long (max 15)";
    else usernameError.textContent = "";
  });

  // --- Real-time Email ---
  email.addEventListener('input', () => {
    emailError.textContent = emailPattern.test(email.value) ? "" : "Invalid email";
  });

  // --- Real-time Password & Strength Feedback ---
  password.addEventListener('input', () => {
    const pass = password.value;
    let strength = 0;
    let errors = [];

    // Check rules
    if (pass.length >= 8) strength++; else errors.push("at least 8 characters");
    if (/[A-Z]/.test(pass)) strength++; else errors.push("uppercase letter");
    if (/[a-z]/.test(pass)) strength++; else errors.push("lowercase letter");
    if (/\d/.test(pass)) strength++; else errors.push("number");
    if (/[@$!%*?&]/.test(pass)) strength++; else errors.push("symbol");

    // Update bar
    const barWidth = (strength / 5) * 100;
    bar.style.width = barWidth + "%";
    bar.style.background = strength < 2 ? "red" : strength < 4 ? "orange" : "green";

    // Update error message
    if (strength === 5) passwordError.textContent = "Strong password ";
    else passwordError.textContent = "Missing: " + errors.join(", ");
  });

  // --- On Submit ---
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;

    if (username.value.length < 5 || username.value.length > 15) { usernameError.textContent = "Username must be 5–15 characters"; valid = false; }
    if (!emailPattern.test(email.value)) { emailError.textContent = "Invalid email"; valid = false; }
    if (!strongPassword.test(password.value)) { passwordError.textContent = "Password must include upper, lower, number & symbol (8+ chars)"; valid = false; }

    if (valid) {
      formMessage.textContent = "Registration successful 🎉";
      form.reset();
      bar.style.width = "0%";
      usernameError.textContent = "";
      emailError.textContent = "";
      passwordError.textContent = "";
      setTimeout(() => formMessage.textContent = "", 3000);
    } else {
      formMessage.textContent = "";
    }
  });
}
