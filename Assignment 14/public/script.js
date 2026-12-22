const API_URL = "/api/books";


const booksTable = document.getElementById("booksTable");
const searchInput = document.getElementById("searchInput");
const modal = document.getElementById("bookModal");
const form = document.getElementById("bookForm");
const toast = document.getElementById("toast");


let books = [];
let currentFilter = "all";
let editingId = null;
let toastTimer;


// API Request Function

async function apiRequest(url, options = {}) {

    const response = await fetch(url, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(options.headers || {})
        }
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
        const message = result.message || "Something went wrong. Please try again.";
        throw new Error(message);
    }

    return result;
}


// Toast Notification

function showToast(message) {

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2800);
}


// HTML Escape Function

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    }[char]));
}


// Update Dashboard Statistics

function updateStats() {

    const available = books.filter(
        book => book.available === true
    ).length;

    const categories = new Set(
        books.map(book => String(book.category).toLowerCase())
    );

    document.getElementById("totalBooks").textContent = books.length;

    document.getElementById("availableBooks").textContent = available;

    document.getElementById("unavailableBooks").textContent =
        books.length - available;

    document.getElementById("categoriesCount").textContent =
        categories.size;
}


// Render Books

function renderBooks(list) {

    if (!list.length) {

        booksTable.innerHTML = `
            <tr>
                <td colspan="5" class="empty-cell">
                    <strong>No books found</strong>
                    Try another search or add a new book to your collection.
                </td>
            </tr>
        `;

        document.getElementById("resultCount").textContent = "0 books shown";

        return;
    }

    booksTable.innerHTML = list.map((book, index) => {

        const available = book.available === true;
        const coverClass = `cover-${index % 4}`;

        return `
            <tr>
                <td>
                    <div class="book-cell">

                        <div class="book-cover ${coverClass}">
                            ${escapeHTML((book.title || "B").charAt(0).toUpperCase())}
                        </div>

                        <div>
                            <div class="book-name">
                                ${escapeHTML(book.title)}
                            </div>

                            <div class="book-author">
                                by ${escapeHTML(book.author)}
                            </div>
                        </div>

                    </div>
                </td>

                <td>
                    <span class="category-pill">
                        ${escapeHTML(book.category)}
                    </span>
                </td>

                <td>
                    ${escapeHTML(book.publishedYear)}
                </td>

                <td>
                    <span class="status-pill ${available ? "available" : "unavailable"}">
                        ${available ? "Available" : "Unavailable"}
                    </span>
                </td>

                <td>
                    <div class="row-actions">

                        <button
                            class="icon-btn"
                            title="Edit book"
                            aria-label="Edit book"
                            data-action="edit"
                            data-id="${escapeHTML(book._id)}"
                        >
                            ✎
                        </button>

                        <button
                            class="icon-btn delete"
                            title="Delete book"
                            aria-label="Delete book"
                            data-action="delete"
                            data-id="${escapeHTML(book._id)}"
                        >
                            ⌫
                        </button>

                    </div>
                </td>
            </tr>
        `;

    }).join("");

    document.getElementById("resultCount").textContent =
        `Showing ${list.length} of ${books.length} books`;
}


// Search and Filter Books

function applyFilters() {

    const query = searchInput.value.trim().toLowerCase();

    let filtered = books;

    if (currentFilter === "available") {
        filtered = filtered.filter(book => book.available === true);
    }

    if (query) {
        filtered = filtered.filter(book =>
            String(book.title).toLowerCase().includes(query)
        );
    }

    renderBooks(filtered);
}


// Load Books from Database

async function loadBooks() {

    booksTable.innerHTML = `
        <tr>
            <td colspan="5" class="loading-cell">
                Loading your collection...
            </td>
        </tr>
    `;

    try {

        const result = await apiRequest(API_URL);

        books = result.data || [];

        updateStats();
        applyFilters();

    } catch (error) {

        booksTable.innerHTML = `
            <tr>
                <td colspan="5" class="empty-cell">
                    <strong>Could not load books</strong>
                    ${escapeHTML(error.message)}
                    <br><br>
                    Check that your server and MongoDB are running.
                </td>
            </tr>
        `;

        document.getElementById("resultCount").textContent =
            "Database connection unavailable";

        showToast("Could not connect to the API");
    }
}


// Book Modal

function openModal(book = null) {

    editingId = book ? book._id : null;

    form.reset();

    document.getElementById("formError").textContent = "";

    document.getElementById("modalTitle").textContent =
        book ? "Edit book details" : "Add a new book";

    document.getElementById("saveBtn").textContent =
        book ? "Save changes" : "Save book";

    if (book) {

        form.elements.title.value = book.title;
        form.elements.author.value = book.author;
        form.elements.category.value = book.category;
        form.elements.publishedYear.value = book.publishedYear;
        form.elements.available.value = String(book.available);
    }

    modal.classList.add("show");
    modal.setAttribute("aria-hidden", "false");

    form.elements.title.focus();
}


// Close Book Modal

function closeModal() {

    modal.classList.remove("show");
    modal.setAttribute("aria-hidden", "true");

    editingId = null;
}


// Form Submission

form.addEventListener("submit", async event => {

    event.preventDefault();

    const formData = new FormData(form);

    const data = {
        title: formData.get("title").trim(),
        author: formData.get("author").trim(),
        category: formData.get("category").trim(),
        publishedYear: Number(formData.get("publishedYear")),
        available: formData.get("available") === "true"
    };

    const currentYear = new Date().getFullYear();

    if (!data.title || !data.author || !data.category) {

        document.getElementById("formError").textContent =
            "Please complete all required fields.";

        return;
    }

    if (
        !Number.isInteger(data.publishedYear) ||
        data.publishedYear < 1 ||
        data.publishedYear > currentYear
    ) {

        document.getElementById("formError").textContent =
            `Enter a valid year between 1 and ${currentYear}.`;

        return;
    }

    const saveButton = document.getElementById("saveBtn");

    const wasEditing = Boolean(editingId);

    saveButton.disabled = true;
    saveButton.textContent = "Saving...";

    try {

        if (editingId) {

            await apiRequest(`${API_URL}/${editingId}`, {
                method: "PUT",
                body: JSON.stringify(data)
            });

            showToast("Book details updated successfully");

        } else {

            await apiRequest(API_URL, {
                method: "POST",
                body: JSON.stringify(data)
            });

            showToast("New book added successfully");
        }

        closeModal();

        await loadBooks();

    } catch (error) {

        document.getElementById("formError").textContent = error.message;

    } finally {

        saveButton.disabled = false;

        saveButton.textContent = wasEditing ? "Save changes" : "Save book";
    }
});


// Edit and Delete Books

booksTable.addEventListener("click", async event => {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const book = books.find(item => item._id === button.dataset.id);

    if (!book) return;

    if (button.dataset.action === "edit") {

        openModal(book);

    } else if (button.dataset.action === "delete") {

        const confirmed = confirm(
            `Delete "${book.title}" from your library?`
        );

        if (!confirmed) return;

        try {

            await apiRequest(`${API_URL}/${book._id}`, {
                method: "DELETE"
            });

            showToast("Book deleted successfully");

            await loadBooks();

        } catch (error) {

            showToast(error.message);
        }
    }
});


// Button Event Listeners

document.getElementById("addBookBtn").addEventListener(
    "click",
    () => openModal()
);

document.getElementById("closeModal").addEventListener(
    "click",
    closeModal
);

document.getElementById("cancelBtn").addEventListener(
    "click",
    closeModal
);

document.getElementById("refreshBtn").addEventListener(
    "click",
    loadBooks
);


// Modal Event Listeners

modal.addEventListener("click", event => {

    if (event.target === modal) {
        closeModal();
    }
});

document.addEventListener("keydown", event => {

    if (event.key === "Escape") {
        closeModal();
    }
});


// Search Event Listener

searchInput.addEventListener("input", applyFilters);


// Filter Buttons

document.querySelectorAll(".filter-btn").forEach(button => {

    button.addEventListener("click", () => {

        currentFilter = button.dataset.filter;

        document.querySelectorAll(".filter-btn").forEach(item => {
            item.classList.toggle("active", item === button);
        });

        document.querySelectorAll(".nav-link").forEach(item => {
            item.classList.remove("active");
        });

        applyFilters();

        document.getElementById("tableTitle").textContent =
            currentFilter === "available" ? "Available books" : "All books";
    });
});


// Sidebar Navigation

document.querySelectorAll(".nav-link").forEach(link => {

    link.addEventListener("click", () => {

        document.querySelectorAll(".nav-link").forEach(item => {
            item.classList.toggle("active", item === link);
        });

        currentFilter = link.dataset.view;

        document.querySelectorAll(".filter-btn").forEach(item => {
            item.classList.toggle(
                "active",
                item.dataset.filter === currentFilter
            );
        });

        document.getElementById("tableTitle").textContent =
            currentFilter === "available" ? "Available books" : "All books";

        document.getElementById("crumbTitle").textContent =
            link.textContent.trim();

        applyFilters();

        document.getElementById("sidebar").classList.remove("open");
    });
});


// Mobile Menu

document.getElementById("menuBtn").addEventListener("click", () => {

    document.getElementById("sidebar").classList.toggle("open");
});


// Initialize Application

loadBooks();


// Profile Menu

const profileMenu = document.getElementById("profileMenu");
const profileBtn = document.getElementById("profileBtn");
const topProfileBtn = document.getElementById("topProfileBtn");

function toggleProfile() {

    profileMenu.classList.toggle("show");
}

profileBtn.addEventListener("click", toggleProfile);
topProfileBtn.addEventListener("click", toggleProfile);

profileBtn.addEventListener("keydown", event => {

    if (event.key === "Enter" || event.key === " ") {

        event.preventDefault();
        toggleProfile();
    }
});


// Close Profile Menu 

document.addEventListener("click", event => {

    if (
        !profileMenu.contains(event.target) &&
        !profileBtn.contains(event.target) &&
        !topProfileBtn.contains(event.target)
    ) {

        profileMenu.classList.remove("show");
    }
});


// Information Popup

const infoModal = document.getElementById("infoModal");
const infoTitle = document.getElementById("infoTitle");
const infoText = document.getElementById("infoText");

function showInfo(title, message) {

    infoTitle.textContent = title;
    infoText.textContent = message;

    infoModal.classList.add("show");
    profileMenu.classList.remove("show");
}


// Profile Details Button

document.getElementById("profileDetailsBtn").addEventListener("click", () => {

    showInfo(
        "My Profile",
        "Name: Library Manager\nRole: Administrator\nSystem: Libra Library Management"
    );
});


// Administrator Details Button

document.getElementById("adminDetailsBtn").addEventListener("click", () => {

    showInfo(
        "Administrator",
        "You are managing the library collection. You can add, edit, delete and search books."
    );
});


// About Library Button

document.getElementById("aboutBtn").addEventListener("click", () => {

    showInfo(
        "About Libra",
        "Libra is a Library Management System connected to MongoDB. It helps organize and manage books."
    );
});


// Close Information Modal

document.getElementById("closeInfoModal").addEventListener("click", () => {

    infoModal.classList.remove("show");
});

infoModal.addEventListener("click", event => {

    if (event.target === infoModal) {
        infoModal.classList.remove("show");
    }
});
