let token = localStorage.getItem('token') || null;

if (token) {
  document.getElementById('auth').style.display = 'none';
  document.getElementById('items').style.display = 'block';
  loadItems();
}

async function registerUser() {
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value.trim();

  if(!username || !password) return alert('Username & password required.');

  const res = await fetch('/register', {
    method: 'POST',
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify({username, password})
  });
  const data = await res.json();
  alert(data.message || data.error);
}

async function loginUser() {
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value.trim();

  if(!username || !password) return alert('Username & password required.');

  const res = await fetch('/login', {
    method: 'POST',
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify({username, password})
  });

  const data = await res.json();

  if(data.token) {
    token = data.token;
    localStorage.setItem('token', token);
    document.getElementById('auth').style.display = 'none';
    document.getElementById('items').style.display = 'block';
    loadItems();
  } else {
    alert(data.error);
  }
}

async function loadItems() {
  const res = await fetch('/api/items', { headers: { Authorization: `Bearer ${token}` } });
  const items = await res.json();
  const list = document.getElementById('itemList');
  list.innerHTML = '';
  items.forEach(item => {
    const li = document.createElement('li');
    li.textContent = `${item.name} - ${item.description}`;
    list.appendChild(li);
  });
}

async function addItem() {
  const name = document.getElementById('itemName').value.trim();
  const description = document.getElementById('itemDesc').value.trim();

  if(!name) return alert('Item name required.');

  await fetch('/api/items', {
    method: 'POST',
    headers: { 'Content-Type':'application/json', Authorization:`Bearer ${token}` },
    body: JSON.stringify({ name, description })
  });

  document.getElementById('itemName').value = '';
  document.getElementById('itemDesc').value = '';
  loadItems();
}

function logout() {
  token = null;
  localStorage.removeItem('token');
  document.getElementById('auth').style.display = 'block';
  document.getElementById('items').style.display = 'none';
  document.getElementById('username').value = '';
  document.getElementById('password').value = '';
}
