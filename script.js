// =========================
// PRODUCT DATA
// =========================

const defaultProducts = [
    {
        id: 1,
        name: "เต็นท์ Nature Explorer",
        category: "tent",
        categoryName: "เต็นท์",
        price: 2590,
        image: "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 2,
        name: "กระเป๋า Hiking Pro",
        category: "bag",
        categoryName: "กระเป๋า",
        price: 1890,
        image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 3,
        name: "โคมไฟ Camping Light",
        category: "light",
        categoryName: "ไฟแคมป์",
        price: 790,
        image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 4,
        name: "ชุดอุปกรณ์ทำอาหาร",
        category: "cooking",
        categoryName: "อุปกรณ์ทำอาหาร",
        price: 1290,
        image: "https://images.unsplash.com/photo-1559737558-2f5a8b6b6e?auto=format&fit=crop&w=600&q=80"
    }
];

let products = JSON.parse(localStorage.getItem("campcraft-products")) || defaultProducts;


// =========================
// DOM ELEMENTS
// =========================

const productGrid = document.getElementById("product-grid");
const searchInput = document.getElementById("search-input");

const cartCount = document.getElementById("cart-count");
const cartPanel = document.getElementById("cart-panel");
const cartItems = document.getElementById("cart-items");
const cartTotal = document.getElementById("cart-total");

const cartBtn = document.getElementById("cart-btn");
const closeCartBtn = document.getElementById("close-cart");

const searchBtn = document.getElementById("search-btn");

// =========================
// CART DATA
// =========================

let cart = [];


// =========================
// RENDER PRODUCTS
// =========================

function renderProducts(productList) {

    productGrid.innerHTML = "";

    if (productList.length === 0) {
        productGrid.innerHTML = "<p>ไม่พบสินค้า</p>";
        return;
    }

    productList.forEach(product => {

        const card = document.createElement("div");

        card.className = "product-card";

        card.innerHTML = `
            <img
                src="${product.image}"
                alt="${product.name}"
                class="product-image"
            >

            <div class="product-info">
                <span class="product-category">
                    ${product.categoryName}
                </span>

                <h3>${product.name}</h3>

                <p class="product-price">
                    ${product.price.toLocaleString()} บาท
                </p>

                <button
                    class="add-cart-btn"
                    data-id="${product.id}"
                >
                    เพิ่มลงตะกร้า
                </button>
            </div>
        `;

        productGrid.appendChild(card);

    });

}


// =========================
// ADD TO CART
// =========================

productGrid.addEventListener("click", function(event) {

    const button = event.target.closest(".add-cart-btn");

    if (!button) return;

    const productId = Number(button.dataset.id);

    const product = products.find(p => p.id === productId);

    if (!product) return;

    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }

    renderCart();

});


// =========================
// RENDER CART
// =========================

function renderCart() {

    cartItems.innerHTML = "";

    let total = 0;
    let count = 0;

    cart.forEach(item => {

        total += item.price * item.quantity;
        count += item.quantity;

        const cartItem = document.createElement("div");

        cartItem.className = "cart-item";

        cartItem.innerHTML = `
            <div>
                <h4>${item.name}</h4>
                <p>
                    ${item.price.toLocaleString()} บาท
                    × ${item.quantity}
                </p>
            </div>

            <button
                class="remove-item"
                data-id="${item.id}"
            >
                ลบ
            </button>
        `;

        cartItems.appendChild(cartItem);

    });

    cartCount.textContent = count;

    cartTotal.textContent = total.toLocaleString();

}


// =========================
// REMOVE CART ITEM
// =========================

cartItems.addEventListener("click", function(event) {

    const button = event.target.closest(".remove-item");

    if (!button) return;

    const productId = Number(button.dataset.id);

    cart = cart.filter(item => item.id !== productId);

    renderCart();

});


// =========================
// OPEN / CLOSE CART
// =========================

cartBtn.addEventListener("click", function() {
    cartPanel.classList.add("active");
});

closeCartBtn.addEventListener("click", function() {
    cartPanel.classList.remove("active");
});


// =========================
// SEARCH PRODUCTS
// =========================

searchInput.addEventListener("input", function() {

    const keyword = searchInput.value.trim().toLowerCase();

    const filteredProducts = products.filter(product =>
        product.name.toLowerCase().includes(keyword) ||
        product.categoryName.toLowerCase().includes(keyword)
    );

    renderProducts(filteredProducts);

});


// Search button scrolls to search input
searchBtn.addEventListener("click", function() {

    searchInput.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

    searchInput.focus();

});


// =========================
// CATEGORY FILTER
// =========================

document.querySelectorAll(".category-item").forEach(categoryItem => {

    categoryItem.addEventListener("click", function() {

        const category = categoryItem.dataset.category;

        const filteredProducts = products.filter(product =>
            product.category === category
        );

        renderProducts(filteredProducts);

    });

});


// =========================
// ADMIN PANEL
// =========================

const ADMIN_PASSWORD = "121252";

const adminOpenBtn = document.getElementById("admin-open-btn");
const adminLoginModal = document.getElementById("admin-login-modal");
const adminDashboard = document.getElementById("admin-dashboard");
const adminLoginForm = document.getElementById("admin-login-form");
const adminPassword = document.getElementById("admin-password");
const adminError = document.getElementById("admin-error");
const adminProductForm = document.getElementById("admin-product-form");
const adminProductList = document.getElementById("admin-product-list");

const categoryNames = {
    tent: "เต็นท์",
    bag: "กระเป๋า",
    light: "ไฟแคมป์",
    cooking: "อุปกรณ์ทำอาหาร"
};

function saveProducts() {
    localStorage.setItem("campcraft-products", JSON.stringify(products));
}

function openAdminDashboard() {
    adminLoginModal.classList.remove("active");
    adminDashboard.classList.add("active");
    renderAdminProducts();
}

function renderAdminProducts() {
    adminProductList.innerHTML = "";

    products.forEach(product => {
        const item = document.createElement("div");
        item.className = "admin-product-row";
        item.innerHTML = `
            <div class="admin-product-copy">
                <strong>${product.name}</strong>
                <span>${product.categoryName} · ${product.price.toLocaleString()} บาท</span>
            </div>
            <div class="admin-product-actions">
                <button type="button" class="admin-edit-btn" data-id="${product.id}">แก้ไข</button>
                <button type="button" class="admin-delete-btn" data-id="${product.id}">ลบ</button>
            </div>
        `;
        adminProductList.appendChild(item);
    });
}

adminOpenBtn.addEventListener("click", () => {
    adminError.textContent = "";
    adminPassword.value = "";
    adminLoginModal.classList.add("active");
    adminPassword.focus();
});

document.getElementById("close-admin-login").addEventListener("click", () => {
    adminLoginModal.classList.remove("active");
});

document.getElementById("close-admin-dashboard").addEventListener("click", () => {
    adminDashboard.classList.remove("active");
});

adminLoginForm.addEventListener("submit", event => {
    event.preventDefault();

    if (adminPassword.value === ADMIN_PASSWORD) {
        openAdminDashboard();
    } else {
        adminError.textContent = "รหัสผ่านไม่ถูกต้อง";
        adminPassword.select();
    }
});

adminProductForm.addEventListener("submit", event => {
    event.preventDefault();

    const idInput = document.getElementById("admin-product-id");
    const nameInput = document.getElementById("admin-product-name");
    const priceInput = document.getElementById("admin-product-price");
    const categoryInput = document.getElementById("admin-product-category");
    const imageInput = document.getElementById("admin-product-image");

    const category = categoryInput.value;
    const productData = {
        id: idInput.value ? Number(idInput.value) : Date.now(),
        name: nameInput.value.trim(),
        category,
        categoryName: categoryNames[category],
        price: Number(priceInput.value),
        image: pendingProductImage || imageInput.value.trim() || "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=600&q=80"
    };

    if (idInput.value) {
        products = products.map(product => product.id === Number(idInput.value) ? productData : product);
    } else {
        products.push(productData);
    }

    saveProducts();
    adminProductForm.reset();
    pendingProductImage = "";
    adminImagePreview.removeAttribute("src");
    adminImagePreview.classList.remove("active");
    idInput.value = "";
    document.getElementById("admin-save-btn").textContent = "เพิ่มสินค้า";
    renderAdminProducts();
    renderProducts(products);
});

adminProductList.addEventListener("click", event => {
    const editButton = event.target.closest(".admin-edit-btn");
    const deleteButton = event.target.closest(".admin-delete-btn");

    if (editButton) {
        const product = products.find(item => item.id === Number(editButton.dataset.id));
        if (!product) return;

        document.getElementById("admin-product-id").value = product.id;
        document.getElementById("admin-product-name").value = product.name;
        document.getElementById("admin-product-price").value = product.price;
        document.getElementById("admin-product-category").value = product.category;
        document.getElementById("admin-product-image").value = product.image.startsWith("data:") ? "" : product.image;
        pendingProductImage = "";
        adminImagePreview.src = product.image;
        adminImagePreview.classList.add("active");
        document.getElementById("admin-save-btn").textContent = "บันทึกการแก้ไข";
    }

    if (deleteButton) {
        products = products.filter(item => item.id !== Number(deleteButton.dataset.id));
        saveProducts();
        renderAdminProducts();
        renderProducts(products);
    }
});

document.getElementById("admin-logout-btn").addEventListener("click", () => {
    adminDashboard.classList.remove("active");
});

// =========================
// INITIALIZE
// =========================

let storedProducts = localStorage.getItem("campcraft-products");
if (storedProducts) {
    products = JSON.parse(storedProducts);
}

renderProducts(products);
renderCart();

let pendingProductImage = "";

const adminProductFile = document.getElementById("admin-product-file");
const adminImagePreview = document.getElementById("admin-image-preview");

adminProductFile.addEventListener("change", event => {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
        alert("กรุณาเลือกไฟล์รูปภาพ");
        return;
    }

    if (file.size > 2 * 1024 * 1024) {
        alert("รูปภาพต้องมีขนาดไม่เกิน 2 MB");
        adminProductFile.value = "";
        return;
    }

    const reader = new FileReader();
    reader.onload = () => {
        pendingProductImage = reader.result;
        adminImagePreview.src = pendingProductImage;
        adminImagePreview.classList.add("active");
        document.getElementById("admin-product-image").value = "";
    };
    reader.readAsDataURL(file);
});
