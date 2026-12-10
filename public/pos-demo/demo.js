const products = [
  {
    id: 8,
    name: "kahit ano",
    description: "Combo B2",
    flavor: "ss",
    category: "heheeh",
    price: 100,
    image: "img/product-8.jpg",
  },
  {
    id: 101,
    name: "Beef Tapa",
    description: "Tapa with garlic rice",
    flavor: "Regular",
    category: "Main Dishes",
    price: 189,
    image: "img/product-8.jpg",
  },
  {
    id: 102,
    name: "Chicken Inasal",
    description: "Grilled chicken meal",
    flavor: "Original",
    category: "Main Dishes",
    price: 169,
    image: "img/product-8.jpg",
  },
  {
    id: 103,
    name: "Pancit Canton",
    description: "Stir-fried noodles",
    flavor: "Regular",
    category: "Noodles",
    price: 139,
    image: "img/product-8.jpg",
  },
  {
    id: 104,
    name: "Halo-Halo",
    description: "Classic shaved-ice dessert",
    flavor: "Original",
    category: "Desserts",
    price: 129,
    image: "img/product-8.jpg",
  },
];

const discounts = [
  { name: "Student", percentage: 10 },
  { name: "Promo", percentage: 10 },
  { name: "PWD", percentage: 2 },
];

const users = [
  ["Luna Graunier", "admin", "Admin", "Active"],
  ["Safia Baig", "safia", "Admin", "Active"],
  ["Juan Dela Cruz", "juan", "Cashier", "Active"],
];

const transactions = [
  ["TX-1048", "10:42 AM", "Cash", "₱497.00"],
  ["TX-1047", "10:18 AM", "GCash", "₱318.00"],
  ["TX-1046", "9:54 AM", "Cash", "₱626.00"],
];

let cart = [];
let selectedCategory = "All Categories";
let discountPercentage = 0;

const currency = (value) =>
  new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP" }).format(value);

function checkoutMarkup() {
  const categories = ["All Categories", ...new Set(products.map((product) => product.category))];
  return `
    <br>
    <button type="button" class="btn-neworder" id="new-order">New Order</button>
    <div class="d-flex align-items-left align-items-md-center flex-column flex-md-row pt-2 pb-4"></div>
    <div class="container-fluid">
      <div class="row">
        <div class="col-md-2" style="max-height: 500px; overflow-y: auto; padding-right: 15px;">
          <h5 class="grid-title" style="color: #276611;">Categories</h5>
          <hr>
          <div class="btn-group-vertical w-100" id="categories-container">
            ${categories.map((category) => `
              <button type="button" class="category-btn${category === selectedCategory ? " active" : ""}" data-category="${category}">
                ${category}
              </button>
            `).join("")}
          </div>
        </div>
        <div class="col-md-10">
          <div class="row">
            <div class="col-md-8" style="max-height: 1000px; overflow-y: auto;">
              <h4 style="color: #f39c12;">Result</h4>
              <hr>
              <div id="products-container" class="row"></div>
            </div>
            <div class="col-md-4" style="max-height: 500px; overflow-y: auto; background: #f8f9fa; padding: 10px; border-radius: 5px; position: sticky; top: 10px;">
              <h5 class="d-flex justify-content-between align-items-center mb-3">
                <span class="text-primary">Your cart</span>
                <span class="badge bg-primary rounded-pill" id="cart-count">0</span>
              </h5>
              <hr>
              <ul class="list-group mb-3">
                <div id="added-items-container"></div>
                <li class="list-group-item d-flex justify-content-between">
                  <span>Discount</span>
                  <strong id="discount-total">0%</strong>
                </li>
                <li class="list-group-item d-flex justify-content-between">
                  <span>Total</span>
                  <strong id="cart-total">₱0.00</strong>
                </li>
              </ul>
              <button class="w-100 btn btn-primary btn-lg" type="button" id="apply-discount">Apply Discount</button>
              <button class="w-100 btn btn-primary btn-lg mt-2" type="button" id="continue-checkout" disabled>Continue to checkout</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function tableMarkup(title, columns, rows) {
  return `
    <br>
    <h4 style="color: #f39c12;">${title}</h4>
    <hr>
    <div class="card demo-table-card">
      <div class="card-header"><h4 class="card-title">Sample records</h4></div>
      <div class="card-body">
        <table class="table table-bordered table-hover">
          <thead class="thead-light"><tr>${columns.map((column) => `<th>${column}</th>`).join("")}</tr></thead>
          <tbody>${rows.map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join("")}</tr>`).join("")}</tbody>
        </table>
      </div>
    </div>
  `;
}

function dashboardMarkup() {
  return `
    <br>
    <h4 style="color: #f39c12;">Dashboard</h4>
    <hr>
    <div class="demo-metrics">
      <div class="card"><span>Users</span><strong>3</strong></div>
      <div class="card"><span>Transactions</span><strong>24</strong></div>
      <div class="card"><span>Products</span><strong>${products.length}</strong></div>
      <div class="card"><span>Sales</span><strong>₱8,452</strong></div>
    </div>
    ${tableMarkup("Latest Transactions", ["Transaction", "Time", "Method", "Total"], transactions)}
  `;
}

function renderProducts() {
  const container = document.getElementById("products-container");
  if (!container) return;
  const visible = selectedCategory === "All Categories"
    ? products
    : products.filter((product) => product.category === selectedCategory);

  container.innerHTML = visible.map((product) => `
    <div class="card">
      <img src="${product.image}" class="card-img-top" alt="${product.name}">
      <div class="card-body">
        <h5 class="card-title">${product.name}</h5>
        <p class="card-text">${product.description}</p>
        <p class="card-text text-success">${currency(product.price)}</p>
        <button class="btn btn-primary" type="button" data-add-product="${product.id}">Add to Cart</button>
      </div>
    </div>
  `).join("");
}

function renderCart() {
  const count = cart.reduce((total, item) => total + item.quantity, 0);
  const subtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);
  const total = subtotal * (1 - discountPercentage / 100);
  document.getElementById("cart-count").textContent = count;
  document.getElementById("discount-total").textContent = `${discountPercentage}%`;
  document.getElementById("cart-total").textContent = currency(total);
  document.getElementById("continue-checkout").disabled = cart.length === 0;
  document.getElementById("added-items-container").innerHTML = cart.map((item) => `
    <li class="cart-item">
      <div>
        <strong>${item.name}</strong>
        <small>${currency(item.price)} each</small>
      </div>
      <div class="cart-item-controls">
        <button type="button" data-change-product="${item.id}" data-change="-1" aria-label="Remove one ${item.name}">−</button>
        <span>${item.quantity}</span>
        <button type="button" data-change-product="${item.id}" data-change="1" aria-label="Add one ${item.name}">+</button>
      </div>
    </li>
  `).join("");
}

function renderPage(page) {
  const content = document.getElementById("page-content");
  document.querySelector(".logo-header .logo").textContent =
    page.charAt(0).toUpperCase() + page.slice(1);
  document.querySelectorAll(".sidebar .nav-item").forEach((item) => {
    item.classList.toggle("active", item.dataset.page === page);
  });

  if (page === "checkout") {
    content.innerHTML = checkoutMarkup();
    renderProducts();
    renderCart();
  } else if (page === "dashboard") {
    content.innerHTML = dashboardMarkup();
  } else if (page === "products") {
    content.innerHTML = tableMarkup(
      "Products",
      ["Product", "Category", "Description", "Price"],
      products.map((item) => [item.name, item.category, item.description, currency(item.price)]),
    );
  } else if (page === "users") {
    content.innerHTML = tableMarkup("Users", ["Name", "Username", "Role", "Status"], users);
  } else if (page === "transactions") {
    content.innerHTML = tableMarkup("Transactions", ["Transaction", "Time", "Method", "Total"], transactions);
  } else if (page === "discounts") {
    content.innerHTML = tableMarkup(
      "Discounts",
      ["Discount", "Percentage", "Status"],
      discounts.map((item) => [item.name, `${item.percentage}%`, "Active"]),
    );
  } else {
    content.innerHTML = tableMarkup(
      "System",
      ["Setting", "Value", "Status"],
      [["Data source", "Static demo data", "Connected"], ["Database", "Not used", "Demo mode"]],
    );
  }
}

function openDiscountModal() {
  document.getElementById("discount-options").innerHTML = discounts.map((discount) => `
    <li class="list-group-item d-flex justify-content-between align-items-center">
      <span>${discount.name} - ${discount.percentage}%</span>
      <button class="btn btn-primary btn-sm" type="button" data-discount="${discount.percentage}">Apply</button>
    </li>
  `).join("");
  $("#discountModal").modal("show");
}

function hideModal(id) {
  const modal = document.getElementById(id);
  modal.classList.remove("show");
  modal.setAttribute("aria-hidden", "true");
  modal.style.display = "none";
  document.body.classList.remove("modal-open");
  document.querySelectorAll(".modal-backdrop").forEach((backdrop) => backdrop.remove());
}

function openCheckoutModal() {
  const subtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);
  const total = subtotal * (1 - discountPercentage / 100);
  document.getElementById("checkout-items").innerHTML = cart.map((item) => `
    <li class="list-group-item d-flex justify-content-between">
      <span>${item.name} × ${item.quantity}</span>
      <strong>${currency(item.price * item.quantity)}</strong>
    </li>
  `).join("") + `
    <li class="list-group-item d-flex justify-content-between">
      <span>Total</span>
      <strong>${currency(total)}</strong>
    </li>
  `;
  document.getElementById("amountPaid").value = total.toFixed(2);
  $("#checkoutModal").modal("show");
}

document.addEventListener("click", (event) => {
  const navItem = event.target.closest(".sidebar .nav-item");
  if (navItem) {
    event.preventDefault();
    renderPage(navItem.dataset.page);
    return;
  }

  const categoryButton = event.target.closest("[data-category]");
  if (categoryButton) {
    selectedCategory = categoryButton.dataset.category;
    document.querySelectorAll("[data-category]").forEach((button) => {
      button.classList.toggle("active", button === categoryButton);
    });
    renderProducts();
    return;
  }

  const addButton = event.target.closest("[data-add-product]");
  if (addButton) {
    const product = products.find((item) => item.id === Number(addButton.dataset.addProduct));
    const existing = cart.find((item) => item.id === product.id);
    if (existing) existing.quantity += 1;
    else cart.push({ ...product, quantity: 1 });
    renderCart();
    return;
  }

  const changeButton = event.target.closest("[data-change-product]");
  if (changeButton) {
    const id = Number(changeButton.dataset.changeProduct);
    const amount = Number(changeButton.dataset.change);
    cart = cart
      .map((item) => item.id === id ? { ...item, quantity: item.quantity + amount } : item)
      .filter((item) => item.quantity > 0);
    renderCart();
    return;
  }

  const discountButton = event.target.closest("[data-discount]");
  if (discountButton) {
    discountPercentage = Number(discountButton.dataset.discount);
    hideModal("discountModal");
    renderCart();
    return;
  }

  if (event.target.closest("#new-order")) {
    cart = [];
    discountPercentage = 0;
    renderCart();
  } else if (event.target.closest("#apply-discount")) {
    openDiscountModal();
  } else if (event.target.closest("#continue-checkout")) {
    openCheckoutModal();
  } else if (event.target.closest("#finalize-payment")) {
    const subtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);
    const total = subtotal * (1 - discountPercentage / 100);
    const amountPaid = Number(document.getElementById("amountPaid").value);
    if (amountPaid < total) {
      alert("Amount paid is lower than the total.");
      return;
    }
    document.getElementById("receipt-content").innerHTML = `
      <p><strong>Demo sale complete</strong></p>
      <p>Total: ${currency(total)}</p>
      <p>Amount paid: ${currency(amountPaid)}</p>
      <p>Change: ${currency(amountPaid - total)}</p>
    `;
    hideModal("checkoutModal");
    $("#receiptModal").modal("show");
    cart = [];
    discountPercentage = 0;
    renderCart();
  }
});

document.querySelector(".sidenav-toggler").addEventListener("click", () => {
  document.documentElement.classList.toggle("nav_open");
});

renderPage("checkout");
