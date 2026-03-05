const STORAGE_KEYS = {
  MENU: "restaurant_menu",
  BILLS: "restaurant_bills",
};

const TAX_RATE = 0.05;

let menuItems = [];
let cartItems = [];
let bills = [];

function formatCurrency(amount) {
  return "₹" + amount.toFixed(2);
}

function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (e) {
    console.error("Error reading from storage", key, e);
    return fallback;
  }
}

function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error("Error saving to storage", key, e);
  }
}

function seedDefaultMenu() {
  const defaults = [
    {
      id: "idly",
      name: "Idly",
      price: 30,
      imageUrl: "images/idly.jpg",
      active: true,
    },
    {
      id: "vada",
      name: "Vada",
      price: 25,
      imageUrl: "images/vada.jpg",
      active: true,
    },
    {
      id: "dosa",
      name: "Dosa",
      price: 60,
      imageUrl: "images/dosa.jpg",
      active: true,
    },
    {
      id: "chapathi",
      name: "Chapathi",
      price: 50,
      imageUrl: "images/chapathi.jpg",
      active: true,
    },
    {
      id: "omelette",
      name: "Omelette",
      price: 40,
      imageUrl: "images/omelette.jpg",
      active: true,
    },
    {
      id: "poori",
      name: "Poori",
      price: 55,
      imageUrl: "images/poori.jpg",
      active: true,
    },
    {
      id: "coffee",
      name: "Coffee",
      price: 25,
      imageUrl: "images/coffee.jpg",
      active: true,
    },
  ];
  return defaults;
}

function renderMenuCards() {
  const container = document.getElementById("menu-list");
  container.innerHTML = "";
  menuItems
    .filter((m) => m.active)
    .forEach((item) => {
      const card = document.createElement("article");
      card.className = "menu-card";

      const img = document.createElement("img");
      img.src = item.imageUrl || "https://via.placeholder.com/300x200?text=Food";
      img.alt = item.name;

      const body = document.createElement("div");
      body.className = "menu-card-body";

      const title = document.createElement("div");
      title.className = "menu-card-title";
      title.textContent = item.name;

      const price = document.createElement("div");
      price.className = "menu-card-price";
      price.textContent = formatCurrency(item.price);

      const btn = document.createElement("button");
      btn.className = "btn primary";
      btn.textContent = "Add";
      btn.addEventListener("click", () => addToCart(item.id));

      body.appendChild(title);
      body.appendChild(price);
      body.appendChild(btn);

      card.appendChild(img);
      card.appendChild(body);

      container.appendChild(card);
    });
}

function renderManageMenuTable() {
  const tbody = document.getElementById("manage-menu-body");
  tbody.innerHTML = "";
  menuItems.forEach((item) => {
    const tr = document.createElement("tr");

    const nameTd = document.createElement("td");
    nameTd.textContent = item.name;

    const priceTd = document.createElement("td");
    priceTd.textContent = formatCurrency(item.price);

    const activeTd = document.createElement("td");
    const tag = document.createElement("span");
    tag.className = "tag" + (item.active ? "" : " inactive");
    tag.textContent = item.active ? "Active" : "Hidden";
    activeTd.appendChild(tag);

    const actionsTd = document.createElement("td");
    const editBtn = document.createElement("button");
    editBtn.className = "btn secondary";
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", () => loadMenuToForm(item.id));

    const delBtn = document.createElement("button");
    delBtn.className = "btn danger";
    delBtn.textContent = "Delete";
    delBtn.addEventListener("click", () => deleteMenuItem(item.id));

    actionsTd.appendChild(editBtn);
    actionsTd.appendChild(delBtn);

    tr.appendChild(nameTd);
    tr.appendChild(priceTd);
    tr.appendChild(activeTd);
    tr.appendChild(actionsTd);

    tbody.appendChild(tr);
  });
}

function renderCart() {
  const tbody = document.getElementById("cart-body");
  tbody.innerHTML = "";

  cartItems.forEach((item) => {
    const tr = document.createElement("tr");

    const nameTd = document.createElement("td");
    nameTd.textContent = item.name;

    const qtyTd = document.createElement("td");
    const qtyWrapper = document.createElement("div");
    qtyWrapper.className = "qty-controls";
    const minusBtn = document.createElement("button");
    minusBtn.className = "btn";
    minusBtn.textContent = "-";
    minusBtn.addEventListener("click", () => updateCartQuantity(item.menuItemId, -1));
    const qtySpan = document.createElement("span");
    qtySpan.textContent = String(item.quantity);
    const plusBtn = document.createElement("button");
    plusBtn.className = "btn";
    plusBtn.textContent = "+";
    plusBtn.addEventListener("click", () => updateCartQuantity(item.menuItemId, 1));
    qtyWrapper.appendChild(minusBtn);
    qtyWrapper.appendChild(qtySpan);
    qtyWrapper.appendChild(plusBtn);
    qtyTd.appendChild(qtyWrapper);

    const priceTd = document.createElement("td");
    priceTd.textContent = formatCurrency(item.price);

    const totalTd = document.createElement("td");
    totalTd.textContent = formatCurrency(item.price * item.quantity);

    const actionsTd = document.createElement("td");
    const removeBtn = document.createElement("button");
    removeBtn.className = "btn danger";
    removeBtn.textContent = "X";
    removeBtn.addEventListener("click", () => removeFromCart(item.menuItemId));
    actionsTd.appendChild(removeBtn);

    tr.appendChild(nameTd);
    tr.appendChild(qtyTd);
    tr.appendChild(priceTd);
    tr.appendChild(totalTd);
    tr.appendChild(actionsTd);

    tbody.appendChild(tr);
  });

  updateTotals();
}

function updateTotals() {
  let subtotal = 0;
  cartItems.forEach((item) => {
    subtotal += item.price * item.quantity;
  });
  const tax = subtotal * TAX_RATE;
  const grand = subtotal + tax;

  document.getElementById("subtotal-amount").textContent = formatCurrency(subtotal);
  document.getElementById("tax-amount").textContent = formatCurrency(tax);
  document.getElementById("grand-total-amount").textContent = formatCurrency(grand);
}

function addToCart(menuItemId) {
  const menuItem = menuItems.find((m) => m.id === menuItemId);
  if (!menuItem) return;
  const existing = cartItems.find((c) => c.menuItemId === menuItemId);
  if (existing) {
    existing.quantity += 1;
  } else {
    cartItems.push({
      menuItemId: menuItem.id,
      name: menuItem.name,
      price: menuItem.price,
      quantity: 1,
    });
  }
  renderCart();
}

function updateCartQuantity(menuItemId, delta) {
  const idx = cartItems.findIndex((c) => c.menuItemId === menuItemId);
  if (idx === -1) return;
  cartItems[idx].quantity += delta;
  if (cartItems[idx].quantity <= 0) {
    cartItems.splice(idx, 1);
  }
  renderCart();
}

function removeFromCart(menuItemId) {
  cartItems = cartItems.filter((c) => c.menuItemId !== menuItemId);
  renderCart();
}

function clearCart() {
  cartItems = [];
  renderCart();
}

function nextMenuId() {
  const now = Date.now();
  return "item-" + now;
}

function loadMenuToForm(id) {
  const item = menuItems.find((m) => m.id === id);
  if (!item) return;
  document.getElementById("menu-id").value = item.id;
  document.getElementById("menu-name").value = item.name;
  document.getElementById("menu-price").value = String(item.price);
  document.getElementById("menu-image").value = item.imageUrl || "";
  document.getElementById("menu-active").checked = !!item.active;
  const submitBtn = document.getElementById("btn-add-update-menu");
  submitBtn.textContent = "Update Item";
}

function resetMenuForm() {
  document.getElementById("menu-id").value = "";
  document.getElementById("menu-name").value = "";
  document.getElementById("menu-price").value = "";
  document.getElementById("menu-image").value = "";
  document.getElementById("menu-active").checked = true;
  const submitBtn = document.getElementById("btn-add-update-menu");
  submitBtn.textContent = "Add Item";
}

function deleteMenuItem(id) {
  if (!confirm("Delete this menu item?")) return;
  menuItems = menuItems.filter((m) => m.id !== id);
  saveToStorage(STORAGE_KEYS.MENU, menuItems);
  renderMenuCards();
  renderManageMenuTable();
}

function handleMenuFormSubmit(event) {
  event.preventDefault();
  const idField = document.getElementById("menu-id");
  const nameField = document.getElementById("menu-name");
  const priceField = document.getElementById("menu-price");
  const imageField = document.getElementById("menu-image");
  const activeField = document.getElementById("menu-active");

  const name = nameField.value.trim();
  const price = Number(priceField.value);
  const imageUrl = imageField.value.trim();
  const active = activeField.checked;

  if (!name || isNaN(price) || price < 0) {
    alert("Please enter a valid name and price.");
    return;
  }

  const existingId = idField.value;
  if (existingId) {
    const item = menuItems.find((m) => m.id === existingId);
    if (!item) return;
    item.name = name;
    item.price = price;
    item.imageUrl = imageUrl;
    item.active = active;
  } else {
    const newItem = {
      id: nextMenuId(),
      name,
      price,
      imageUrl,
      active,
    };
    menuItems.push(newItem);
  }

  saveToStorage(STORAGE_KEYS.MENU, menuItems);
  renderMenuCards();
  renderManageMenuTable();
  resetMenuForm();
}

function saveBill() {
  if (cartItems.length === 0) {
    alert("Cart is empty.");
    return;
  }
  let subtotal = 0;
  cartItems.forEach((item) => {
    subtotal += item.price * item.quantity;
  });
  const tax = subtotal * TAX_RATE;
  const total = subtotal + tax;

  const bill = {
    id: "bill-" + Date.now(),
    dateTimeISO: new Date().toISOString(),
    items: cartItems.map((c) => ({
      name: c.name,
      price: c.price,
      quantity: c.quantity,
    })),
    subtotal,
    tax,
    total,
  };

  bills.push(bill);
  saveToStorage(STORAGE_KEYS.BILLS, bills);
  alert("Bill saved.");
  clearCart();

  const monthInput = document.getElementById("report-month");
  if (monthInput && monthInput.value) {
    renderMonthlyReport(monthInput.value);
  }
}

function filterBillsByMonth(yearMonth) {
  if (!yearMonth) return bills;
  return bills.filter((b) => b.dateTimeISO.slice(0, 7) === yearMonth);
}

function renderMonthlyReport(yearMonth) {
  const tbody = document.getElementById("report-body");
  const totalCell = document.getElementById("monthly-total");
  tbody.innerHTML = "";
  let totalSales = 0;

  const filtered = filterBillsByMonth(yearMonth);
  filtered.forEach((bill, index) => {
    totalSales += bill.total;
    const tr = document.createElement("tr");

    const idTd = document.createElement("td");
    idTd.textContent = String(index + 1);

    const dateTd = document.createElement("td");
    const d = new Date(bill.dateTimeISO);
    dateTd.textContent = d.toLocaleString();

    const itemsTd = document.createElement("td");
    itemsTd.textContent = bill.items
      .map((it) => `${it.name} x${it.quantity}`)
      .join(", ");

    const totalTd = document.createElement("td");
    totalTd.textContent = formatCurrency(bill.total);

    tr.appendChild(idTd);
    tr.appendChild(dateTd);
    tr.appendChild(itemsTd);
    tr.appendChild(totalTd);
    tbody.appendChild(tr);
  });

  totalCell.textContent = formatCurrency(totalSales);
}

function openQrModal() {
  const modal = document.getElementById("qr-modal");
  if (!modal) return;
  modal.classList.remove("hidden");
}

function closeQrModal() {
  const modal = document.getElementById("qr-modal");
  if (!modal) return;
  modal.classList.add("hidden");
}

function fillPrintArea() {
  const printBody = document.getElementById("print-body");
  const printSubtotal = document.getElementById("print-subtotal");
  const printTax = document.getElementById("print-tax");
  const printGrand = document.getElementById("print-grand-total");
  const printDate = document.getElementById("print-date");

  printBody.innerHTML = "";

  let subtotal = 0;
  cartItems.forEach((item) => {
    subtotal += item.price * item.quantity;
    const tr = document.createElement("tr");
    const nameTd = document.createElement("td");
    const qtyTd = document.createElement("td");
    const priceTd = document.createElement("td");
    const totalTd = document.createElement("td");

    nameTd.textContent = item.name;
    qtyTd.textContent = String(item.quantity);
    priceTd.textContent = formatCurrency(item.price);
    totalTd.textContent = formatCurrency(item.price * item.quantity);

    tr.appendChild(nameTd);
    tr.appendChild(qtyTd);
    tr.appendChild(priceTd);
    tr.appendChild(totalTd);
    printBody.appendChild(tr);
  });

  const tax = subtotal * TAX_RATE;
  const grand = subtotal + tax;

  printSubtotal.textContent = formatCurrency(subtotal);
  printTax.textContent = formatCurrency(tax);
  printGrand.textContent = formatCurrency(grand);
  printDate.textContent = new Date().toLocaleString();
}

function printBill() {
  if (cartItems.length === 0) {
    alert("Cart is empty.");
    return;
  }
  fillPrintArea();
  window.print();
}

function setupNavigation() {
  const buttons = document.querySelectorAll("[data-scroll-target]");
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-scroll-target");
      if (!target) return;
      const el = document.querySelector(target);
      if (!el) return;
      el.scrollIntoView({ behavior: "smooth" });
    });
  });
}

function setupEventListeners() {
  document
    .getElementById("menu-form")
    .addEventListener("submit", handleMenuFormSubmit);
  document
    .getElementById("btn-reset-menu-form")
    .addEventListener("click", resetMenuForm);
  document
    .getElementById("btn-clear-cart")
    .addEventListener("click", clearCart);
  document
    .getElementById("btn-pay-qr")
    .addEventListener("click", openQrModal);
  document
    .getElementById("btn-close-qr")
    .addEventListener("click", closeQrModal);
  document
    .getElementById("btn-print-bill")
    .addEventListener("click", printBill);
  document
    .getElementById("btn-save-bill")
    .addEventListener("click", saveBill);
  document
    .getElementById("report-month")
    .addEventListener("change", (e) =>
      renderMonthlyReport(e.target.value || "")
    );
}

function init() {
  setupNavigation();

  menuItems = loadFromStorage(STORAGE_KEYS.MENU, null);
  if (!Array.isArray(menuItems) || menuItems.length === 0) {
    menuItems = seedDefaultMenu();
    saveToStorage(STORAGE_KEYS.MENU, menuItems);
  }

  bills = loadFromStorage(STORAGE_KEYS.BILLS, []);

  renderMenuCards();
  renderManageMenuTable();
  renderCart();

  const monthInput = document.getElementById("report-month");
  if (monthInput) {
    const now = new Date();
    const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
      2,
      "0"
    )}`;
    monthInput.value = ym;
    renderMonthlyReport(ym);
  }

  setupEventListeners();
}

document.addEventListener("DOMContentLoaded", init);

