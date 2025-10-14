const apiUrl = "http://localhost:3000/api/items";

const itemsList = document.getElementById('itemsList');
const form = document.getElementById('itemForm');
const nameInput = document.getElementById('name');
const descInput = document.getElementById('description');
const notification = document.getElementById('notification');
const searchInput = document.getElementById('search');

// Show notification
function showNotification(message, type = 'success') {
  notification.textContent = message;
  notification.className = type;
  setTimeout(() => {
    notification.className = 'hidden';
  }, 3000);
}

// Fetch items from API
async function fetchItems() {
  try {
    const res = await fetch(apiUrl);
    const items = await res.json();
    displayItems(items);
  } catch (err) {
    showNotification("Error fetching items", "error");
  }
}

// Display items in DOM
function displayItems(items) {
  itemsList.innerHTML = "";
  items.forEach(item => {
    const li = document.createElement('li');
    li.dataset.id = item.id;

    const nameSpan = document.createElement('span');
    nameSpan.textContent = item.name;
    const descSpan = document.createElement('span');
    descSpan.textContent = " - " + item.description;

    const editBtn = document.createElement('button');
    editBtn.textContent = "Edit";
    editBtn.addEventListener('click', () => editItem(item.id));

    const delBtn = document.createElement('button');
    delBtn.textContent = "Delete";
    delBtn.addEventListener('click', () => deleteItem(item.id));

    li.appendChild(nameSpan);
    li.appendChild(descSpan);
    li.appendChild(editBtn);
    li.appendChild(delBtn);
    itemsList.appendChild(li);
  });
}

// Add new item
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const newItem = { name: nameInput.value, description: descInput.value };

  try {
    const res = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newItem)
    });
    if (!res.ok) throw new Error("Failed to add item");
    showNotification("Item added successfully", "success");
    nameInput.value = '';
    descInput.value = '';
    fetchItems();
  } catch (err) {
    showNotification(err.message, "error");
  }
});

// Delete item
async function deleteItem(id) {
  try {
    const res = await fetch(`${apiUrl}/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error("Failed to delete item");
    showNotification("Item deleted successfully", "success");
    fetchItems();
  } catch (err) {
    showNotification(err.message, "error");
  }
}

// Edit item
async function editItem(id) {
  const li = document.querySelector(`li[data-id='${id}']`);
  const nameSpan = li.children[0];
  const descSpan = li.children[1];

  const nameInputEdit = document.createElement('input');
  nameInputEdit.value = nameSpan.textContent;
  const descInputEdit = document.createElement('input');
  descInputEdit.value = descSpan.textContent.slice(3);

  li.insertBefore(nameInputEdit, nameSpan);
  li.insertBefore(descInputEdit, descSpan);
  li.removeChild(nameSpan);
  li.removeChild(descSpan);

  const editBtn = li.children[2];
  editBtn.textContent = "Save";
  editBtn.onclick = async () => {
    try {
      const res = await fetch(`${apiUrl}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: nameInputEdit.value, description: descInputEdit.value })
      });
      if (!res.ok) throw new Error("Failed to update item");
      showNotification("Item updated successfully", "success");
      fetchItems();
    } catch (err) {
      showNotification(err.message, "error");
    }
  };
}

// Live search/filter
searchInput.addEventListener('input', () => {
  const query = searchInput.value.toLowerCase();
  const listItems = itemsList.querySelectorAll('li');

  listItems.forEach(li => {
    const name = li.children[0].textContent.toLowerCase();
    const desc = li.children[1].textContent.toLowerCase();
    li.style.display = name.includes(query) || desc.includes(query) ? 'flex' : 'none';
  });
});

// Initial load
fetchItems();
