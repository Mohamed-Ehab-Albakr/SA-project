//---------------------------- INDEX
// localStorage
let defaultUsers = [
    { name: "Ali Ahmed", email: "ali_ahmed@gmail.com", password: "123", role: "admin" },
    { name: "Omar Zeyad", email: "omar_zeyad@gmail.com", password: "123", role: "admin" },
    { name: "Diaa Awady", email: "diaa_awady@gmail.com", password: "123", role: "doctor" },
    { name: "Mariam Ahmed", email: "mariam_ahmed@gmail.com", password: "123", role: "doctor" },
    { name: "Mohamed Ehab", email: "mohamed_ehab@gmail.com", password: "123", role: "patient" },
    { name: "Ahmed Salah", email: "ahmed_salah@gmail.com", password: "123", role: "patient" }
];

if (!localStorage.getItem("users")) {
    localStorage.setItem("users", JSON.stringify(defaultUsers));
}

// switch between login and register form
let loginBox = document.getElementById("login-box");
let registerBox = document.getElementById("register-box");
let showRegisterLink = document.getElementById("show-register-link");
let showLoginLink = document.getElementById("show-login-link");

if (showRegisterLink && loginBox && registerBox) {
    showRegisterLink.addEventListener("click", function (e) {
        e.preventDefault();
        loginBox.style.display = "none";
        registerBox.style.display = "block";
    });
}

if (showLoginLink && loginBox && registerBox) {
    showLoginLink.addEventListener("click", function (e) {
        e.preventDefault();
        registerBox.style.display = "none";
        loginBox.style.display = "block";
    });
}

// Patient Registration (FR-01) -> goes to patient-dashboard.html
let registerForm = document.querySelector(".register-form");

if (registerForm) {
    registerForm.addEventListener("submit", function (e) {
        e.preventDefault();

        let name = document.getElementById("reg-name").value.trim();
        let phone = document.getElementById("reg-phone").value.trim();
        let email = document.getElementById("reg-email").value.trim().toLowerCase();
        let password = document.getElementById("reg-password").value.trim();

        if (name === "" || phone === "" || email === "" || password === "") {
            alert("please fill all fields");
            return;
        }

        let users = JSON.parse(localStorage.getItem("users")) || [];

        // check if email already exists
        for (let i = 0; i < users.length; i++) {
            if (users[i].email === email) {
                alert("this email is already registered");
                return;
            }
        }

        // add new patient
        let newPatient = {
            name: name,
            phone: phone,
            email: email,
            password: password,
            role: "patient"
        };

        users.push(newPatient);
        localStorage.setItem("users", JSON.stringify(users));

        // save current user in localStorage & go to patient dashboard
        localStorage.setItem("role", "patient");
        localStorage.setItem("userName", newPatient.name);
        localStorage.setItem("currentUser", JSON.stringify(newPatient));

        alert("account created successfully!");
        registerForm.reset();
        window.location.href = "patient-dashboard.html";
    });
}

// Login form (FR-02) -> based on localStorage
let loginForm = document.querySelector(".login-form");

if (loginForm) {
    loginForm.addEventListener("submit", function (e) {
        e.preventDefault();

        let email = document.getElementById("email").value.trim().toLowerCase();
        let password = document.getElementById("password").value.trim();

        if (email === "" || password === "") {
            alert("please write the email and password");
            return;
        }

        // check user from localStorage
        let users = JSON.parse(localStorage.getItem("users")) || [];
        let foundUser = null;

        for (let i = 0; i < users.length; i++) {
            if (users[i].email === email && users[i].password === password) {
                foundUser = users[i];
                break;
            }
        }

        if (!foundUser) {
            alert("wrong email or password");
            return;
        }

        // save logged-in user and role in localStorage
        localStorage.setItem("currentUser", JSON.stringify(foundUser));
        localStorage.setItem("role", foundUser.role);
        localStorage.setItem("userName", foundUser.name);

        // read role from localStorage to redirect
        let savedRole = localStorage.getItem("role");

        if (savedRole === "admin") {
            window.location.href = "admin-dashboard.html";
        } else if (savedRole === "doctor") {
            window.location.href = "doctor-dashboard.html";
        } else {
            window.location.href = "doctors.html";
        }
    });
}

// Show and hide elements according to the role
let currentRole = localStorage.getItem("role");
let items = document.querySelectorAll("[data-role]");

for (let i = 0; i < items.length; i++) {
    let allowedRoles = items[i].getAttribute("data-role");

    if (!currentRole || !allowedRoles.includes(currentRole)) {
        items[i].style.display = "none";
    } else {
        items[i].style.display = "block";
    }
}

// logout function
function logout() {
    localStorage.removeItem("role");
    localStorage.removeItem("userName");
    localStorage.removeItem("currentUser");
    window.location.href = "index.html";
}
//---------------------------------------------------------