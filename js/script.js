//----------------------------  local storage 
// accounts 
let defaultUsers = [
    { name: "Ali Ahmed", email: "ali_ahmed@gmail.com", password: "123", role: "admin", phone: "011010628122" },
    { name: "Omar Zeyad", email: "omar_zeyad@gmail.com", password: "123", role: "admin", phone: "01834929812908" },
    { name: "Diaa Awady", email: "diaa_awady@gmail.com", password: "123", role: "doctor", phone: "015675333" },
    { name: "Mariam Ahmed", email: "mariam_ahmed@gmail.com", password: "123", role: "doctor", phone: "012346742" },
    { name: "Mohamed Ehab", email: "mohamed_ehab@gmail.com", password: "123", role: "patient", phone: "0126767676767" },
    { name: "Ahmed Salah", email: "ahmed_salah@gmail.com", password: "123", role: "patient", phone: "0129045674" },
    { name: "Ahmed mansour", email: "ahmed_mansour@gmail.com", password: "123", role: "doctor", phone: "01234524" },
    { name: "Sara  elmasry", email: "sara_elmasry@gmail.com", password: "123", role: "doctor", phone: "01234566"}

];

let defaultDoctors = [
    {
        id: 1,
        name: "Dr. Ahmed Mansour",
        specialty: "Orthopedics",
        experience: 12,
        email: "ahmed_mansour@gmail.com",
        image: "../images/Docotr1.png",
        languages: "English, Arabic",
        focusAreas: "Joint pain, knee & back stiffness, sports sprains, post-injury recovery",
        qualifications: "Medicine & Surgery degree, Cairo University. Specialist in bone and joint care.",
        bio: "Helps patients with bone, joint, back, and knee pain using simple and clear care plans tailored to daily movement.",
        hoursWorkedThisMonth: 16,
        slots: ["Saturday - 05:00 PM", "Monday - 06:00 PM", "Wednesday - 04:00 PM"]
    },
    {
        id: 2,
        name: "Dr. Sara ElMasry",
        specialty: "Cardiology",
        experience: 10,
        email: "sara_elmasry@gmail.com",
        image: "../images/doctor2.png",
        languages: " Arabic",
        focusAreas: "Heart care, blood pressure, chest pain",
        qualifications: "MD in Cardiology, Helwan University.",
        bio: "Specialized in cardiovascular diseases and heart health maintenance.",
        hoursWorkedThisMonth: 20,
        slots: ["Sunday - 02:00 PM", "Tuesday - 05:00 PM", "Thursday - 03:00 PM"]
    },
    {
        id: 3,
        name: "Dr. Mohamed Ali",
        specialty: "Nutrition",
        experience: 8,
        email: "mohamed_ali@gmail.com",
        image: "../images/Docor3.png",
        languages: "English, Arabic",
        focusAreas: "Weight management, healthy eating plans, diabetes diet, sports nutrition",
        qualifications: "Bachelor of Nutrition and Dietetics.",
        bio: "Helps patients build simple and healthy eating habits that fit their daily life.",
        hoursWorkedThisMonth: 30,
        slots: ["Saturday - 11:00 AM", "Monday - 12:00 PM", "Wednesday - 10:00 AM"],
        profilePage: "doctor-profile-2.html"
    }
];

function getData(key, fallback = []) {
    try {
        let value = localStorage.getItem(key);
        return value === null ? fallback : JSON.parse(value);
    } catch {
        return fallback;
    }
}

function saveData(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

function normalizeEmail(email) {
    return String(email || "").trim().toLowerCase();
}

function normalizePhone(phone) {
    return String(phone || "").replace(/\D/g, "");
}

function isValidEgyptianPhone(phone) {
    return /^01[0125]\d{8}$/.test(String(phone || "").trim());
}

function getPagePath(page) {
    let currentPath = window.location.pathname.replace(/\\/g, "/");
    return /\/html\/[^/]*$/.test(currentPath) ? page : "html/" + page;
}

function formatExperience(experience) {
    if (typeof experience === "number") {
        return experience + " years";
    }

    return experience || "Not specified";
}

function resolveDoctorId(doctor) {
    if (!doctor) return null;
    return doctor.id ?? doctor.AutoID ?? null;
}

function initializeStorage() {
    let users = getData("users", null);
    let doctors = getData("doctors", null);
    let needSave = false;

    if (!Array.isArray(users)) {
        users = defaultUsers.map(user => ({ ...user }));
        needSave = true;
    }

    if (!Array.isArray(doctors)) {
        doctors = defaultDoctors.map(doctor => ({
            ...doctor,
            slots: [...doctor.slots]
        }));
        needSave = true;
    }

    if (!Array.isArray(getData("appointments", null))) {
        saveData("appointments", []);
    }

    // default doctors are checked one time only (change "3" to add more default doctors later)
    if (localStorage.getItem("clinicSeedVersion") !== "6") {
        let specialties = getData("specialties", null);

        if (!Array.isArray(specialties)) {
            specialties = ["Cardiology", "Dermatology", "Pediatrics", "Orthopedics"];
        }

        defaultDoctors.forEach(defaultDoctor => {
            let existingDoctor = doctors.find(doctor =>
                String(doctor.id) === String(defaultDoctor.id)
            );

            if (!existingDoctor) {
                existingDoctor = doctors.find(doctor =>
                    normalizeEmail(doctor.email) === normalizeEmail(defaultDoctor.email)
                );
            }

            if (!existingDoctor) {
                doctors.push({
                    ...defaultDoctor,
                    slots: [...defaultDoctor.slots]
                });

                existingDoctor = doctors[doctors.length - 1];
            } else {
                if (existingDoctor.qualifications === "MD in Cardiology, helwam University.") {
                    existingDoctor.qualifications = defaultDoctor.qualifications;
                }

                Object.keys(defaultDoctor).forEach(key => {
                    if (existingDoctor[key] === undefined || existingDoctor[key] === null) {
                        existingDoctor[key] = defaultDoctor[key];
                    }
                });

                if (!existingDoctor.image || existingDoctor.image === "male.jpeg" || existingDoctor.image === "female.jpeg" || existingDoctor.image === "../images/Doctor2.png" || existingDoctor.image === "../images/Doctor3.png") {
                    existingDoctor.image = defaultDoctor.image;
                }
            }

            if (existingDoctor.specialty && !specialties.includes(existingDoctor.specialty)) {
                specialties.push(existingDoctor.specialty);
            }

            let email = normalizeEmail(existingDoctor.email || defaultDoctor.email);

            let existingAccount = users.find(user =>
                user.role === "doctor" &&
                (
                    String(user.doctorId) === String(existingDoctor.id) ||
                    normalizeEmail(user.email) === email
                )
            );

            if (!existingAccount) {
                users.push({
                    id: Date.now() + Math.floor(Math.random() * 10000),
                    doctorId: existingDoctor.id,
                    name: existingDoctor.name,
                    email: email,
                    password: "123",
                    role: "doctor",
                    phone: ""
                });
            } else {
                existingAccount.doctorId = existingDoctor.id;
                existingDoctor.email = existingAccount.email;
            }
        });

        saveData("specialties", specialties);
        localStorage.setItem("clinicSeedVersion", "6");
        needSave = true;
    }

    if (needSave) {
        saveData("users", users);
        saveData("doctors", doctors);
    }
}

initializeStorage();

//---------------------------- INDEX

function normalizeUserAutoID(user) {
    if (user.AutoID === undefined || user.AutoID === null) {
        user.AutoID = user.patientId || user.doctorId || user.id;
    }
    delete user.patientId;
    delete user.doctorId;
    delete user.id;
}

let storedUsers = JSON.parse(localStorage.getItem("users")) || [];
for (let i = 0; i < storedUsers.length; i++) {
    if (storedUsers[i]) normalizeUserAutoID(storedUsers[i]);
}
localStorage.setItem("users", JSON.stringify(storedUsers));

let currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");
if (currentUser) {
    normalizeUserAutoID(currentUser);
    localStorage.setItem("currentUser", JSON.stringify(currentUser));
}

if (localStorage.getItem("doctors")) {
    let storedDoctors = JSON.parse(localStorage.getItem("doctors")) || [];
    for (let i = 0; i < storedDoctors.length; i++) {
        if (storedDoctors[i]) {
            if (storedDoctors[i].AutoID === undefined || storedDoctors[i].AutoID === null) {
                storedDoctors[i].AutoID = storedDoctors[i].doctorId || storedDoctors[i].id;
            }
            if (storedDoctors[i].id === undefined || storedDoctors[i].id === null) {
                storedDoctors[i].id = storedDoctors[i].AutoID;
            }
            delete storedDoctors[i].doctorId;
        }
    }
    localStorage.setItem("doctors", JSON.stringify(storedDoctors));
}

function getPatientId() {
    const id = Number(localStorage.getItem("nextPatientId")) || 203;
    localStorage.setItem("nextPatientId", id + 1);
    return id;
}

function getDoctorId() {
    const id = Number(localStorage.getItem("nextDoctorId")) || 3;
    localStorage.setItem("nextDoctorId", id + 1);
    return id;
}

function getAdminId() {
    const id = Number(localStorage.getItem("nextAdminId")) || 503;
    localStorage.setItem("nextAdminId", id + 1);
    return id;
}
// switch between login and register form
let loginBox = document.getElementById("login-box");
let registerBox = document.getElementById("register-box");
let showRegisterLink = document.getElementById("show-register-link");
let showLoginLink = document.getElementById("show-login-link");

if (showRegisterLink && loginBox && registerBox) {
    showRegisterLink.addEventListener("click", function (event) {
        event.preventDefault();

        loginBox.style.display = "none";
        registerBox.style.display = "block";
    });
}

if (showLoginLink && loginBox && registerBox) {
    showLoginLink.addEventListener("click", function (event) {
        event.preventDefault();

        registerBox.style.display = "none";
        loginBox.style.display = "block";
    });
}

let registrationNameInput = document.getElementById("reg-name");
let registerForm = registrationNameInput ? registrationNameInput.form : null;

if (registerForm) {
    registerForm.addEventListener("submit", function (event) {
        event.preventDefault();

        let name = document.getElementById("reg-name").value.trim();
        let phone = document.getElementById("reg-phone").value.trim();
        let email = normalizeEmail(document.getElementById("reg-email").value);
        let password = document.getElementById("reg-password").value.trim();

        if (!name || !phone || !email || !password) {
            alert("Please fill all fields.");
            return;
        }

        if (!isValidEgyptianPhone(phone)) {
            alert("Enter an 11-digit Egyptian mobile number starting with 010, 011, 012, or 015.");
            return;
        }

        let users = getData("users", []);

        let emailExists = users.some(user =>
            normalizeEmail(user.email) === email
        );

        if (emailExists) {
            alert("This email is already registered.");
            return;
        }

        let phoneExists = users.some(user =>
            normalizePhone(user.phone) === phone
        );

        if (phoneExists) {
            alert("This phone number is already registered.");
            return;
        }

        let newPatient = {
            id: Date.now(),
            AutoID: getPatientId(),
            name: name,
            phone: phone,
            email: email,
            password: password,
            role: "patient"
        };

        users.push(newPatient);

        saveData("users", users);
        saveData("currentUser", newPatient);

        localStorage.setItem("role", "patient");
        localStorage.setItem("userName", newPatient.name);

        alert("Account created successfully!");

        registerForm.reset();

        window.location.href = getPagePath("pateint-dashboard.html");
    });
}

let loginForm = document.querySelector(".login-form");

if (loginForm) {
    loginForm.addEventListener("submit", function (event) {
        event.preventDefault();

        let identifier = document.getElementById("email").value.trim();
        let password = document.getElementById("password").value.trim();

        if (!identifier || !password) {
            alert("Please enter your email or phone number and password.");
            return;
        }

        let phoneLogin = /^\d+$/.test(identifier);

        if (phoneLogin && !isValidEgyptianPhone(identifier)) {
            alert("Enter an 11-digit Egyptian mobile number starting with 010, 011, 012, or 015.");
            return;
        }

        if (!phoneLogin && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier)) {
            alert("Enter a valid email address or Egyptian mobile number.");
            return;
        }

        let users = getData("users", []);

        let foundUser = users.find(user =>
            (
                phoneLogin
                    ? normalizePhone(user.phone) === identifier
                    : normalizeEmail(user.email) === normalizeEmail(identifier)
            ) &&
            user.password === password
        );

        if (!foundUser) {
            alert("Wrong email or password.");
            return;
        }

        saveData("currentUser", foundUser);

        localStorage.setItem("role", foundUser.role);
        localStorage.setItem("userName", foundUser.name);

        if (foundUser.role === "admin") {
            window.location.href = getPagePath("admin-dashboard.html");
        } else if (foundUser.role === "doctor") {
            window.location.href = getPagePath("doctor-dashboard.html");
        } else {
            window.location.href = getPagePath("pateint-dashboard.html");
        }
    });
}

const mainNavigation = document.createElement("div");
mainNavigation.className = "role-navigation";

const isHtmlPage = /\/html\/[^/]*$/.test(
    window.location.pathname.replace(/\\/g, "/")
);
const mainPageLink = document.createElement("a");
mainPageLink.href = isHtmlPage ? "../index.html" : "index.html";
mainPageLink.textContent = "Main";
mainPageLink.dataset.role = "patient,doctor,admin";
mainPageLink.dataset.publicPages = "doctors.html,doctor-profile.html,doctor-profile-2.html";
mainNavigation.appendChild(mainPageLink);

const mainNavigationLinks = [
    {
        label: "Doctors",
        page: "doctors.html",
        roles: "patient,admin",
        publicPages: "index.html,doctors.html,doctor-profile.html,doctor-profile-2.html"
    },
    { label: "My Appointments", page: "my-appointments.html", roles: "patient,doctor" },
    { label: "Patient Dashboard", page: "pateint-dashboard.html", roles: "patient" },
    { label: "Doctor Dashboard", page: "doctor-dashboard.html", roles: "doctor" },
    { label: "My Profile", page: "doctor-profile.html", roles: "doctor" },
    { label: "Admin Dashboard", page: "admin-dashboard.html", roles: "admin" }
];

mainNavigationLinks.forEach(link => {
    const anchor = document.createElement("a");
    anchor.href = getPagePath(link.page);
    anchor.textContent = link.label;
    anchor.dataset.role = link.roles;

    if (link.publicPages) {
        anchor.dataset.publicPages = link.publicPages;
    }

    if (link.label === "My Profile") {
        const signedInUser = getData("currentUser", null);
        const doctor = signedInUser
            ? getData("doctors", []).find(item =>
                normalizeEmail(item.email) === normalizeEmail(signedInUser.email)
            )
            : null;
        const doctorId = resolveDoctorId(doctor);

        if (doctorId === null || doctorId === undefined) {
            anchor.hidden = true;
        } else {
            anchor.href += "?id=" + encodeURIComponent(doctorId);
        }
    }

    mainNavigation.appendChild(anchor);
});

const logoutLink = document.createElement("a");
logoutLink.href = "#";
logoutLink.textContent = "Log out";
logoutLink.dataset.role = "patient,doctor,admin";
logoutLink.addEventListener("click", event => {
    event.preventDefault();
    logout();
});
mainNavigation.appendChild(logoutLink);

const brandNavbar = document.querySelector("header .navbar");
const currentPage = window.location.pathname
    .replace(/\\/g, "/")
    .split("/")
    .pop()
    .toLowerCase();

if (brandNavbar) {
    if (brandNavbar.tagName.toLowerCase() !== "nav") {
        mainNavigation.setAttribute("role", "navigation");
        mainNavigation.setAttribute("aria-label", "Main pages");
    }

    brandNavbar.appendChild(mainNavigation);
} else {
    mainNavigation.setAttribute("role", "navigation");
    mainNavigation.setAttribute("aria-label", "Main pages");
    document.body.insertBefore(mainNavigation, document.body.firstElementChild);
}

document.querySelectorAll("header nav ul, header .navbar ul, header .main-button")
    .forEach(element => {
        element.style.display = "none";
    });

let currentRole = localStorage.getItem("role");
if (!currentRole && currentPage === "doctors.html") {
    mainPageLink.textContent = "Login";
}

let items = document.querySelectorAll("[data-role]");

for (let i = 0; i < items.length; i++) {
    let allowedRoles = items[i].getAttribute("data-role");
    let publicPages = (items[i].dataset.publicPages || "").split(",");
    let isPublicPageLink =
        !currentRole && publicPages.includes(currentPage);

    if (
        (currentRole && allowedRoles.includes(currentRole)) ||
        isPublicPageLink
    ) {
        items[i].style.display = "";
    } else {
        items[i].style.display = "none";
    }
}

function logout() {
    localStorage.removeItem("role");
    localStorage.removeItem("userName");
    localStorage.removeItem("currentUser");

    window.location.href = getPagePath("index.html");
}

const sessionPanel = document.getElementById("session-panel");
const sessionUser = getData("currentUser", null);

if (
    sessionPanel &&
    sessionUser &&
    ["patient", "doctor", "admin"].includes(sessionUser.role)
) {
    document.querySelectorAll(
        ".login-Part, .register-Part, .registeration, .help-option"
    ).forEach(element => {
        element.hidden = true;
    });

    document.getElementById("session-user-name").textContent =
        sessionUser.name || sessionUser.email || "there";

    sessionPanel.hidden = false;
    document.getElementById("session-logout").addEventListener("click", logout);
}

//---------------------------- PATIENT DASHBOARD

document.addEventListener("DOMContentLoaded", function () {
    let currentUser = getData("currentUser", null);

    if (!currentUser || currentUser.role !== "patient") {
        return;
    }

    const displayName = document.getElementById("displayName");
    const displayEmail = document.getElementById("displayEmail");
    const displayPhone = document.getElementById("displayPhone");

    const nameInput = document.getElementById("name");
    const emailInput = document.getElementById("email");
    const phoneInput = document.getElementById("phone");

    if (displayName) displayName.textContent = currentUser.name;
    if (displayEmail) displayEmail.textContent = currentUser.email;
    if (displayPhone) displayPhone.textContent = currentUser.phone;

    if (nameInput) nameInput.value = currentUser.name;
    if (emailInput) emailInput.value = currentUser.email;
    if (phoneInput) phoneInput.value = currentUser.phone || "";

    let profileForm = document.getElementById("profileForm");

    if (profileForm) {
        profileForm.addEventListener("submit", function (event) {
            event.preventDefault();

            let name = nameInput.value.trim();
            let email = normalizeEmail(emailInput.value);
            let phone = phoneInput.value.trim();

            let oldEmail = normalizeEmail(currentUser.email);

            if (!name || !email || !phone) {
                alert("Please fill in all fields.");
                return;
            }

            if (!isValidEgyptianPhone(phone)) {
                alert("Enter an 11-digit Egyptian mobile number starting with 010, 011, 012, or 015.");
                return;
            }

            let users = getData("users", []);

            let emailExists = users.some(user =>
                normalizeEmail(user.email) === email &&
                normalizeEmail(user.email) !== oldEmail
            );

            if (emailExists) {
                alert("This email is already registered.");
                return;
            }

            let phoneExists = users.some(user =>
                normalizePhone(user.phone) === normalizePhone(phone) &&
                normalizeEmail(user.email) !== oldEmail
            );

            if (phoneExists) {
                alert("This phone number is already registered.");
                return;
            }

            let userIndex = users.findIndex(user =>
                user.role === "patient" &&
                normalizeEmail(user.email) === oldEmail
            );

            if (userIndex === -1) {
                alert("Patient account not found.");
                return;
            }

            users[userIndex].name = name;
            users[userIndex].email = email;
            users[userIndex].phone = phone;

            let appointments = getData("appointments", []);

            appointments.forEach(app => {
                if (normalizeEmail(app.patientEmail) === oldEmail) {
                    app.patientEmail = email;
                    app.patientName = name;
                }
            });

            currentUser.name = name;
            currentUser.email = email;
            currentUser.phone = phone;

            saveData("users", users);
            saveData("appointments", appointments);
            saveData("currentUser", currentUser);

            localStorage.setItem("userName", name);

            if (displayName) displayName.textContent = name;
            if (displayEmail) displayEmail.textContent = email;
            if (displayPhone) displayPhone.textContent = phone;

            alert("Profile updated successfully!");

            renderPatientAppointments(currentUser);
        });
    }

    let logoutLink = document.getElementById("logoutLink");

    if (logoutLink) {
        logoutLink.addEventListener("click", function (event) {
            event.preventDefault();

            if (confirm("Are you sure you want to logout?")) {
                logout();
            }
        });
    }

    renderPatientAppointments(currentUser);
});

function renderPatientAppointments(currentUser) {
    let appointmentsBody =
        document.getElementById("appointmentsTableBody") ||
        document.getElementById("upcoming-appointments-body");

    if (!appointmentsBody || !currentUser) return;

    let appointments = getData("appointments", []);

    let patientAppointments = appointments
        .filter(app =>
            normalizeEmail(app.patientEmail) === normalizeEmail(currentUser.email) &&
            String(app.status || "Confirmed").toLowerCase() !== "cancelled"
        )
        .sort((a, b) => Number(b.createdAt || b.id || 0) - Number(a.createdAt || a.id || 0))
        .slice(0, 2);

    appointmentsBody.innerHTML = "";

    if (patientAppointments.length === 0) {
        appointmentsBody.innerHTML =
            '<tr><td colspan="5">No upcoming appointments.</td></tr>';
        return;
    }

    patientAppointments.forEach(app => {
        let row = document.createElement("tr");

        let values = [
            app.doctorName,
            app.specialty,
            app.date,
            app.time,
            app.status || "Confirmed"
        ];

        values.forEach(value => {
            let cell = document.createElement("td");
            cell.textContent = value || "";
            row.appendChild(cell);
        });

        appointmentsBody.appendChild(row);
    });
}

//---------------------------- ADMIN DASHBOARD

document.addEventListener("DOMContentLoaded", function () {
    const docForm = document.getElementById("doctorForm");

    if (!docForm) return;

    let adminUser = getData("currentUser", null);

    if (!adminUser || adminUser.role !== "admin") {
        alert("Unauthorized access. Please log in as an admin.");
        window.location.href = getPagePath("index.html");
        return;
    }

    const getLocalData = (key, fallback = []) => {
        let value = getData(key, fallback);
        return Array.isArray(value) ? value : fallback;
    };

    const setLocalData = (key, value) => {
        saveData(key, value);
    };

    const escapeHTML = value => {
        const div = document.createElement("div");
        div.textContent = value == null ? "" : String(value);
        return div.innerHTML;
    };

    let specialties = getLocalData("specialties", []);

    if (specialties.length === 0) {
        specialties = ["Cardiology", "Dermatology", "Pediatrics", "Orthopedics"];
        setLocalData("specialties", specialties);
    }

    const docIdInput = document.getElementById("doc-id");
    const docNameInput = document.getElementById("doc-name");
    const docSpecialtySelect = document.getElementById("doc-specialty");
    const docExpInput = document.getElementById("doc-exp");
    const docEmailInput = document.getElementById("doc-email");
    const docPasswordInput = document.getElementById("doc-password");
    const docBioInput = document.getElementById("doc-bio");
    const docImageInput = document.getElementById("doc-image");
    const docSubmitBtn = document.getElementById("doc-submit-btn");
    const docCancelBtn = document.getElementById("doc-cancel-btn");

    const adminLogoutBtn = document.getElementById("logout-btn");

    if (adminLogoutBtn) {
        adminLogoutBtn.addEventListener("click", event => {
            event.preventDefault();
            logout();
        });
    }

    function populateSpecialtyDropdown() {
        if (!docSpecialtySelect) return;

        let currentSpecialties = getLocalData("specialties", []);
        let previousValue = docSpecialtySelect.value;

        docSpecialtySelect.innerHTML =
            '<option value="">Select Specialty</option>';

        currentSpecialties.forEach(spec => {
            let option = document.createElement("option");
            option.value = spec;
            option.textContent = spec;
            docSpecialtySelect.appendChild(option);
        });

        if (currentSpecialties.includes(previousValue)) {
            docSpecialtySelect.value = previousValue;
        }
    }

    function resetDoctorForm() {
        docForm.reset();

        if (docIdInput) docIdInput.value = "";
        if (docSubmitBtn) docSubmitBtn.textContent = "Add Doctor";
        if (docCancelBtn) docCancelBtn.classList.add("hidden");

        if (docEmailInput) docEmailInput.removeAttribute("readonly");

        if (docPasswordInput) {
            docPasswordInput.setAttribute("required", "");
            docPasswordInput.placeholder = "Temporary Password";
        }

        populateSpecialtyDropdown();
    }

    function renderDoctors() {
        let doctors = getLocalData("doctors", []);
        let tbody = document.querySelector("#doctors-table tbody");

        if (!tbody) return;

        tbody.innerHTML = "";

        if (doctors.length === 0) {
            tbody.innerHTML =
                '<tr><td colspan="5">No doctors found.</td></tr>';
            return;
        }

        doctors.forEach(doc => {
            let row = document.createElement("tr");

            row.innerHTML = `
                <td>${escapeHTML(doc.name)}</td>
                <td>${escapeHTML(doc.specialty)}</td>
                <td>${escapeHTML(doc.experience)} yrs</td>
                <td>${escapeHTML(doc.email || "N/A")}</td>
                <td>
                    <button type="button" data-action="edit-doc" data-id="${escapeHTML(doc.AutoID)}">Edit</button>
                    <button type="button" data-action="delete-doc" data-id="${escapeHTML(doc.AutoID)}">Delete</button>
                </td>
            `;

            tbody.appendChild(row);
        });
    }

    docForm.addEventListener("submit", function (event) {
        event.preventDefault();

        let doctors = getLocalData("doctors", []);
        let users = getLocalData("users", []);

        let idValue = docIdInput.value.trim();

        let name = docNameInput.value.trim();
        let specialty = docSpecialtySelect.value;
        let experience = Number(docExpInput.value);
        let email = normalizeEmail(docEmailInput.value);
        let bio = docBioInput.value.trim() || "Experienced specialist.";
        let image = docImageInput.value.trim();

        if (!name || !specialty || !email || !image) {
            alert("Please fill in all required fields.");
            return;
        }

        if (idValue) {
            let docIndex = doctors.findIndex(doc =>
                String(doc.id) === idValue
            );

            if (docIndex === -1) return;

            let existingDoc = doctors[docIndex];
            let oldEmail = normalizeEmail(existingDoc.email);

            if (users.some(user =>
                normalizeEmail(user.email) === email &&
                normalizeEmail(user.email) !== oldEmail
            )) {
                alert("A user with this email already exists.");
                return;
            }

            doctors[docIndex] = {
                ...existingDoc,
                name,
                specialty,
                experience,
                email,
                bio,
                image
            };

            let userIndex = users.findIndex(user =>
                user.role === "doctor" &&
                (
                    String(user.doctorId) === String(existingDoc.id) ||
                    normalizeEmail(user.email) === oldEmail
                )
            );

            if (userIndex !== -1) {
                users[userIndex].name = name;
                users[userIndex].email = email;

                if (docPasswordInput.value.trim()) {
                    users[userIndex].password = docPasswordInput.value.trim();
                }
            } else {
                users.push({
                    id: Date.now(),
                    doctorId: existingDoc.id,
                    name,
                    email,
                    password: docPasswordInput.value.trim() || "123",
                    role: "doctor",
                    phone: ""
                });
            }

            let appointments = getLocalData("appointments", []);

            appointments.forEach(app => {
                if (String(app.doctorId) === String(existingDoc.id)) {
                    app.doctorName = name;
                    app.specialty = specialty;
                }
            });

            setLocalData("doctors", doctors);
            setLocalData("users", users);
            setLocalData("appointments", appointments);

            alert("Doctor and user account updated successfully.");

        } else {
            if (users.some(user =>
                normalizeEmail(user.email) === email
            )) {
                alert("A user with this email already exists.");
                return;
            }

            let password = docPasswordInput.value.trim();

            if (!password) {
                alert("Please provide a password for the doctor.");
                return;
            }

            let newDoctorId = Date.now();

            let newDoctor = {
                id: newDoctorId,
                name,
                specialty,
                experience,
                email,
                bio,
                image,
                languages: "",
                focusAreas: "",
                qualifications: "",
                slots: []
            };

            doctors.push(newDoctor);

            users.push({
                id: newDoctorId + 1,
                doctorId: newDoctorId,
                name,
                email,
                password,
                role: "doctor",
                phone: ""
            });

            setLocalData("doctors", doctors);
            setLocalData("users", users);

            alert("Doctor and login account created successfully.");
        }

        resetDoctorForm();
        renderDoctors();
        renderAppointments();
    });

    if (docCancelBtn) {
        docCancelBtn.addEventListener("click", resetDoctorForm);
    }

    let doctorsTableBody = document.querySelector("#doctors-table tbody");

    if (doctorsTableBody) {
        doctorsTableBody.addEventListener("click", function (event) {
            let button = event.target.closest("button");

            if (!button) return;

            let action = button.dataset.action;
            let id = button.dataset.id;

            let doctors = getLocalData("doctors", []);

            if (action === "edit-doc") {
                let doc = doctors.find(item =>
                    String(item.id || item.AutoID) === String(id)
                );

                if (!doc) return;

                populateSpecialtyDropdown();

                if (
                    doc.specialty &&
                    !Array.from(docSpecialtySelect.options).some(
                        option => option.value === doc.specialty
                    )
                ) {
                    let extraOption = document.createElement("option");
                    extraOption.value = doc.specialty;
                    extraOption.textContent = doc.specialty;
                    docSpecialtySelect.appendChild(extraOption);
                }

                docIdInput.value = doc.id || doc.AutoID;
                docNameInput.value = doc.name || "";
                docSpecialtySelect.value = doc.specialty || "";
                docExpInput.value = doc.experience ?? 0;
                docEmailInput.value = doc.email || "";
                docPasswordInput.value = "";
                docPasswordInput.removeAttribute("required");
                docPasswordInput.placeholder =
                    "New Password (leave empty to keep)";
                docBioInput.value = doc.bio || "";
                docImageInput.value = doc.image || "";

                docSubmitBtn.textContent = "Update Doctor";
                docCancelBtn.classList.remove("hidden");
                docNameInput.focus();
                return;
            }

            if (action !== "delete-doc") return;

            let docToDelete = doctors.find(item =>
                String(item.id || item.AutoID) === String(id)
            );

            if (!docToDelete) return;

            if (!confirm("Are you sure you want to delete this doctor?")) {
                return;
            }

            let updatedDoctors = doctors.filter(item =>
                String(item.id || item.AutoID) !== String(id)
            );

            let users = getLocalData("users", []).filter(user =>
                !(
                    user.role === "doctor" &&
                    normalizeEmail(user.email) === normalizeEmail(docToDelete.email)
                )
            );

            setLocalData("doctors", updatedDoctors);
            setLocalData("users", users);

            if (docIdInput.value === String(id)) {
                resetDoctorForm();
            }

            renderDoctors();
            renderAppointments();

            alert("Doctor and their account deleted successfully.");
        });
    }

    const specialtyForm = document.getElementById("specialtyForm");
    const specialtyInput = document.getElementById("specialty-name");
    const specialtySubmitBtn = specialtyForm
        ? specialtyForm.querySelector('button[type="submit"]')
        : null;
    const specialtyCancelBtn =
        document.getElementById("specialty-cancel-btn");
    let editingSpecialtyIndex = null;

    function resetSpecialtyForm() {
        if (specialtyForm) specialtyForm.reset();
        editingSpecialtyIndex = null;
        if (specialtySubmitBtn) specialtySubmitBtn.textContent = "Add Specialty";
        if (specialtyCancelBtn) specialtyCancelBtn.classList.add("hidden");
    }

    function renderSpecialties() {
        let list = getLocalData("specialties", []);
        let tbody = document.querySelector("#spec-table tbody");

        if (!tbody) return;

        tbody.innerHTML = "";

        if (list.length === 0) {
            tbody.innerHTML =
                '<tr><td colspan="2">No specialties found.</td></tr>';
            return;
        }

        list.forEach((spec, index) => {
            let row = document.createElement("tr");

            row.innerHTML = `
                <td>${escapeHTML(spec)}</td>
                <td>
                    <button type="button" data-action="edit-spec" data-index="${index}">Edit</button>
                    <button type="button" data-action="delete-spec" data-index="${index}">Delete</button>
                </td>
            `;

            tbody.appendChild(row);
        });
    }

    if (specialtyForm) {
        specialtyForm.addEventListener("submit", function (event) {
            event.preventDefault();

            let value = specialtyInput.value.trim();

            if (!value) return;

            let list = getLocalData("specialties", []);
            let duplicateIndex = list.findIndex((spec, index) =>
                index !== editingSpecialtyIndex &&
                String(spec).toLowerCase() === value.toLowerCase()
            );

            if (duplicateIndex !== -1) {
                alert("This specialty already exists.");
                return;
            }

            if (editingSpecialtyIndex !== null) {
                let oldSpecialty = list[editingSpecialtyIndex];
                list[editingSpecialtyIndex] = value;

                let doctors = getLocalData("doctors", []);
                doctors.forEach(doctor => {
                    if (
                        String(doctor.specialty).toLowerCase() ===
                        String(oldSpecialty).toLowerCase()
                    ) {
                        doctor.specialty = value;
                    }
                });

                let appointments = getLocalData("appointments", []);
                appointments.forEach(appointment => {
                    if (
                        String(appointment.specialty).toLowerCase() ===
                        String(oldSpecialty).toLowerCase()
                    ) {
                        appointment.specialty = value;
                    }
                });

                setLocalData("doctors", doctors);
                setLocalData("appointments", appointments);
                renderDoctors();
                renderAppointments();
            } else {
                list.push(value);
            }

            setLocalData("specialties", list);
            resetSpecialtyForm();
            populateSpecialtyDropdown();
            renderSpecialties();
        });
    }

    if (specialtyCancelBtn) {
        specialtyCancelBtn.addEventListener("click", resetSpecialtyForm);
    }

    let specTableBody = document.querySelector("#spec-table tbody");

    if (specTableBody) {
        specTableBody.addEventListener("click", function (event) {
            let button = event.target.closest("button");

            if (!button) return;

            let index = Number(button.dataset.index);
            let list = getLocalData("specialties", []);

            if (index < 0 || index >= list.length) return;

            if (button.dataset.action === "edit-spec") {
                editingSpecialtyIndex = index;
                specialtyInput.value = list[index];
                specialtySubmitBtn.textContent = "Update Specialty";
                specialtyCancelBtn.classList.remove("hidden");
                specialtyInput.focus();
                return;
            }

            if (button.dataset.action !== "delete-spec") return;

            list.splice(index, 1);

            setLocalData("specialties", list);

            resetSpecialtyForm();
            populateSpecialtyDropdown();
            renderSpecialties();
        });
    }

    function renderPatients() {
        let users = getLocalData("users", []);
        let patients = users.filter(user =>
            user && user.role === "patient"
        );

        let tbody = document.querySelector("#patients-table tbody");

        if (!tbody) return;

        tbody.innerHTML = "";

        if (patients.length === 0) {
            tbody.innerHTML =
                '<tr><td colspan="3">No patients found.</td></tr>';
            return;
        }

        patients.forEach(patient => {
            let row = document.createElement("tr");

            row.innerHTML = `
                <td>${escapeHTML(patient.name || "N/A")}</td>
                <td>${escapeHTML(patient.email || "N/A")}</td>
                <td>
                    <button type="button" data-action="delete-patient" data-email="${escapeHTML(patient.email)}">Remove</button>
                </td>
            `;

            tbody.appendChild(row);
        });
    }

    let patientsTableBody = document.querySelector("#patients-table tbody");

    if (patientsTableBody) {
        patientsTableBody.addEventListener("click", function (event) {
            let button = event.target.closest("button");

            if (!button || button.dataset.action !== "delete-patient") return;

            let email = normalizeEmail(button.dataset.email);

            if (!confirm("Are you sure you want to remove this patient?")) {
                return;
            }

            let users = getLocalData("users", []).filter(user =>
                !(user.role === "patient" &&
                    normalizeEmail(user.email) === email)
            );

            let appointments = getLocalData("appointments", []).filter(app =>
                normalizeEmail(app.patientEmail) !== email
            );

            setLocalData("users", users);
            setLocalData("appointments", appointments);

            renderPatients();
            renderAppointments();
        });
    }

    function renderAppointments() {
        let appointments = getLocalData("appointments", []);
        let doctors = getLocalData("doctors", []);

        let tbody = document.querySelector("#appointments-table tbody");

        if (!tbody) return;

        tbody.innerHTML = "";

        if (appointments.length === 0) {
            tbody.innerHTML =
                '<tr><td colspan="5">No appointments found.</td></tr>';
            return;
        }

        appointments.forEach((app, index) => {
            let doctor = doctors.find(doc =>
                String(doc.id || doc.AutoID) === String(app.doctorId)
            );

            let doctorName = doctor
                ? doctor.name
                : app.doctorName || "Unknown Doctor";

            let row = document.createElement("tr");

            row.innerHTML = `
                <td>${escapeHTML(app.patientName || "Patient")}</td>
                <td>${escapeHTML(doctorName)}</td>
                <td>${escapeHTML((app.date || "") + " " + (app.time || ""))}</td>
                <td>${escapeHTML(app.status || "Confirmed")}</td>
                <td>
                    <button type="button" data-action="toggle-status" data-index="${index}">Toggle Status</button>
                    <button type="button" data-action="delete-app" data-index="${index}">Delete</button>
                </td>
            `;

            tbody.appendChild(row);
        });
    }

    let appointmentsTableBody =
        document.querySelector("#appointments-table tbody");

    if (appointmentsTableBody) {
        appointmentsTableBody.addEventListener("click", function (event) {
            let button = event.target.closest("button");

            if (!button) return;

            let index = Number(button.dataset.index);
            let appointments = getLocalData("appointments", []);

            if (!appointments[index]) return;

            if (button.dataset.action === "toggle-status") {
                appointments[index].status =
                    String(appointments[index].status).toLowerCase() === "cancelled"
                        ? "Confirmed"
                        : "Cancelled";

                setLocalData("appointments", appointments);

                renderAppointments();
            } else if (button.dataset.action === "delete-app") {
                appointments.splice(index, 1);

                setLocalData("appointments", appointments);

                renderAppointments();
            }
        });
    }

    const addAdminForm = document.getElementById("addAdminForm");

    if (addAdminForm) {
        addAdminForm.addEventListener("submit", function (event) {
            event.preventDefault();

            let name = document.getElementById("adminName").value.trim();

            let email = normalizeEmail(
                document.getElementById("adminEmail").value
            );

            let password = document.getElementById("adminPassword").value;

            if (!name || !email || !password) {
                alert("Please fill in all fields.");
                return;
            }

            let users = getLocalData("users", []);

            if (users.some(user =>
                normalizeEmail(user.email) === email
            )) {
                alert("Email already registered.");
                return;
            }

            users.push({
                id: Date.now(),
                name,
                email,
                password,
                role: "admin"
            });
      const newAdmin = {
        AutoID: getAdminId(),
        name,
        email,
        password,
        role: "admin",
      };

            setLocalData("users", users);

            alert("Admin added successfully!");

            addAdminForm.reset();
        });
    }

    populateSpecialtyDropdown();
    renderDoctors();
    renderSpecialties();
    renderPatients();
    renderAppointments();
});

function showAppTable() {
    let button = document.getElementById("show-app-button");
    let list = document.getElementById("appointments-list");

    if (button) button.style.display = "none";
    if (list) list.style.display = "block";
}

//---------------------------- DOCTORS PAGE

document.addEventListener("DOMContentLoaded", function () {
    let doctorsList = document.getElementById("doctors-list");

    if (!doctorsList) return;

    doctorsList.style.display = "grid";
    doctorsList.style.gridTemplateColumns =
        "repeat(auto-fill, minmax(280px, 1fr))";
    doctorsList.style.gap = "20px";
    doctorsList.style.marginTop = "20px";

    let doctors = getData("doctors", []);

    let searchInput =
        document.getElementById("doctor-search") ||
        document.getElementById("search-doctor");

    let specialtyFilter =
        document.getElementById("specialty-filter");

    if (specialtyFilter) {
        let selectedValue = specialtyFilter.value;

        specialtyFilter.innerHTML =
            '<option value="">All Specialties</option>';

        let savedSpecialties = getData("specialties", []);
        let specialties = [...new Set([
            ...(Array.isArray(savedSpecialties) ? savedSpecialties : []),
            ...doctors.map(doc => doc.specialty)
        ].filter(specialty =>
            typeof specialty === "string" && specialty.trim()
        ))];

        specialties.forEach(specialty => {
            let option = document.createElement("option");

            option.value = specialty;
            option.textContent = specialty;

            specialtyFilter.appendChild(option);
        });

        specialtyFilter.value = selectedValue;
    }

    function resolveImagePath(image) {
        if (!image) return "";

        if (
            image.startsWith("../") ||
            image.startsWith("http") ||
            image.startsWith("data:")
        ) {
            return image;
        }

        if (image.startsWith("images/")) {
            return "../" + image;
        }

        return image;
    }

    function renderDoctorsList(list) {
        doctorsList.innerHTML = "";

        if (list.length === 0) {
            doctorsList.innerHTML = "<p>No doctors found.</p>";
            return;
        }

        list.forEach(doc => {
            let card = document.createElement("div");

            card.className = "doctor-card card";

            card.style.background = "#fff";
            card.style.border = "1px solid #ddd";
            card.style.borderRadius = "8px";
            card.style.padding = "20px";
            card.style.boxShadow = "0 2px 5px rgba(0,0,0,0.05)";

            let image = document.createElement("img");

            image.src = resolveImagePath(doc.image || "");
            image.alt = doc.name || "Doctor";
            image.style.width = "100%";
            image.style.height = "260px";
            image.style.objectFit = "contain";
            image.style.borderRadius = "6px";
            image.style.marginBottom = "10px";

            let name = document.createElement("h3");

            name.textContent = doc.name;
            name.style.margin = "10px 0";
            name.style.color = "#0b3c5d";

            let specialty = document.createElement("p");

            specialty.textContent = doc.specialty;
            specialty.style.color = "#555";
            specialty.style.marginBottom = "5px";

            let experience = document.createElement("p");

            experience.textContent =
                "Experience: " + formatExperience(doc.experience);

            experience.style.color = "#777";
            experience.style.marginBottom = "15px";

            let profileLink = document.createElement("a");

            profileLink.href =
                "doctor-profile.html?id=" + encodeURIComponent(resolveDoctorId(doc));

            profileLink.textContent = "View Profile";
            profileLink.style.display = "inline-block";
            profileLink.style.background = "#168b91";
            profileLink.style.color = "#fff";
            profileLink.style.padding = "8px 15px";
            profileLink.style.borderRadius = "4px";
            profileLink.style.textDecoration = "none";

            card.appendChild(image);
            card.appendChild(name);
            card.appendChild(specialty);
            card.appendChild(experience);
            card.appendChild(profileLink);

            doctorsList.appendChild(card);
        });
    }

    function filterAndSearch() {
        let searchValue = searchInput
            ? searchInput.value.toLowerCase().trim()
            : "";

        let specialtyValue = specialtyFilter
            ? specialtyFilter.value
            : "";

        let filtered = doctors.filter(doc => {
            let matchesName =
                String(doc.name || "").toLowerCase().includes(searchValue);

            let matchesSpecialty =
                specialtyValue === "" ||
                doc.specialty === specialtyValue;

            return matchesName && matchesSpecialty;
        });

        renderDoctorsList(filtered);
    }

    renderDoctorsList(doctors);

    if (searchInput) {
        searchInput.addEventListener("input", filterAndSearch);
    }

    if (specialtyFilter) {
        specialtyFilter.addEventListener("change", filterAndSearch);
    }
});

//---------------------------- DOCTOR PROFILE AND BOOKING

document.addEventListener("DOMContentLoaded", function () {
    let slotsList = document.querySelector(".slots-list");
    let bookButton = document.querySelector(".schedule-card button");
    let dateInput = document.getElementById("appointment-date");

    if (!slotsList || !bookButton || !dateInput) return;

    let doctors = getData("doctors", []);

    let params = new URLSearchParams(window.location.search);
    let doctorId = params.get("id");

    let pageName = window.location.pathname.split("/").pop();

    let doctor = null;

    if (doctorId !== null) {
        doctor = doctors.find(doc =>
            String(resolveDoctorId(doc)) === String(doctorId)
        );
    } else {
        doctor = doctors.find(doc =>
            doc.profilePage === pageName
        ) || doctors[0] || null;
    }

    if (!doctor) {
        slotsList.innerHTML =
            "<li class='slot-item'>Doctor not found.</li>";

        bookButton.disabled = true;

        return;
    }

    const currentUser = getData("currentUser", null);

    if (!currentUser || currentUser.role !== "patient") {
        bookButton.disabled = true;

        const bookingNotice = document.createElement("p");
        bookingNotice.className = "booking-login-note";
        bookingNotice.textContent = currentUser
            ? "Only patient accounts can book appointments."
            : "Log in as a patient to book an appointment.";
        bookButton.insertAdjacentElement("afterend", bookingNotice);
    }

    const profileTop = document.querySelector(".profile-top");

    if (profileTop) {
        const profileImage = profileTop.querySelector("img");
        const profileName = profileTop.querySelector("h2");
        const profileSpecialty = profileTop.querySelector("p");

        if (profileImage) {
            profileImage.src = doctor.image || "";
            profileImage.alt = doctor.name;
        }

        if (profileName) {
            profileName.textContent = doctor.name;
        }

        if (profileSpecialty) {
            profileSpecialty.textContent = doctor.specialty;
        }
    }

    let profileRows = document.querySelectorAll(".profile-card .info-row");

    if (profileRows.length >= 5) {
        let values = [
            formatExperience(doctor.experience),
            doctor.languages || "Not specified",
            doctor.focusAreas || "Not specified",
            doctor.qualifications || "Not specified",
            doctor.bio || "Not specified"
        ];

        for (let i = 0; i < values.length; i++) {
            let target = i === 4
                ? profileRows[i].querySelector("p")
                : profileRows[i].querySelector("span:not(.info-label)");

            if (target) {
                target.textContent = values[i];
            }
        }
    }

    const days = [
            "Sunday",
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
            "Saturday"
    ];

    function getLocalDateString(date = new Date()) {
        let month = String(date.getMonth() + 1).padStart(2, "0");
        let day = String(date.getDate()).padStart(2, "0");

        return date.getFullYear() + "-" + month + "-" + day;
    }

    dateInput.min = getLocalDateString();

    function parseSlot(slotText, selectedDate) {
        let parts = slotText.split(" - ");

        if (parts.length < 2 || !selectedDate) return null;

        let dateParts = selectedDate.split("-").map(Number);

        if (dateParts.length !== 3) return null;

        let date = new Date(dateParts[0], dateParts[1] - 1, dateParts[2]);

        if (
            Number.isNaN(date.getTime()) ||
            getLocalDateString(date) !== selectedDate ||
            days[date.getDay()] !== parts[0].trim()
        ) {
            return null;
        }

        return {
            date: selectedDate,
            time: parts.slice(1).join(" - ").trim()
        };
    }

    function isPastSlot(date, time) {
        let today = getLocalDateString();

        if (date < today) return true;
        if (date > today) return false;

        let match = time.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);

        if (!match) return false;

        let hour = Number(match[1]) % 12;

        if (match[3].toUpperCase() === "PM") {
            hour += 12;
        }

        let slotDate = new Date();
        slotDate.setHours(hour, Number(match[2]), 0, 0);

        return slotDate <= new Date();
    }

    function isBooked(date, time) {
        let appointments = getData("appointments", []);

        return appointments.some(app =>
            String(app.doctorId) === String(doctor.id) &&
            app.date === date &&
            app.time === time &&
            String(app.status || "Confirmed").toLowerCase() !== "cancelled"
        );
    }

    let selectedSlot = null;

    function renderSlots() {
        let slots = Array.isArray(doctor.slots) ? doctor.slots : [];

        slotsList.innerHTML = "";
        selectedSlot = null;

        if (slots.length === 0) {
            slotsList.innerHTML =
                "<li class='slot-item'>No available slots yet.</li>";
            return;
        }

        let selectedDate = dateInput.value;

        if (!selectedDate) {
            slotsList.innerHTML =
                "<li class='slot-item'>Choose a date to view available times.</li>";
            return;
        }

        if (selectedDate < dateInput.min) {
            dateInput.value = dateInput.min;
            selectedDate = dateInput.value;
        }

        let matchingSlots = 0;

        slots.forEach(slotText => {
            let slot = parseSlot(String(slotText), selectedDate);

            if (!slot) return;
            matchingSlots++;

            let li = document.createElement("li");

            li.className = "slot-item";
            li.textContent = slot.date + " - " + slot.time;

            li.style.padding = "10px";
            li.style.margin = "5px 0";
            li.style.border = "1px solid #ddd";
            li.style.borderRadius = "4px";

            if (isPastSlot(slot.date, slot.time)) {
                li.textContent += " (Past)";
                li.style.opacity = "0.5";
                li.style.cursor = "not-allowed";
                slotsList.appendChild(li);
                return;
            }

            if (isBooked(slot.date, slot.time)) {
                li.textContent += " (Booked)";
                li.style.opacity = "0.5";
                li.style.cursor = "not-allowed";

                slotsList.appendChild(li);
                return;
            }

            li.style.cursor = "pointer";

            li.addEventListener("click", function () {
                slotsList.querySelectorAll(".slot-item").forEach(item => {
                    item.style.backgroundColor = "";
                    item.style.borderColor = "#ddd";
                });

                selectedSlot = slot;

                li.style.backgroundColor = "#d8f3f5";
                li.style.borderColor = "#168b91";
            });

            slotsList.appendChild(li);
        });

        if (matchingSlots === 0) {
            slotsList.innerHTML =
                "<li class='slot-item'>No scheduled times on this date.</li>";
            return;
        }

        if (slotsList.children.length === 0) {
            slotsList.innerHTML =
                "<li class='slot-item'>No available slots right now.</li>";
        }
    }

    dateInput.addEventListener("change", renderSlots);

    bookButton.addEventListener("click", function (event) {
        event.preventDefault();

        let currentUser = getData("currentUser", null);

        if (!currentUser || currentUser.role !== "patient") {
            alert("Please login as a patient to book an appointment.");
            window.location.href = getPagePath("index.html");
            return;
        }

        if (!selectedSlot) {
            alert("Please select a time slot first.");
            return;
        }

        if (isPastSlot(selectedSlot.date, selectedSlot.time)) {
            alert("This appointment time has already passed. Please choose another one.");
            renderSlots();
            return;
        }

        if (isBooked(selectedSlot.date, selectedSlot.time)) {
            alert("This time slot is already booked. Please choose another one.");
            renderSlots();
            return;
        }

        let appointments = getData("appointments", []);

        let appointmentId = Date.now();

        let newAppointment = {
            id: appointmentId,
            createdAt: appointmentId,
            patientEmail: normalizeEmail(currentUser.email),
            patientName: currentUser.name,
            doctorId: doctor.id,
            doctorName: doctor.name,
            specialty: doctor.specialty,
            date: selectedSlot.date,
            time: selectedSlot.time,
            status: "Confirmed"
        };

        appointments.push(newAppointment);

        saveData("appointments", appointments);

        selectedSlot = null;

        renderSlots();

        alert("Appointment booked successfully!");

    });

    window.addEventListener("storage", function (event) {
        if (event.key === "appointments") {
            renderSlots();
        }
    });

    renderSlots();
});

//---------------------------- MY APPOINTMENTS

document.addEventListener("DOMContentLoaded", function () {
    let appointmentsBody = document.getElementById("my-appointments-body");

    if (!appointmentsBody) return;

    let currentUser = getData("currentUser", null);

    if (!currentUser || currentUser.role !== "patient") {
        window.location.href = getPagePath("index.html");
        return;
    }

    function renderMyAppointments() {
        let allAppointments = getData("appointments", []);

        let myAppointments = allAppointments
            .filter(app =>
                normalizeEmail(app.patientEmail) === normalizeEmail(currentUser.email)
            )
            .sort((a, b) =>
                Number(b.createdAt || b.id || 0) -
                Number(a.createdAt || a.id || 0)
            );

        appointmentsBody.innerHTML = "";

        if (myAppointments.length === 0) {
            appointmentsBody.innerHTML =
                '<tr><td colspan="6">You have no appointments yet.</td></tr>';
            return;
        }

        myAppointments.forEach(app => {
            let row = document.createElement("tr");

            let values = [
                app.doctorName,
                app.specialty,
                app.date,
                app.time,
                app.status || "Confirmed"
            ];

            values.forEach(value => {
                let cell = document.createElement("td");
                cell.textContent = value || "";
                row.appendChild(cell);
            });

            let actionCell = document.createElement("td");

            if (
                String(app.status || "Confirmed").toLowerCase() !== "cancelled"
            ) {
                let cancelButton = document.createElement("button");

                cancelButton.type = "button";
                cancelButton.textContent = "Cancel";

                cancelButton.addEventListener("click", function () {
                    cancelAppointment(app.id);
                });

                actionCell.appendChild(cancelButton);
            } else {
                actionCell.textContent = "Cancelled";
            }

            row.appendChild(actionCell);

            appointmentsBody.appendChild(row);
        });
    }

    function cancelAppointment(appointmentId) {
        if (!confirm("Are you sure you want to cancel this appointment?")) {
            return;
        }

        let allAppointments = getData("appointments", []);

        let appointment = allAppointments.find(app =>
            String(app.id) === String(appointmentId)
        );

        if (
            !appointment ||
            normalizeEmail(appointment.patientEmail) !== normalizeEmail(currentUser.email)
        ) {
            return;
        }

        appointment.status = "Cancelled";

        saveData("appointments", allAppointments);

        renderMyAppointments();
    }

    window.cancelAppointment = cancelAppointment;

    renderMyAppointments();

});
//---------------------------- DOCTOR DASHBOARD

document.addEventListener("DOMContentLoaded", function () {

    const dashboard = document.getElementById("dd-top");

    if (!dashboard) return;

    // Check doctor login
    let currentUser = getData("currentUser", null);

    if (!currentUser || currentUser.role !== "doctor") {
        alert("Please login as a doctor.");
        window.location.href = getPagePath("index.html");
        return;
    }

    // Get doctor data
    function getDoctor() {
        let doctors = getData("doctors", []);

        return doctors.find(doc =>
            (
                currentUser.doctorId &&
                String(doc.id) === String(currentUser.doctorId)
            ) ||
            normalizeEmail(doc.email) === normalizeEmail(currentUser.email)
        );
    }

    let doctor = getDoctor();

    if (!doctor) {
        document.getElementById("dd-warning").textContent =
            "Doctor profile not found. Please contact the administrator.";

        document.getElementById("dd-warning").classList.remove("hidden");

        document.querySelectorAll(".dd-needs-doctor").forEach(section => {
            section.style.display = "none";
        });

        return;
    }

   
    function getAppointments() {
        let appointments = getData("appointments", []);

        return appointments.filter(app =>
            String(app.doctorId) === String(doctor.id)
        );
    }

    
    function getPatientPhone(email) {
        let users = getData("users", []);

        let patient = users.find(user =>
            user.role === "patient" &&
            normalizeEmail(user.email) === normalizeEmail(email)
        );

        return patient ? patient.phone || "N/A" : "N/A";
    }

    
    function getToday() {
        let today = new Date();

        let year = today.getFullYear();
        let month = String(today.getMonth() + 1).padStart(2, "0");
        let day = String(today.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    
    function formatDate(date) {
        if (!date) return "N/A";

        let parts = date.split("-");

        if (parts.length !== 3) return date;

        return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }

    function getStatus(app) {
        return app.status || "Confirmed";
    }


    function isCancelled(app) {
        return getStatus(app).toLowerCase() === "cancelled";
    }

    function renderDoctorProfile() {
        document.getElementById("dd-welcome").textContent =
            `Welcome, ${doctor.name}`;

        document.getElementById("dd-name").textContent =
            doctor.name || currentUser.name;

        document.getElementById("dd-specialty").textContent =
            doctor.specialty || "Not specified";

        document.getElementById("dd-experience").textContent =
            formatExperience(doctor.experience);

        document.getElementById("dd-languages").textContent =
            doctor.languages || "Not specified";

        document.getElementById("dd-email").textContent =
            currentUser.email;

        let photo = document.getElementById("dd-photo");

        photo.src = doctor.image || "";
        photo.alt = doctor.name || "Doctor";

        let publicLink = document.getElementById("dd-public-link");

        if (publicLink) {
            publicLink.href =
                `doctor-profile.html?id=${encodeURIComponent(doctor.id)}`;
        }

        let hoursStat = document.getElementById("dd-hours-stat");
        let hoursValue = Number(doctor.hoursWorkedThisMonth);

        if (
            doctor.hoursWorkedThisMonth === undefined ||
            doctor.hoursWorkedThisMonth === null ||
            !Number.isFinite(hoursValue)
        ) {
            hoursStat.hidden = true;
        } else {
            document.getElementById("dd-count-hours-this-month").textContent =
                hoursValue;
            hoursStat.hidden = false;
        }
    }

    
    function createAppointmentRow(app, showDate) {
        let row = document.createElement("tr");

        let values = [
            app.patientName || "Unknown Patient",
            getPatientPhone(app.patientEmail)
        ];

        if (showDate) {
            values.push(formatDate(app.date));
        }

        values.push(
            app.time || "N/A",
            getStatus(app)
        );

        values.forEach(value => {
            let cell = document.createElement("td");

            cell.textContent = value;

            row.appendChild(cell);
        });

        let actionCell = document.createElement("td");

        if (!isCancelled(app)) {
            let cancelButton = document.createElement("button");

            cancelButton.type = "button";
            cancelButton.textContent = "Cancel";

            cancelButton.addEventListener("click", function () {
                cancelDoctorAppointment(app.id);
            });

            actionCell.appendChild(cancelButton);

        } else {
            actionCell.textContent = "No Action";
        }

        row.appendChild(actionCell);

        return row;
    }

  
    function cancelDoctorAppointment(appointmentId) {

        if (!confirm("Are you sure you want to cancel this appointment?")) {
            return;
        }

        let appointments = getData("appointments", []);

        let appointment = appointments.find(app =>
            String(app.id) === String(appointmentId) &&
            String(app.doctorId) === String(doctor.id)
        );

        if (!appointment || isCancelled(appointment)) return;

        appointment.status = "Cancelled";

        saveData("appointments", appointments);

        renderDashboard();
    }

    function renderTodayAppointments(appointments) {
        let tbody = document.getElementById("dd-today-body");

        tbody.innerHTML = "";

        let todayAppointments = appointments.filter(app =>
            app.date === getToday() && !isCancelled(app)
        );

        if (todayAppointments.length === 0) {
            tbody.innerHTML =
                '<tr><td colspan="5">No appointments today.</td></tr>';

            return;
        }

        todayAppointments.forEach(app => {
            tbody.appendChild(createAppointmentRow(app, false));
        });
    }


    function renderUpcomingAppointments(appointments) {
        let tbody = document.getElementById("dd-upcoming-body");

        tbody.innerHTML = "";

        let upcomingAppointments = appointments.filter(app =>
            app.date > getToday() && !isCancelled(app)
        );

        if (upcomingAppointments.length === 0) {
            tbody.innerHTML =
                '<tr><td colspan="6">No upcoming appointments.</td></tr>';

            return;
        }

        upcomingAppointments.sort((a, b) =>
            a.date.localeCompare(b.date)
        );

        upcomingAppointments.forEach(app => {
            tbody.appendChild(createAppointmentRow(app, true));
        });
    }

   
    function renderAllAppointments(appointments) {
        let tbody = document.getElementById("dd-all-body");

        tbody.innerHTML = "";

        let searchInput = document.getElementById("dd-search");
        let periodFilter = document.getElementById("dd-filter-period");
        let statusFilter = document.getElementById("dd-filter-status");

        let searchValue = searchInput.value.trim().toLowerCase();
        let periodValue = periodFilter.value;
        let statusValue = statusFilter.value;

        let filtered = appointments.filter(app => {

            let matchesName =
                String(app.patientName || "")
                    .toLowerCase()
                    .includes(searchValue);

            let matchesPeriod = true;

            if (periodValue === "today") {
                matchesPeriod = app.date === getToday();

            } else if (periodValue === "upcoming") {
                matchesPeriod = app.date > getToday();

            } else if (periodValue === "past") {
                matchesPeriod = app.date < getToday();
            }

            let matchesStatus = true;

            if (statusValue === "confirmed") {
                matchesStatus = !isCancelled(app);

            } else if (statusValue === "cancelled") {
                matchesStatus = isCancelled(app);
            }

            return matchesName && matchesPeriod && matchesStatus;
        });

        if (filtered.length === 0) {
            tbody.innerHTML =
                '<tr><td colspan="6">No appointments found.</td></tr>';

            return;
        }

        filtered.sort((a, b) =>
            String(b.date || "").localeCompare(String(a.date || ""))
        );

        filtered.forEach(app => {
            tbody.appendChild(createAppointmentRow(app, true));
        });
    }

  
    function renderStatistics(appointments) {
        let today = getToday();

        let todayAppointments = appointments.filter(app =>
            app.date === today && !isCancelled(app)
        );

        let upcomingAppointments = appointments.filter(app =>
            app.date > today && !isCancelled(app)
        );

        let cancelledAppointments = appointments.filter(app =>
            isCancelled(app)
        );

        let uniquePatients = new Set(
            appointments
                .filter(app => !isCancelled(app))
                .map(app => normalizeEmail(app.patientEmail))
        );

        document.getElementById("dd-count-today").textContent =
            todayAppointments.length;

        document.getElementById("dd-count-upcoming").textContent =
            upcomingAppointments.length;

        document.getElementById("dd-count-patients").textContent =
            uniquePatients.size;

        document.getElementById("dd-count-cancelled").textContent =
            cancelledAppointments.length;
    }


    function renderSlots() {
        let slotsList = document.getElementById("dd-slot-list");

        slotsList.innerHTML = "";

        if (!Array.isArray(doctor.slots)) {
            doctor.slots = [];
        }

        if (doctor.slots.length === 0) {
            slotsList.textContent = "No available slots.";
            return;
        }

        doctor.slots.forEach((slot, index) => {

            let item = document.createElement("div");

            item.className = "dd-slot-item";

            let slotText = document.createElement("span");

            slotText.textContent = slot;

            let removeButton = document.createElement("button");

            removeButton.type = "button";
            removeButton.className = "dd-slot-remove";
            removeButton.textContent = "Remove";

            removeButton.addEventListener("click", function () {

                if (!confirm("Remove this slot from your schedule?")) {
                    return;
                }

                doctor.slots.splice(index, 1);

                saveData("doctors", getUpdatedDoctors());

                renderSlots();
            });

            item.appendChild(slotText);
            item.appendChild(removeButton);

            slotsList.appendChild(item);
        });
    }

  
    function getUpdatedDoctors() {
        let doctors = getData("doctors", []);

        return doctors.map(doc =>
            String(doc.id) === String(doctor.id)
                ? doctor
                : doc
        );
    }

   
    let slotForm = document.getElementById("dd-slot-form");

    slotForm.addEventListener("submit", function (event) {
        event.preventDefault();

        let day = document.getElementById("dd-slot-day").value;
        let time = document.getElementById("dd-slot-time").value;

        if (!day || !time) return;

       
        let [hours, minutes] = time.split(":");

        let hour = Number(hours);
        let period = hour >= 12 ? "PM" : "AM";

        hour = hour % 12 || 12;

        let formattedTime =
            `${String(hour).padStart(2, "0")}:${minutes} ${period}`;

        let newSlot = `${day} - ${formattedTime}`;

        if (doctor.slots.includes(newSlot)) {
            alert("This slot already exists.");
            return;
        }

        doctor.slots.push(newSlot);

        saveData("doctors", getUpdatedDoctors());

        slotForm.reset();

        renderSlots();

        alert("Schedule updated successfully!");
    });

    // Search and filter events
    document.getElementById("dd-search").addEventListener("input", function () {
        renderAllAppointments(getAppointments());
    });

    document.getElementById("dd-filter-period").addEventListener("change", function () {
        renderAllAppointments(getAppointments());
    });

    document.getElementById("dd-filter-status").addEventListener("change", function () {
        renderAllAppointments(getAppointments());
    });

  
    function renderDashboard() {
        let appointments = getAppointments();

        renderStatistics(appointments);
        renderTodayAppointments(appointments);
        renderUpcomingAppointments(appointments);
        renderAllAppointments(appointments);
        renderSlots();
    }

 
    renderDoctorProfile();
    renderDashboard();

});