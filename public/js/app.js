//* Cms -> Content Management System

import { data } from "./data.js";

const toggleMenu = document.querySelector(".toggle-sidebar");
const modalScreen = document.querySelector(".modal-screen");
const editProductModal = document.querySelector(".edit-product");
const latestUsersContainer = document.querySelector(".user-data_container");
const homePageProductsCO = document.querySelector(".product_table");
const createUserBtn = document.querySelector("#create-user");
const createProductBtn = document.querySelector("#create-product");

// ------------------------------------------------------
//  EDIT PRODUCT
// ------------------------------------------------------
function editProduct(productId, product) {
  editProductModal.classList.remove("hidden");

  const titleInput = document.getElementById("product-title");
  const priceInput = document.getElementById("product-price");
  const slugInput = document.getElementById("product-shortName");
  const submitBtn = editProductModal.querySelector(".submit");
  const cancelBtn = editProductModal.querySelector(".cancel");

  const mainProduct = data.products.find((p) => p.id === productId);
  if (!mainProduct) return;

  titleInput.value = product.title;
  priceInput.value = product.price;
  slugInput.value = product.slug;

  cancelBtn.onclick = () => editProductModal.classList.add("hidden");

  submitBtn.onclick = () => {
    const title = titleInput.value.trim();
    const price = Number(priceInput.value);
    const slug = slugInput.value.trim();

    if (title && slug && !isNaN(price) && price > 0) {
      mainProduct.title = title;
      mainProduct.price = price;
      mainProduct.slug = slug;

      saveProducts(data.products);
      setupPagination(data.products);

      editProductModal.classList.add("hidden");
      showToast("ثبت با موفقیت انجام شد", "success");
    } else {
      showToast("همه فیلدها را پر کنید", "failed");
    }
  };
}

// ------------------------------------------------------
//  EDIT USER
// ------------------------------------------------------
function editUser(userId, user) {
  const editModal = document.querySelector(".edit-user_modal");
  const cancelBtn = document.querySelector(".cancel-edit-btn");

  const nameInput = editModal.querySelector("#user-fullName");
  const usernameInput = editModal.querySelector("#user-username");
  const emailInput = editModal.querySelector("#user-email");
  const passInput = editModal.querySelector("#user-password");
  const submitBtn = editModal.querySelector(".submit");

  const mainUser = data.users.find((u) => u.id === userId);
  if (!mainUser) return;

  cancelBtn.onclick = () => {
    editModal.classList.add("hidden");
  };
  editModal.classList.remove("hidden");

  nameInput.value = user.name;
  usernameInput.value = user.username;
  emailInput.value = user.email;
  passInput.value = user.password;

  submitBtn.onclick = () => {
    mainUser.name = nameInput.value.trim();
    mainUser.username = usernameInput.value.trim();
    mainUser.email = emailInput.value.trim();
    mainUser.password = passInput.value.trim();

    saveUsers(data.users);
    setupUserPagination(data.users);

    editModal.classList.add("hidden");
  };
}

// ------------------------------------------------------
//  SHOW PRODUCTS (home + products page)
// ------------------------------------------------------
function showProducts(products) {
  if (homePageProductsCO) {
    homePageProductsCO.innerHTML = "";
    if (products) {
      products.forEach((product) => {
        homePageProductsCO.insertAdjacentHTML(
          "beforeend",
          `
      <div class="tableRow" id="${product.id}">
        <p>${product.title}</p>
        <p>${product.price.toLocaleString()}</p>
        <p>${product.slug}</p>
        <div class="product-manage">
          <button class="edit-btn"><i class="fas fa-edit"></i></button>
          <button class="remove-btn"><i class="fas fa-trash-alt"></i></button>
        </div>
      </div>`
        );

        const row = homePageProductsCO.lastElementChild;
        row.querySelector(".edit-btn").onclick = () =>
          editProduct(product.id, product);
        row.querySelector(".remove-btn").onclick = () =>
          removeProduct(product.id);
      });
    }
  }

  // شمارنده فقط در صفحه محصولات
}

// ------------------------------------------------------
//  SHOW USERS (home + users page) — FIXED
// ------------------------------------------------------
function showUsers(users) {
  const usersCounts = document.querySelectorAll(".users-data");
  const table = document.querySelector(".user-info");

  // صفحه users
  if (window.location.pathname === "/dashboard/users/") {
    if (table) table.innerHTML = "";

    users.forEach((user) => {
      table.insertAdjacentHTML(
        "beforeend",
        `
        <div class="tableRow">
          <p>${user.name}</p>
          <p>${user.username}</p>
          <p>${user.email}</p>
          <p>${user.password}</p>
          <div class="product-manage">
            <button class="edit-btn"><i class="fas fa-edit"></i></button>
            <button class="remove-btn remove-user-btn"><i class="fas fa-ban"></i></button>
          </div>
        </div>`
      );

      const row = table.lastElementChild;
      row.querySelector(".edit-btn").onclick = () => editUser(user.id, user);
      row.querySelector(".remove-user-btn").onclick = () => removeUser(user.id);
    });
  }

  // صفحه اصلی (Home)
  if (latestUsersContainer) {
    latestUsersContainer.innerHTML = "";
    users.forEach((user) => {
      latestUsersContainer.insertAdjacentHTML(
        "beforeend",
        `
        <article>
          <span class="icon-card"><i class="fa-solid fa-user"></i></span>
          <div>
            <p>${user.name}</p>
            <p>${user.email}</p>
          </div>
        </article>`
      );
    });
  }

  // شمارنده تعداد کاربران — همیشه از localStorage
  const realUsers = JSON.parse(localStorage.getItem("users")) || [];

  if (window.location.pathname === "/dashboard/users/") {
    usersCounts.forEach((c) => (c.textContent = realUsers.length));
  } else {
    usersCounts.forEach((c) => (c.textContent = ""));
  }
}

// ------------------------------------------------------
//  REMOVE PRODUCT
// ------------------------------------------------------
function removeProduct(productId) {
  // open confirmation modal
  const modal = document.querySelector(".product-remove_modal");
  const cancelBtn = modal.querySelector(".cancel-remove");
  const submitBtn = modal.querySelector(".submit-remove");

  modal.classList.remove("hidden");

  // cancel → close modal
  cancelBtn.onclick = () => modal.classList.add("hidden");

  // confirm → remove product
  submitBtn.onclick = () => {
    // read products from localStorage
    let products = JSON.parse(localStorage.getItem("products")) || [];

    // filter out the product by id
    products = products.filter((p) => String(p.id) !== String(productId));

    // save updated list + length
    saveProducts(products);
    saveProductLength(products.length);

    // re-render depending on current page
    if (window.location.pathname === "/dashboard/products/") {
      setupPagination(products);
    } else {
      showProducts(products.slice(0, 6));
    }

    // close modal + show success toast + update counter
    modal.classList.add("hidden");
    showToast("Product removed successfully", "success");
    showProductsLength(products.length);
  };
}

// ------------------------------------------------------
//  REMOVE USER
// ------------------------------------------------------
function removeUser(userId) {
  const modal = document.querySelector(".remove-user_modal");
  const cancelBtn = modal.querySelector(".cancel-remove-user");
  const submitBtn = modal.querySelector(".submit-remove-user");

  modal.classList.remove("hidden");

  cancelBtn.onclick = () => modal.classList.add("hidden");

  submitBtn.onclick = () => {
    // دریافت کاربران از localStorage (تنها منبع قابل اعتماد)
    let users = JSON.parse(localStorage.getItem("users")) || [];

    // حذف کاربر از آرایه
    users = users.filter((u) => String(u.id) !== String(userId));

    // ذخیره مجدد
    saveUsers(users);
    saveUserLength(users.length);

    // رندر دوباره بسته به صفحه جاری
    if (window.location.pathname === "/dashboard/users/") {
      setupUserPagination(users); // صفحه‌بندی صفحه کاربران
    } else {
      showUsers(users.slice(0, 6)); // صفحه اصلی فقط 6 کاربر جدید
    }

    showUsersLength(users.length); // بروزرسانی شمارنده

    modal.classList.add("hidden");
    showToast("کاربر با موفقیت حذف شد", "success");
  };
}

// ------------------------------------------------------
//  SHOW TOAST MASAGE
// ------------------------------------------------------
function showToast(message, type = "failed", duration = 3000) {
  const toastContainer = document.querySelector(".toast");
  const toastContent = document.querySelector(".toast-content");
  const toastProgress = document.querySelector(".toast-progress");

  toastContainer.classList.remove("hidden", "success", "failed");
  toastContainer.classList.add(type);
  toastContent.textContent = message;

  let progress = 0;
  const step = 100 / (duration / 30); // هر 30ms یک بار

  const interval = setInterval(() => {
    progress += step;
    toastProgress.style.width = `${progress}%`;

    if (progress >= 100) {
      clearInterval(interval);
      toastContainer.classList.add("hidden");
    }
  }, 30);
}

// ------------------------------------------------------
//  ADD USER
// ------------------------------------------------------
function addUser() {
  const modal = document.querySelector(".create-user_modal");

  const name = modal.querySelector("#user-fullName");
  const username = modal.querySelector("#user-username");
  const email = modal.querySelector("#user-email");
  const password = modal.querySelector("#user-password");

  const cancelBtn = modal.querySelector(".cancel-create_btn");
  const submitBtn = modal.querySelector(".submit-create_btn");

  modal.classList.remove("hidden");
  cancelBtn.onclick = () => modal.classList.add("hidden");

  submitBtn.onclick = (e) => {
    e.preventDefault();

    if (!name.value || !username.value || !email.value || !password.value) {
      showToast("لطفا همه فیلدها را پر کنید", "failed");
      return;
    }

    // دریافت لیست واقعی کاربران از localStorage
    let users = JSON.parse(localStorage.getItem("users")) || [];

    const newUser = {
      id: Date.now(),
      name: name.value,
      username: username.value,
      email: email.value,
      password: password.value,
    };

    // اضافه کردن به آرایه
    users.push(newUser);

    // ذخیره در localStorage
    saveUsers(users);
    saveUserLength(users.length);

    // بروزرسانی صفحه کاربران
    if (window.location.pathname === "/dashboard/users/") {
      setupUserPagination(users); // صفحه‌بندی جدید
      showUsers(users.slice(0, 6)); // نمایش کاربران
    } else {
      // صفحه اصلی فقط 6 کاربر
      showUsers(users.slice(0, 6));
    }

    // بروزرسانی شمارنده
    showUsersLength(users.length);

    modal.classList.add("hidden");
    showToast("کاربر با موفقیت اضافه شد", "success");
  };
}

// ------------------------------------------------------
//  ADD PRODUCT
// ------------------------------------------------------
function addProduct() {
  const modal = document.querySelector(".create-product_modal");

  const title = modal.querySelector("#product-title");
  const price = modal.querySelector("#product-price");
  const shortName = modal.querySelector("#product-shortName");

  const cancelBtn = modal.querySelector(".cancel-create_btn");
  const submitBtn = modal.querySelector(".submit-create_btn");

  modal.classList.remove("hidden");
  cancelBtn.onclick = () => modal.classList.add("hidden");

  submitBtn.onclick = (e) => {
    e.preventDefault();

    if (!title.value || !price.value || !shortName.value) {
      showToast("لطفا همه موارد خواسته شده را پر کنید", "failed");
      return;
    }

    const newProduct = {
      id: Date.now(),
      title: title.value,
      price: Number(price.value), // ← اصلاح شد
      slug: shortName.value,
    };

    data.products.push(newProduct);

    saveProducts(data.products);
    saveProductLength(data.products.length);

    // صفحه محصولات → صفحه‌بندی
    if (window.location.pathname === "/dashboard/products/") {
      setupPagination(data.products);
    }
    // صفحه اصلی → فقط ۶ محصول
    else {
      showProducts(data.products.slice(0, 6));
    }

    showProductsLength(data.products.length);
    modal.classList.add("hidden");
    showToast("محصول با موفقیت اضافه شد", "success");
  };
}

// ------------------------------------------------------
//  PAGINATION PRODUCTS
// ------------------------------------------------------
const PRODUCTS_PER_PAGE = 6;
let currentPage = 1;

function setupPagination(products) {
  const pagination = document.querySelector(".pagination");

  // مسیر صحیح صفحه محصولات
  const isProductsPage =
    window.location.pathname === "/dashboard/products/" ||
    window.location.pathname === "/dashboard/products/index.html";

  if (!pagination || !isProductsPage) return;

  const totalPages = Math.ceil(products.length / PRODUCTS_PER_PAGE);
  pagination.innerHTML = "";

  for (let i = 1; i <= totalPages; i++) {
    const page = document.createElement("span");
    page.className = "page";
    page.textContent = i;

    if (currentPage === i) page.classList.add("active");

    page.onclick = () => {
      currentPage = i;
      updateProductView(products);
      updateActivePage();
    };

    pagination.appendChild(page);
  }

  updateProductView(products);
}

function updateProductView(products) {
  const start = (currentPage - 1) * PRODUCTS_PER_PAGE;
  const end = start + PRODUCTS_PER_PAGE;
  const pageProducts = products.slice(start, end);
  const allProducts = products;

  showProducts(pageProducts, allProducts);
}

function updateActivePage() {
  document
    .querySelectorAll(".pagination .page")
    .forEach((p, i) => p.classList.toggle("active", i + 1 === currentPage));
}

// ------------------------------------------------------
//  PAGINATION USERS
// ------------------------------------------------------
// --- CLEAN & FIXED USER PAGINATION (FINAL) ---
// -----------------------------
// PAGINATION USERS (FIXED)
// -----------------------------
const USERS_PER_PAGE = 6;
let currentUserPage = 1;

function setupUserPagination(users) {
  const pagination = document.querySelector(".user-pagination");

  const isUsersPage =
    window.location.pathname === "/dashboard/users/" ||
    window.location.pathname === "/dashboard/users/index.html";

  if (!pagination || !isUsersPage) return;

  const totalPages = Math.ceil(users.length / USERS_PER_PAGE); // ✔ درست شد
  pagination.innerHTML = "";

  for (let i = 1; i <= totalPages; i++) {
    const page = document.createElement("span");
    page.className = "page";
    page.textContent = i;

    if (currentUserPage === i) page.classList.add("active");

    page.onclick = () => {
      currentUserPage = i;
      updateUserView(users); // ✔ نام درست
      updateUserActivePage();
    };

    pagination.appendChild(page);
  }

  updateUserView(users);
}

function updateUserView(users) {
  const start = (currentUserPage - 1) * USERS_PER_PAGE; // ✔ درست شد
  const end = start + USERS_PER_PAGE;

  const pageUsers = users.slice(start, end);
  showUsers(pageUsers);
}

function updateUserActivePage() {
  document
    .querySelectorAll(".user-pagination .page")
    .forEach((p, i) => p.classList.toggle("active", i + 1 === currentUserPage));
}

// ------------------------------------------------------
// LOCAL STORAGE
// ------------------------------------------------------
function saveProducts(products) {
  localStorage.setItem("products", JSON.stringify(products));
}

function saveUsers(users) {
  localStorage.setItem("users", JSON.stringify(users));
}

function saveProductLength(pLength) {
  localStorage.setItem("productLength", JSON.stringify(pLength));
}

function saveUserLength(userLengh) {
  localStorage.setItem("usersLength", JSON.stringify(userLengh));
}

// ------------------------------------------------------
// SHOW PRODUCT LENGTH
// ------------------------------------------------------
function showProductsLength(ProductsLength) {
  const ProductLenghtElem = document.querySelectorAll(".products-data");

  ProductLenghtElem.forEach((Plength) => {
    Plength.textContent = ProductsLength;
  });
}
// ------------------------------------------------------
// SHOW USER LENGTH
// ------------------------------------------------------
function showUsersLength(userLength) {
  const userLenghtElems = document.querySelectorAll(".users-data");

  userLenghtElems.forEach((e) => {
    e.textContent = userLength;
  });
}
// ------------------------------------------------------
// INITIAL LOAD
// ------------------------------------------------------
window.getDataFromLstorage = function () {
  const productLength = JSON.parse(localStorage.getItem("productLength"));
  const usersLength = JSON.parse(localStorage.getItem("usersLength")); // ← اصلاح شد

  showProductsLength(productLength);
  showUsersLength(usersLength);

  const products = JSON.parse(localStorage.getItem("products")) || [];
  const users = JSON.parse(localStorage.getItem("users")) || [];

  if (window.location.pathname === "/dashboard/products/") {
    setupPagination(products);
  } else {
    showProducts(products.slice(0, 6));
  }

  if (window.location.pathname === "/dashboard/users/") {
    setupUserPagination(users);
  } else {
    showUsers(users.slice(0, 6));
  }
};

// ------------------------------------------------------
// مدیریت لود و ویرایش دیتا
// ------------------------------------------------------

toggleMenu.onclick = () =>
  document.querySelector(".sidebar").classList.toggle("open");

if (window.location.pathname === "/index.html") {
  if (window.location.pathname === "/dashboard/users/") {
    createUserBtn.onclick = addUser;
  }
}
if (window.location.pathname === "/dashboard/users/") {
  createUserBtn.onclick = addUser;
}
if (window.location.pathname === "/dashboard/products/") {
  createProductBtn.onclick = addProduct;
}

document.addEventListener("DOMContentLoaded", () => {
  if (!localStorage.getItem("products")) {
    localStorage.setItem("products", JSON.stringify(data.products));
    localStorage.setItem("productLength", data.products.length);
  }

  if (!localStorage.getItem("users")) {
    localStorage.setItem("users", JSON.stringify(data.users));
    localStorage.setItem("usersLength", data.users.length);
  }

  getDataFromLstorage();
});
