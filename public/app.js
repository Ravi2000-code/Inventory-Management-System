let items = [];
let editingId = null;

/* LOAD ITEMS */
function loadItems() {
    fetch("/items")
        .then(res => res.json())
        .then(data => {
            items = data;
            draw(items);
        });
}

/* DRAW TABLE */
function draw(list) {
    const table = document.getElementById("table");
    table.innerHTML = "";

    if (list.length === 0) {
        table.innerHTML = `<tr><td colspan="6" style="text-align:center;">No items found</td></tr>`;
        return;
    }

    list.forEach(i => {
        table.innerHTML += `
        <tr>
            <td>${i.name}</td>
            <td><span class="badge">${i.category}</span></td>
            <td>${i.serial}</td>
            <td>${i.description}</td>
            <td>${i.status}</td>
            <td>
                <button onclick="editItem(${i.id})" style="background:none; border:none; cursor:pointer; margin-right: 10px;">✏️</button>
                <button onclick="deleteItem(${i.id})" style="background:none; border:none; cursor:pointer;">🗑</button>
            </td>
        </tr>`;
    });
}

/* OPEN FORM */
function openForm() {
    editingId = null;
    document.getElementById("name").value = "";
    document.getElementById("itemCategory").value = "";
    document.getElementById("itemSerial").value = "";
    document.getElementById("itemDesc").value = "";
    document.getElementById("itemStatus").value = "Working";
    document.getElementById("modal").style.display = "flex";
}

/* CLOSE FORM */
function closeForm() {
    document.getElementById("modal").style.display = "none";
}

/* SAVE (ADD OR UPDATE) */
function save() {
    const name = document.getElementById("name").value.trim();
    const category = document.getElementById("itemCategory").value;
    const serial = document.getElementById("itemSerial").value.trim();
    const description = document.getElementById("itemDesc").value.trim();
    const status = document.getElementById("itemStatus").value;

    if (!name || !category || !serial) {
        alert("Please fill all required fields");
        return;
    }

    const itemData = { name, category, serial, description, status };

    const url = editingId ? "/items/" + editingId : "/items";
    const method = editingId ? "PUT" : "POST";

    fetch(url, {
        method: method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(itemData)
    }).then(() => {
        closeForm();
        loadItems();
    });
}

/* EDIT */
function editItem(id) {
    const item = items.find(i => i.id === id);
    editingId = id;

    document.getElementById("name").value = item.name;
    document.getElementById("itemCategory").value = item.category;
    document.getElementById("itemSerial").value = item.serial;
    document.getElementById("itemDesc").value = item.description;
    document.getElementById("itemStatus").value = item.status;

    document.getElementById("modal").style.display = "flex";
}

/* DELETE */
function deleteItem(id) {
    if (!confirm("Are you sure you want to delete this item?")) return;

    fetch("/items/" + id, {
        method: "DELETE"
    }).then(() => loadItems());
}

/* FILTER BY CATEGORY */
function filterCat(cat) {
    draw(items.filter(i => i.category === cat));
}

/* SEARCH */
function searchItem() {
    const q = document.getElementById("search").value.toLowerCase();
    draw(items.filter(i =>
        (i.name && i.name.toLowerCase().includes(q)) ||
        (i.serial && i.serial.toLowerCase().includes(q))
    ));
}
/* LOGOUT */
function logout() {
    fetch("/logout", { method: "POST" })
        .then(() => {
            window.location.href = "login.html"; 
        });
}

window.onload = loadItems;