let items = [];
let editingId = null;

/* LOAD */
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
        table.innerHTML = `<tr><td colspan="6">No items found</td></tr>`;
        return;
    }

    list.forEach(i => {
        table.innerHTML += `
        <tr>
            <td>${i.name}</td>
            <td>${i.category}</td>
            <td>${i.serial}</td>
            <td>${i.description}</td>
            <td>${i.status}</td>
            <td>
                <button onclick="editItem(${i.id})">✏️</button>
                <button onclick="deleteItem(${i.id})">🗑</button>
            </td>
        </tr>`;
    });
}

/* OPEN FORM */
function openForm() {
    editingId = null;
    document.getElementById("modal").style.display = "flex";
}

/* CLOSE FORM */
function closeForm() {
    document.getElementById("modal").style.display = "none";
    itemName.value = "";
    itemCategory.value = "";
    itemSerial.value = "";
    itemDesc.value = "";
    itemStatus.value = "Working";
}

/* SAVE (ADD OR UPDATE) */
function save() {
    const name = itemName.value.trim();
    const category = itemCategory.value;
    const serial = itemSerial.value.trim();
    const description = itemDesc.value.trim();
    const status = itemStatus.value;

    if (!name || !category || !serial) {
        alert("Please fill required fields");
        return;
    }

    const itemData = { name, category, serial, description, status };

    if (editingId) {
        fetch("/items/" + editingId, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(itemData)
        }).then(() => {
            closeForm();
            loadItems();
        });
    } else {
        fetch("/items", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(itemData)
        }).then(() => {
            closeForm();
            loadItems();
        });
    }
}

/* EDIT */
function editItem(id) {
    const item = items.find(i => i.id === id);
    editingId = id;

    itemName.value = item.name;
    itemCategory.value = item.category;
    itemSerial.value = item.serial;
    itemDesc.value = item.description;
    itemStatus.value = item.status;

    document.getElementById("modal").style.display = "flex";
}

/* DELETE */
function deleteItem(id) {
    if (!confirm("Are you sure to delete this item?")) return;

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
    const q = search.value.toLowerCase();
    draw(items.filter(i =>
        (i.name && i.name.toLowerCase().includes(q)) ||
        (i.serial && i.serial.toLowerCase().includes(q))
    ));
}

window.onload = loadItems;