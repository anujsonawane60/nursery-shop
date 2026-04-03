// ===== NurseryShop - Main App JS =====
// Uses localStorage to store data (same JSON structure as data/*.json)
// Later: replace localStorage calls with API calls to backend + DB

// ---------- INIT: Load default users into localStorage if first visit ----------
function initDefaultData() {
    if (!localStorage.getItem("ns_users")) {
        const defaultUsers = [
            {
                id: 1,
                fullName: "Rahul Sharma",
                email: "rahul@email.com",
                password: "rahul123",
                phone: "+91 98765 43210",
                address: "123 Green Lane, Mumbai, India",
                memberSince: "January 2024"
            },
            {
                id: 2,
                fullName: "Priya Patel",
                email: "priya@email.com",
                password: "priya123",
                phone: "+91 91234 56789",
                address: "456 Garden Road, Delhi, India",
                memberSince: "March 2024"
            }
        ];
        localStorage.setItem("ns_users", JSON.stringify(defaultUsers));
    }
}

// ---------- USER HELPERS ----------
function getUsers() {
    return JSON.parse(localStorage.getItem("ns_users")) || [];
}

function saveUsers(users) {
    localStorage.setItem("ns_users", JSON.stringify(users));
}

function getLoggedInUser() {
    return JSON.parse(localStorage.getItem("ns_loggedInUser")) || null;
}

function setLoggedInUser(user) {
    localStorage.setItem("ns_loggedInUser", JSON.stringify(user));
}

function logout() {
    localStorage.removeItem("ns_loggedInUser");
    window.location.href = "login.html";
}

// ---------- NAVBAR: Update based on login state ----------
function updateNavbar() {
    var user = getLoggedInUser();
    var navLinks = document.querySelector(".nav-links");
    if (!navLinks) return;

    // Build nav items based on login state
    var currentPage = window.location.pathname.split("/").pop() || "index.html";
    var html = "";

    html += '<li><a href="index.html"' + (currentPage === "index.html" ? ' class="active"' : "") + ">Home</a></li>";
    html += '<li><a href="shop.html"' + (currentPage === "shop.html" || currentPage === "product.html" ? ' class="active"' : "") + ">Shop</a></li>";
    html += '<li><a href="cart.html"' + (currentPage === "cart.html" ? ' class="active"' : "") + ">Cart</a></li>";

    if (user) {
        // Logged in: show Profile + Logout
        html += '<li><a href="profile.html"' + (currentPage === "profile.html" ? ' class="active"' : "") + ">Profile</a></li>";
        html += '<li><a href="#" class="btn-nav btn-nav-outline" id="logout-btn">Logout</a></li>';
    } else {
        // Guest: show Login button only
        html += '<li><a href="login.html" class="btn-nav"' + (currentPage === "login.html" ? ' id="active-login"' : "") + ">Login</a></li>";
    }

    navLinks.innerHTML = html;

    // Attach logout handler
    var logoutBtn = document.getElementById("logout-btn");
    if (logoutBtn) {
        logoutBtn.addEventListener("click", function (e) {
            e.preventDefault();
            logout();
        });
    }
}

// ---------- REGISTER ----------
function handleRegister(e) {
    e.preventDefault();

    var fullName = document.getElementById("fullname").value.trim();
    var email = document.getElementById("email").value.trim();
    var password = document.getElementById("password").value;
    var confirmPassword = document.getElementById("confirm-password").value;

    // Basic validation
    if (!fullName || !email || !password || !confirmPassword) {
        showMessage("Please fill in all fields.", "error");
        return;
    }

    if (password !== confirmPassword) {
        showMessage("Passwords do not match.", "error");
        return;
    }

    if (password.length < 6) {
        showMessage("Password must be at least 6 characters.", "error");
        return;
    }

    var users = getUsers();

    // Check if email already exists
    var exists = users.some(function (u) {
        return u.email === email;
    });
    if (exists) {
        showMessage("An account with this email already exists.", "error");
        return;
    }

    // Create new user
    var newUser = {
        id: users.length > 0 ? users[users.length - 1].id + 1 : 1,
        fullName: fullName,
        email: email,
        password: password,
        phone: "",
        address: "",
        memberSince: new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" })
    };

    users.push(newUser);
    saveUsers(users);

    showMessage("Registration successful! Redirecting to login...", "success");
    setTimeout(function () {
        window.location.href = "login.html";
    }, 1500);
}

// ---------- LOGIN ----------
function handleLogin(e) {
    e.preventDefault();

    var email = document.getElementById("email").value.trim();
    var password = document.getElementById("password").value;

    if (!email || !password) {
        showMessage("Please fill in all fields.", "error");
        return;
    }

    var users = getUsers();
    var user = users.find(function (u) {
        return u.email === email && u.password === password;
    });

    if (!user) {
        showMessage("Invalid email or password.", "error");
        return;
    }

    // Save logged in user (without password)
    var loggedIn = {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        address: user.address,
        memberSince: user.memberSince
    };
    setLoggedInUser(loggedIn);

    showMessage("Login successful! Redirecting...", "success");
    setTimeout(function () {
        window.location.href = "checkout.html";
    }, 1000);
}

// ---------- PROFILE PAGE: Load user data ----------
function loadProfile() {
    var user = getLoggedInUser();
    if (!user) {
        window.location.href = "guest-redirect.html";
        return;
    }

    // Update avatar
    var avatar = document.querySelector(".profile-avatar");
    if (avatar) avatar.textContent = user.fullName.charAt(0).toUpperCase();

    // Update sidebar
    var sidebarName = document.querySelector(".profile-sidebar h3");
    if (sidebarName) sidebarName.textContent = user.fullName;

    var sidebarEmail = document.querySelector(".profile-sidebar > p");
    if (sidebarEmail) sidebarEmail.textContent = user.email;

    // Update info rows
    var infoValues = document.querySelectorAll(".info-row .value");
    if (infoValues.length >= 5) {
        infoValues[0].textContent = user.fullName;
        infoValues[1].textContent = user.email;
        infoValues[2].textContent = user.phone || "Not provided";
        infoValues[3].textContent = user.address || "Not provided";
        infoValues[4].textContent = user.memberSince;
    }

    // Sidebar logout link
    var logoutLink = document.querySelector(".logout-link");
    if (logoutLink) {
        logoutLink.addEventListener("click", function (e) {
            e.preventDefault();
            logout();
        });
    }
}

// ---------- CHECKOUT PAGE: Protect ----------
function protectCheckout() {
    var user = getLoggedInUser();
    if (!user) {
        window.location.href = "guest-redirect.html";
        return;
    }

    // Pre-fill shipping form with user data
    var names = user.fullName.split(" ");
    var firstName = document.getElementById("first-name");
    var lastName = document.getElementById("last-name");
    var phone = document.getElementById("phone");

    if (firstName) firstName.value = names[0] || "";
    if (lastName) lastName.value = names.slice(1).join(" ") || "";
    if (phone) phone.value = user.phone || "";
}

// ---------- GUEST REDIRECT: Skip if logged in ----------
function checkGuestRedirect() {
    var user = getLoggedInUser();
    if (user) {
        window.location.href = "checkout.html";
    }
}

// ---------- MESSAGE HELPER ----------
function showMessage(text, type) {
    // Remove existing message
    var existing = document.querySelector(".form-message");
    if (existing) existing.remove();

    var msg = document.createElement("div");
    msg.className = "form-message " + type;
    msg.textContent = text;

    // Insert into auth-card or checkout-card
    var card = document.querySelector(".auth-card") || document.querySelector(".checkout-card");
    if (card) {
        var form = card.querySelector("form");
        if (form) {
            form.parentNode.insertBefore(msg, form);
        } else {
            card.insertBefore(msg, card.firstChild);
        }
    }

    // Auto remove after 4 seconds
    setTimeout(function () {
        if (msg.parentNode) msg.remove();
    }, 4000);
}

// ---------- INIT ON PAGE LOAD ----------
document.addEventListener("DOMContentLoaded", function () {
    initDefaultData();
    updateNavbar();

    var currentPage = window.location.pathname.split("/").pop() || "index.html";

    // Register page
    if (currentPage === "register.html") {
        var regForm = document.querySelector("form");
        if (regForm) regForm.addEventListener("submit", handleRegister);
    }

    // Login page
    if (currentPage === "login.html") {
        var loginForm = document.querySelector("form");
        if (loginForm) loginForm.addEventListener("submit", handleLogin);
    }

    // Profile page
    if (currentPage === "profile.html") {
        loadProfile();
    }

    // Checkout page
    if (currentPage === "checkout.html") {
        protectCheckout();
    }

    // Guest redirect page
    if (currentPage === "guest-redirect.html") {
        checkGuestRedirect();
    }
});
