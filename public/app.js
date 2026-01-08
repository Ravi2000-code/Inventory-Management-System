// === Backend API URLs ===
const API_URL = 'http://localhost:3000/api/items';
const LAST_UPDATE_URL = 'http://localhost:3000/api/last-update';

const tableBody = document.querySelector('#inventoryTable tbody');
const lastUpdated = document.getElementById('lastUpdated');

// === Load items when page opens ===
async function loadItems() {
  const res = await fetch(API_URL);
  const items = await res.json();

  tableBody.innerHTML = ''; // clear previous rows

  items.forEach(item => {
    const row = tableBody.insertRow();

    row.innerHTML = `
      <td contenteditable="true">${item.table_name || ''}</td>
      <td contenteditable="true">${item.monitor || ''}</td>
      <td contenteditable="true">${item.cpu || ''}</td>
      <td contenteditable="true">${item.keyboard || ''}</td>
      <td contenteditable="true">${item.mouse || ''}</td>
      <td contenteditable="true">${item.headset_no || ''}</td>
      <td contenteditable="true">${item.headset_condition || ''}</td>
      <td>
        <button onclick="updateItem(${item.id}, this)">Update</button>
        <button onclick="deleteItem(${item.id})">Delete</button>
      </td>
    `;
  });

  await loadLastUpdated();
}

// === Load last updated date from backend ===
async function loadLastUpdated() {
  const res = await fetch(LAST_UPDATE_URL);
  const data = await res.json();
  lastUpdated.textContent = "Last Updated: " + (data.last_updated || "No data yet");
}

// === Add new row (before saving to DB) ===
function addRow() {
  const row = tableBody.insertRow();

  for (let i = 0; i < 7; i++) {
    const cell = row.insertCell(i);
    cell.contentEditable = true;
    cell.textContent = "";
  }

  const actionCell = row.insertCell(7);
  actionCell.innerHTML = `<button onclick="saveRow(this)">Save</button>`;
}

// === Save a new row to MySQL ===
async function saveRow(btn) {
  const row = btn.closest('tr');
  const cells = row.querySelectorAll('td');
  const data = {
    table_name: cells[0].textContent.trim(),
    monitor: cells[1].textContent.trim(),
    cpu: cells[2].textContent.trim(),
    keyboard: cells[3].textContent.trim(),
    mouse: cells[4].textContent.trim(),
    headset_no: cells[5].textContent.trim(),
    headset_condition: cells[6].textContent.trim()
  };

  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });

  if (res.ok) {
    alert('✅ Item added successfully!');
    loadItems();
  } else {
    alert('❌ Failed to add item.');
  }
}

// === Update existing row in MySQL ===
async function updateItem(id, btn) {
  const row = btn.closest('tr');
  const cells = row.querySelectorAll('td');
  const data = {
    table_name: cells[0].textContent.trim(),
    monitor: cells[1].textContent.trim(),
    cpu: cells[2].textContent.trim(),
    keyboard: cells[3].textContent.trim(),
    mouse: cells[4].textContent.trim(),
    headset_no: cells[5].textContent.trim(),
    headset_condition: cells[6].textContent.trim()
  };

  const res = await fetch(`${API_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });

  if (res.ok) {
    alert('✅ Item updated successfully!');
    loadItems();
  } else {
    alert('❌ Failed to update item.');
  }
}

// === Delete an item from MySQL ===
async function deleteItem(id) {
  if (!confirm('Are you sure you want to delete this item?')) return;

  const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });

  if (res.ok) {
    alert('🗑️ Item deleted successfully!');
    loadItems();
  } else {
    alert('❌ Failed to delete item.');
  }
}

// === Search items (client-side filter) ===
function searchTable() {
  const query = document.getElementById("searchBox").value.toLowerCase();
  const rows = tableBody.rows;
  for (let r of rows) {
    let match = false;
    for (let cell of r.cells) {
      if (cell.textContent.toLowerCase().includes(query)) {
        match = true;
        break;
      }
    }
    r.style.display = match ? "" : "none";
  }
}

// === Initial load ===
loadItems();
