const API_URL = "http://https://campus-lost-found-0inu.onrender.com/api";

// Get saved login token
const getToken = () => localStorage.getItem("token");

// Display all lost and found items
async function loadItems() {
    const itemList = document.getElementById("itemList");

    if (!itemList) return;

    try {
        const response = await fetch(`${API_URL}/items`, {
            headers: {
                Authorization: `Bearer ${getToken()}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load items");
        }

        const items = data.items || [];

        itemList.innerHTML = "";

        if (items.length === 0) {
            itemList.innerHTML = "<p>No items available.</p>";
            return;
        }

        items.forEach(item => {
            const card = document.createElement("div");
            card.className = "item-card";

            card.innerHTML = `
                <h3>${escapeHTML(item.itemName)}</h3>
                <p><strong>Category:</strong> ${escapeHTML(item.category)}</p>
                <p><strong>Description:</strong> ${escapeHTML(item.description)}</p>
                <p><strong>Location:</strong> ${escapeHTML(item.location)}</p>
                <p><strong>Type:</strong> ${escapeHTML(item.listingType)}</p>
                <p><strong>Status:</strong> ${escapeHTML(item.status)}</p>
            `;

            itemList.appendChild(card);
        });

    } catch (error) {
        itemList.textContent = error.message;
    }
}

// Prevent HTML injection
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

// Login function
async function loginUser(event) {
    event.preventDefault();

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Login failed");
        }

        localStorage.setItem("token", data.token);

        alert("Login successful!");

        localStorage.setItem("user", JSON.stringify(data.user));

if (data.user.role === "admin") {
    window.location.href = "admin-dashboard.html";
} else if (data.user.role === "student") {
    window.location.href = "student-dashboard.html";
} else {
    alert("User role not recognized");
}

    } catch (error) {
        alert(error.message);
    }
}

// Register function
async function registerUser(event) {
    event.preventDefault();

    const name = document.getElementById("name").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    try {
        const response = await fetch(`${API_URL}/auth/register`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ name, email, password })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Registration failed");
        }

        alert("Registration successful! Please login.");

        window.location.href = "login.html";

    } catch (error) {
        alert(error.message);
    }
}

// Report a lost or found item
async function reportItem(event) {
    event.preventDefault();

    const item = {
        itemName: document.getElementById("itemName").value,
        category: document.getElementById("category").value,
        description: document.getElementById("description").value,
        location: document.getElementById("location").value,
        date: document.getElementById("date").value,
        listingType: document.getElementById("listingType").value
    };

    try {
        const response = await fetch(`${API_URL}/items`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${getToken()}`
            },
            body: JSON.stringify(item)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to report item");
        }

        alert("Item reported successfully!");

        document.getElementById("itemForm").reset();

        loadItems();

    } catch (error) {
        alert(error.message);
    }
}

// Logout
function logoutUser() {
    localStorage.removeItem("token");
    window.location.href = "login.html";
}

// Load items and connect search filters
document.addEventListener("DOMContentLoaded", () => {
    loadItems();

    const searchInput = document.getElementById("searchInput");
    const categoryFilter = document.getElementById("categoryFilter");
    const typeFilter = document.getElementById("typeFilter");

    if (searchInput) {
        searchInput.addEventListener("input", searchAndFilterItems);
    }

    if (categoryFilter) {
        categoryFilter.addEventListener("change", searchAndFilterItems);
    }

    if (typeFilter) {
        typeFilter.addEventListener("change", searchAndFilterItems);
    }
});
// Handle report item form submission
const itemForm = document.getElementById("itemForm");

if (itemForm) {
    itemForm.addEventListener("submit", reportItem);
}
// Search and filter lost and found items
async function searchAndFilterItems() {
    const keyword = document.getElementById("searchInput").value;
    const category = document.getElementById("categoryFilter").value;
    const listingType = document.getElementById("typeFilter").value;

    const params = new URLSearchParams();

    if (keyword) params.append("keyword", keyword);
    if (category) params.append("category", category);
    if (listingType) params.append("listingType", listingType);

    const itemList = document.getElementById("itemList");
    itemList.innerHTML = "<p>Searching items...</p>";

    try {
        const response = await fetch(
            `${API_URL}/items/search?${params.toString()}`
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Search failed");
        }

        displaySearchResults(data.items || []);

    } catch (error) {
        itemList.innerHTML = `<p>${escapeHTML(error.message)}</p>`;
    }
}
// Display filtered search results
function displaySearchResults(items) {
    const itemList = document.getElementById("itemList");

    itemList.innerHTML = "";

    if (items.length === 0) {
        itemList.innerHTML = "<p>No matching items found.</p>";
        return;
    }

    items.forEach(item => {
        const card = document.createElement("div");
        card.className = "item-card";

        card.innerHTML = `
            <h3>${escapeHTML(item.itemName)}</h3>
            <p><strong>Category:</strong> ${escapeHTML(item.category)}</p>
            <p><strong>Description:</strong> ${escapeHTML(item.description)}</p>
            <p><strong>Location:</strong> ${escapeHTML(item.location)}</p>
            <p><strong>Type:</strong> ${escapeHTML(item.listingType)}</p>
            <p><strong>Status:</strong> ${escapeHTML(item.status)}</p>
        `;

        itemList.appendChild(card);
    });
}