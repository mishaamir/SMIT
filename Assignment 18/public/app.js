const API = "/api";

const elements = {
    totalProducts: document.getElementById("totalProducts"),
    totalUnits: document.getElementById("totalUnits"),
    totalCategories: document.getElementById("totalCategories"),
    inventoryValue: document.getElementById("inventoryValue"),
    productsTable: document.getElementById("productsTable"),
    productCount: document.getElementById("productCount"),
    categoryList: document.getElementById("categoryList"),
    categoryFilter: document.getElementById("categoryFilter"),
    productCategory: document.getElementById("productCategory"),
    searchInput: document.getElementById("searchInput"),
    productModal: document.getElementById("productModal"),
    productForm: document.getElementById("productForm"),
    categoryForm: document.getElementById("categoryForm"),
    toast: document.getElementById("toast")
};

let products = [];
let categories = [];
let editingProductId = null;
let toastTimer;

async function request(url, options = {}) {
    const response = await fetch(`${API}${url}`, {
        headers: { "Content-Type": "application/json" },
        ...options
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Request failed.");
    }

    return result;
}

function showToast(message) {
    elements.toast.textContent = message;
    elements.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => elements.toast.classList.remove("show"), 2800);
}

function formatCurrency(value) {
    return new Intl.NumberFormat("en-PK", {
        style: "currency",
        currency: "PKR",
        maximumFractionDigits: 2
    }).format(Number(value) || 0);
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

function stockStatus(quantity) {
    if (quantity === 0) return '<span class="stock-badge out-stock">Out of stock</span>';
    if (quantity <= 5) return '<span class="stock-badge low-stock">Low stock</span>';
    return '<span class="stock-badge in-stock">In stock</span>';
}

function renderStats() {
    const totalUnits = products.reduce((sum, product) => sum + Number(product.quantity), 0);
    const inventoryValue = products.reduce((sum, product) =>
        sum + Number(product.price) * Number(product.quantity), 0);

    elements.totalProducts.textContent = products.length;
    elements.totalUnits.textContent = totalUnits.toLocaleString("en-PK");
    elements.totalCategories.textContent = categories.length;
    elements.inventoryValue.textContent = formatCurrency(inventoryValue);
}

function renderProducts() {
    const search = elements.searchInput.value.trim().toLowerCase();
    const categoryId = elements.categoryFilter.value;

    const filteredProducts = products.filter(product => {
        const matchesSearch = product.name.toLowerCase().includes(search);
        const matchesCategory = !categoryId || String(product.categoryId) === categoryId;
        return matchesSearch && matchesCategory;
    });

    elements.productCount.textContent = `Showing ${filteredProducts.length} of ${products.length} products`;

    if (!filteredProducts.length) {
        elements.productsTable.innerHTML = '<tr><td colspan="6" class="empty-cell">No products found. Add a product to get started.</td></tr>';
        return;
    }

    elements.productsTable.innerHTML = filteredProducts.map(product => `
        <tr>
            <td>
                <div class="product-cell">
                    <span class="product-symbol">▣</span>
                    <span>${escapeHTML(product.name)}<small>Product ID: #${product.id}</small></span>
                </div>
            </td>
            <td>${escapeHTML(product.category?.name || "Uncategorized")}</td>
            <td>${formatCurrency(product.price)}</td>
            <td>${Number(product.quantity).toLocaleString("en-PK")}</td>
            <td>${stockStatus(Number(product.quantity))}</td>
            <td>
                <div class="actions">
                    <button class="icon-btn" title="Edit product" data-edit="${product.id}">✎</button>
                    <button class="icon-btn" title="Delete product" data-delete="${product.id}">⌫</button>
                </div>
            </td>
        </tr>
    `).join("");
}

function renderCategories() {
    const currentFilter = elements.categoryFilter.value;

    elements.categoryFilter.innerHTML = '<option value="">All categories</option>' +
        categories.map(category => `<option value="${category.id}">${escapeHTML(category.name)}</option>`).join("");

    elements.productCategory.innerHTML = '<option value="">Select a category</option>' +
        categories.map(category => `<option value="${category.id}">${escapeHTML(category.name)}</option>`).join("");

    if (categories.some(category => String(category.id) === currentFilter)) {
        elements.categoryFilter.value = currentFilter;
    }

    if (!categories.length) {
        elements.categoryList.innerHTML = '<div class="empty-note">No categories added yet. Create your first category above.</div>';
        return;
    }

    elements.categoryList.innerHTML = categories.map(category => `
        <div class="category-chip">
            <span>◇</span>
            <strong>${escapeHTML(category.name)}</strong>
            <small>${category.productCount} ${category.productCount === 1 ? "product" : "products"}</small>
        </div>
    `).join("");
}

async function loadDashboard() {
    try {
        const [categoryResult, productResult] = await Promise.all([
            request("/categories"),
            request("/products")
        ]);

        categories = categoryResult.data;
        products = productResult.data;

        renderCategories();
        renderProducts();
        renderStats();
    } catch (error) {
        showToast(error.message);
        elements.productsTable.innerHTML = '<tr><td colspan="6" class="empty-cell">Could not load inventory. Check your server and database connection.</td></tr>';
    }
}

function openModal(product = null) {
    if (!categories.length) {
        showToast("Please add a category before adding a product.");
        document.getElementById("categoryName").focus();
        return;
    }

    editingProductId = product ? product.id : null;
    document.getElementById("modalTitle").textContent = product ? "Edit product" : "Add product";
    document.getElementById("saveProductBtn").textContent = product ? "Save changes" : "Save product";

    document.getElementById("productName").value = product?.name || "";
    document.getElementById("productPrice").value = product?.price || "";
    document.getElementById("productQuantity").value = product?.quantity ?? "";
    elements.productCategory.value = product?.categoryId || "";

    elements.productModal.classList.add("open");
}

function closeModal() {
    elements.productModal.classList.remove("open");
    elements.productForm.reset();
    editingProductId = null;
}

elements.categoryForm.addEventListener("submit", async event => {
    event.preventDefault();

    const name = document.getElementById("categoryName").value.trim();

    try {
        await request("/categories", {
            method: "POST",
            body: JSON.stringify({ name })
        });

        elements.categoryForm.reset();
        showToast("Category added successfully.");
        await loadDashboard();
    } catch (error) {
        showToast(error.message);
    }
});

elements.productForm.addEventListener("submit", async event => {
    event.preventDefault();

    const payload = {
        name: document.getElementById("productName").value.trim(),
        price: document.getElementById("productPrice").value,
        quantity: document.getElementById("productQuantity").value,
        categoryId: Number(elements.productCategory.value)
    };

    try {
        const url = editingProductId ? `/products/${editingProductId}` : "/products";
        const method = editingProductId ? "PUT" : "POST";

        await request(url, {
            method,
            body: JSON.stringify(payload)
        });

        closeModal();
        showToast(editingProductId ? "Product updated successfully." : "Product added successfully.");
        await loadDashboard();
    } catch (error) {
        showToast(error.message);
    }
});

elements.productsTable.addEventListener("click", async event => {
    const editButton = event.target.closest("[data-edit]");
    const deleteButton = event.target.closest("[data-delete]");

    if (editButton) {
        const product = products.find(item => item.id === Number(editButton.dataset.edit));
        if (product) openModal(product);
    }

    if (deleteButton) {
        const id = Number(deleteButton.dataset.delete);
        const product = products.find(item => item.id === id);

        if (!product || !confirm(`Delete "${product.name}" from inventory?`)) return;

        try {
            await request(`/products/${id}`, { method: "DELETE" });
            showToast("Product deleted successfully.");
            await loadDashboard();
        } catch (error) {
            showToast(error.message);
        }
    }
});

document.getElementById("addProductBtn").addEventListener("click", () => openModal());
document.getElementById("closeModalBtn").addEventListener("click", closeModal);
document.getElementById("cancelModalBtn").addEventListener("click", closeModal);
document.getElementById("refreshBtn").addEventListener("click", loadDashboard);
elements.searchInput.addEventListener("input", renderProducts);
elements.categoryFilter.addEventListener("change", renderProducts);

elements.productModal.addEventListener("click", event => {
    if (event.target === elements.productModal) closeModal();
});

loadDashboard();
