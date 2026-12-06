//---------------------------- INDEX
// localStorage
let defaultUsers = [
    { name: "Ali Ahmed", email: "ali_ahmed@gmail.com", password: "123", role: "admin", phone: "011010628122", AutoID: 501 },
    { name: "Omar Zeyad", email: "omar_zeyad@gmail.com", password: "123", role: "admin", phone: "01834929812908", AutoID: 502 },
    { name: "Diaa Awady", email: "diaa_awady@gmail.com", password: "123", role: "doctor", phone: "015675333", AutoID: 1 },
    { name: "Mariam Ahmed", email: "mariam_ahmed@gmail.com", password: "123", role: "doctor", phone: "012346742", AutoID: 2 },
    { name: "Mohamed Ehab", email: "mohamed_ehab@gmail.com", password: "123", role: "patient", phone: "0126767676767", AutoID: 201 },
    { name: "Ahmed Salah", email: "ahmed_salah@gmail.com", password: "123", role: "patient", phone: "0129045674", AutoID: 202 }
];

if (!localStorage.getItem("users")) {
    localStorage.setItem("users", JSON.stringify(defaultUsers));
}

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
            delete storedDoctors[i].doctorId;
            delete storedDoctors[i].id;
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

        // add new patient from a make account 
        let newPatient = {
            AutoID: getPatientId(),
            name: name,
            phone: phone,
            email: email,
            password: password,
            role: "patient"
        };

        users.push(newPatient);
        
        // save current user in localStorage & go to patient dashboard
        localStorage.removeItem("currentUser");
        localStorage.removeItem("role");
        localStorage.removeItem("userName");

        localStorage.setItem("users", JSON.stringify(users));
        localStorage.setItem("role", "patient");
        localStorage.setItem("userName", newPatient.name);
        localStorage.setItem("currentUser", JSON.stringify(newPatient));

        alert("account created successfully!");
        registerForm.reset();
        window.location.href = "pateint-dashboard.html";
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
        localStorage.removeItem("currentUser");
        localStorage.removeItem("role");
        localStorage.removeItem("userName");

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
            window.location.href = "pateint-dashboard.html";
        }
    });
}

//                show and hide elements according to the role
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

//---------------------------------------------------------------------
// pateint dashboard (yahia ahmed )

document.addEventListener("DOMContentLoaded", function () {
    let currentUser = JSON.parse(localStorage.getItem("currentUser"));

    if (!currentUser || currentUser.role !== "patient") {
        return;
    }

    const displayName = document.getElementById("displayName");
    const displayEmail = document.getElementById("displayEmail");
    const displayPhone = document.getElementById("displayPhone");

    if (displayName) displayName.textContent = currentUser.name;
    if (displayEmail) displayEmail.textContent = currentUser.email;
    if (displayPhone) displayPhone.textContent = currentUser.phone;

    const nameInput = document.getElementById("name");
    const emailInput = document.getElementById("email");
    const phoneInput = document.getElementById("phone");

    if (nameInput) nameInput.value = currentUser.name;
    if (emailInput) emailInput.value = currentUser.email;
    if (phoneInput) phoneInput.value = currentUser.phone || currentUser.phoneNumber || "";// for default phone 

    var profileForm = document.getElementById("profileForm");

    if (profileForm) {
        profileForm.addEventListener("submit", function (event) {
            event.preventDefault();

            // لet the values from the inputs
            var name = document.getElementById("name").value.trim();
            var email = document.getElementById("email").value.trim();
            var phone = document.getElementById("phone").value.trim();

            if (name == "" || email == "" || phone == "") {
                alert("Please fill in all fields.");
            } else {
                let users = JSON.parse(localStorage.getItem("users")) || [];
                // making array to read account from the local storage 
                for (let i = 0; i < users.length; i++) {
                    if (users[i].email === currentUser.email) {
                        users[i].name = name;
                        users[i].email = email;
                        users[i].phone = phone;
                    }
                }

                currentUser.name = name;
                currentUser.email = email;
                currentUser.phone = phone;

                localStorage.setItem("currentUser", JSON.stringify(currentUser));
                localStorage.setItem("userName", name);
                localStorage.setItem("users", JSON.stringify(users));

                if (displayName) displayName.textContent = name;
                if (displayEmail) displayEmail.textContent = email;
                if (displayPhone) displayPhone.textContent = phone;

                alert("Profile updated successfully!");
            }
        });
    }

    // confirm the logout 
    var logoutLink = document.getElementById("logoutLink");

    if (logoutLink) {
        logoutLink.addEventListener("click", function (event) {
            var answer = confirm("Are you sure you want to logout?");

            if (answer == false) {
                event.preventDefault();
            } else {
                event.preventDefault();
                logout();
            }
        });
    }
});
// -------------------------admin dashboard logic --------------------
document.addEventListener("DOMContentLoaded", () => {
  const docForm = document.getElementById("doctorForm");
  if (!docForm) return;

  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  // ------- auth -- 
  // if (!currentUser || currentUser.role !== "admin") {
  //   alert("Unauthorized access. Please log in as an admin.");
  //   window.location.href = "index.html";
  //   return;
  // }

  const getData = (key, fallback = []) => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  };

  const setData = (key, value) => {
    localStorage.setItem(key, JSON.stringify(value));
  };

  const escapeHTML = (value) => {
    const div = document.createElement("div");
    div.textContent = value == null ? "" : String(value);
    return div.innerHTML;
  };

  // Initialize default specialties
  let specialties = getData("specialties", []);
  if (!Array.isArray(specialties) || specialties.length === 0) {
    specialties = ["Cardiology", "Dermatology", "Pediatrics", "Orthopedics"];
    setData("specialties", specialties);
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
    adminLogoutBtn.addEventListener("click", (e) => {
      e.preventDefault();
      logout();
    });
  }

  function populateSpecialtyDropdown() {
    const currentSpecialties = getData("specialties", []);
    const previousVal = docSpecialtySelect.value;

    docSpecialtySelect.innerHTML = '<option value="">Select Specialty</option>';
    currentSpecialties.forEach((spec) => {
      const option = document.createElement("option");
      option.value = spec;
      option.textContent = spec;
      docSpecialtySelect.appendChild(option);
    });

    if (currentSpecialties.includes(previousVal)) {
      docSpecialtySelect.value = previousVal;
    }
  }

  function resetDoctorForm() {
    docForm.reset();
    docIdInput.value = "";
    docSubmitBtn.textContent = "Add Doctor";
    docCancelBtn.classList.add("hidden");
    docEmailInput.removeAttribute("readonly");
    docPasswordInput.setAttribute("required", "");
    docPasswordInput.placeholder = "Temporary Password";
    populateSpecialtyDropdown();
  }

  function renderDoctors() {
    const doctors = getData("doctors", []);
    const tbody = document.querySelector("#doctors-table tbody");
    tbody.innerHTML = "";

    if (doctors.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5">No doctors found.</td></tr>';
      return;
    }

    doctors.forEach((doc) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
                <td>${escapeHTML(doc.name)}</td>
                <td>${escapeHTML(doc.specialty)}</td>
                <td>${escapeHTML(doc.experience)} yrs</td>
                <td>${escapeHTML(doc.email || "N/A")}</td>
                <td>
                    <button type="button" data-action="edit-doc" data-id="${escapeHTML(doc.AutoID)}">Edit</button>
                    <button type="button" data-action="delete-doc" data-id="${escapeHTML(doc.AutoID)}">Delete</button>
                </td>
            `;
      tbody.appendChild(tr);
    });
  }

  docForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const doctors = getData("doctors", []);
    const users = getData("users", []);
    const idVal = docIdInput.value.trim();

    const name = docNameInput.value.trim();
    const specialty = docSpecialtySelect.value;
    const experience = Number(docExpInput.value);
    const email = docEmailInput.value.trim().toLowerCase();
    const bio = docBioInput.value.trim() || "Experienced specialist.";
    const image = docImageInput.value.trim();

    if (!name || !specialty || !email || !image) return;

    if (idVal) {
      const docIndex = doctors.findIndex((d) => String(d.AutoID) === idVal);
      if (docIndex === -1) return;

      const existingDoc = doctors[docIndex];
      const oldEmail = existingDoc.email;

      if (email !== oldEmail && users.some((u) => u.email === email)) {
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
        image,
      };
      setData("doctors", doctors);

      const userIndex = users.findIndex(
        (u) => u.email === oldEmail && u.role === "doctor",
      );
      if (userIndex !== -1) {
        users[userIndex].name = name;
        users[userIndex].email = email;
        if (docPasswordInput.value.trim()) {
          users[userIndex].password = docPasswordInput.value.trim();
        }
        setData("users", users);
      }

      alert("Doctor and user account updated successfully.");
    } else {
      const emailExists = users.some((u) => u.email === email);
      if (emailExists) {
        alert("A user with this email already exists.");
        return;
      }

      const password = docPasswordInput.value.trim();
      if (!password) {
        alert("Please provide a password for the doctor.");
        return;
      }

      const doctorId = getDoctorId();
      if (doctorId === null) return;

      const newDoctor = {
        AutoID: doctorId,
        name,
        specialty,
        experience,
        email,
        bio,
        image,
      };
      doctors.push(newDoctor);
      setData("doctors", doctors);

      const newUser = {
        AutoID: doctorId,
        name,
        email,
        password,
        role: "doctor",
      };
      users.push(newUser);
      setData("users", users);

      alert("Doctor and login account created successfully.");
    }

    resetDoctorForm();
    renderDoctors();
    renderAppointments();
  });

  docCancelBtn.addEventListener("click", resetDoctorForm);

  document
    .querySelector("#doctors-table tbody")
    .addEventListener("click", (e) => {
      const btn = e.target.closest("button");
      if (!btn) return;

      const action = btn.dataset.action;
      const id = btn.dataset.id;
      const doctors = getData("doctors", []);

      if (action === "edit-doc") {
        const doc = doctors.find((d) => String(d.AutoID) === String(id));
        if (!doc) return;

        populateSpecialtyDropdown();
        if (
          doc.specialty &&
          !Array.from(docSpecialtySelect.options).some(
            (o) => o.value === doc.specialty,
          )
        ) {
          const extraOpt = document.createElement("option");
          extraOpt.value = doc.specialty;
          extraOpt.textContent = doc.specialty;
          docSpecialtySelect.appendChild(extraOpt);
        }

        docIdInput.value = doc.AutoID;
        docNameInput.value = doc.name || "";
        docSpecialtySelect.value = doc.specialty || "";
        docExpInput.value = doc.experience ?? 0;
        docEmailInput.value = doc.email || "";
        docPasswordInput.value = "";
        docPasswordInput.removeAttribute("required");
        docPasswordInput.placeholder = "New Password (leave empty to keep)";
        docBioInput.value = doc.bio || "";
        docImageInput.value = doc.image || "";

        docSubmitBtn.textContent = "Update Doctor";
        docCancelBtn.classList.remove("hidden");
        docNameInput.focus();
      } else if (action === "delete-doc") {
        const docToDelete = doctors.find((d) => String(d.AutoID) === String(id));
        if (!docToDelete) return;

        const filteredDocs = doctors.filter((d) => String(d.AutoID) !== String(id));
        setData("doctors", filteredDocs);

        const users = getData("users", []);
        const filteredUsers = users.filter(
          (u) => !(u.email === docToDelete.email && u.role === "doctor"),
        );
        setData("users", filteredUsers);

        if (docIdInput.value === String(id)) {
          resetDoctorForm();
        }

        alert("Doctor and their account deleted successfully.");
        renderDoctors();
        renderAppointments();
      }
    });

  const specialtyForm = document.getElementById("specialtyForm");

  function renderSpecialties() {
    const list = getData("specialties", []);
    const tbody = document.querySelector("#spec-table tbody");
    tbody.innerHTML = "";

    if (list.length === 0) {
      tbody.innerHTML = '<tr><td colspan="2">No specialties found.</td></tr>';
      return;
    }

    list.forEach((spec, index) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
                <td>${escapeHTML(spec)}</td>
                <td><button type="button" data-action="delete-spec" data-index="${index}">Delete</button></td>
            `;
      tbody.appendChild(tr);
    });
  }

  specialtyForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("specialty-name");
    const value = input.value.trim();
    if (!value) return;

    const list = getData("specialties", []);
    const exists = list.some((s) => s.toLowerCase() === value.toLowerCase());
    if (!exists) {
      list.push(value);
      setData("specialties", list);
      populateSpecialtyDropdown();
      renderSpecialties();
    }
    input.value = "";
  });

  document.querySelector("#spec-table tbody").addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn || btn.dataset.action !== "delete-spec") return;

    const index = Number(btn.dataset.index);
    const list = getData("specialties", []);
    if (index < 0 || index >= list.length) return;

    list.splice(index, 1);
    setData("specialties", list);
    populateSpecialtyDropdown();
    renderSpecialties();
  });

  function renderPatients() {
    const users = getData("users", []);
    const patients = users.filter((u) => u && u.role === "patient");
    const tbody = document.querySelector("#patients-table tbody");
    tbody.innerHTML = "";

    if (patients.length === 0) {
      tbody.innerHTML = '<tr><td colspan="3">No patients found.</td></tr>';
      return;
    }

    patients.forEach((patient) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
                <td>${escapeHTML(patient.name || "N/A")}</td>
                <td>${escapeHTML(patient.email || "N/A")}</td>
                <td><button type="button" data-action="delete-patient" data-email="${escapeHTML(patient.email)}">Remove</button></td>
            `;
      tbody.appendChild(tr);
    });
  }

  document
    .querySelector("#patients-table tbody")
    .addEventListener("click", (e) => {
      const btn = e.target.closest("button");
      if (!btn || btn.dataset.action !== "delete-patient") return;

      const email = btn.dataset.email;
      const users = getData("users", []);
      const updatedUsers = users.filter(
        (u) => !(u.role === "patient" && u.email === email),
      );
      setData("users", updatedUsers);
      renderPatients();
    });

  function renderAppointments() {
    const appointments = getData("appointments", []);
    const doctors = getData("doctors", []);
    const tbody = document.querySelector("#appointments-table tbody");
    tbody.innerHTML = "";

    if (appointments.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5">No appointments found.</td></tr>';
      return;
    }

    appointments.forEach((app, index) => {
      const doc = doctors.find((d) => String(d.AutoID) === String(app.doctorId));
      const doctorName = doc ? doc.name : app.doctorName || "Unknown Doctor";
      const status = app.status || "Confirmed";
      const dateTime = ((app.date || "") + " " + (app.time || "")).trim();

      const tr = document.createElement("tr");
      tr.innerHTML = `
                <td>${escapeHTML(app.patientName || "Patient")}</td>
                <td>${escapeHTML(doctorName)}</td>
                <td>${escapeHTML(dateTime)}</td>
                <td>${escapeHTML(status)}</td>
                <td>
                    <button type="button" data-action="toggle-status" data-index="${index}">Toggle Status</button>
                    <button type="button" data-action="delete-app" data-index="${index}">Delete</button>
                </td>
            `;
      tbody.appendChild(tr);
    });
  }

  document
    .querySelector("#appointments-table tbody")
    .addEventListener("click", (e) => {
      const btn = e.target.closest("button");
      if (!btn) return;

      const index = Number(btn.dataset.index);
      const appointments = getData("appointments", []);
      if (Number.isNaN(index) || !appointments[index]) return;

      if (btn.dataset.action === "toggle-status") {
        appointments[index].status =
          appointments[index].status === "Cancelled"
            ? "Confirmed"
            : "Cancelled";
        setData("appointments", appointments);
        renderAppointments();
      } else if (btn.dataset.action === "delete-app") {
        appointments.splice(index, 1);
        setData("appointments", appointments);
        renderAppointments();
      }
    });

  // Add new admin logic
  const addAdminForm = document.getElementById("addAdminForm");
  if (addAdminForm) {
    addAdminForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const name = document.getElementById("adminName").value.trim();
      const email = document
        .getElementById("adminEmail")
        .value.trim()
        .toLowerCase();
      const password = document.getElementById("adminPassword").value;

      if (!name || !email || !password) {
        alert("Please fill in all fields.");
        return;
      }

      const users = getData("users", []);

      if (users.some((u) => String(u.email).toLowerCase() === email)) {
        alert("Email already registered.");
        return;
      }

      const newAdmin = {
        AutoID: getAdminId(),
        name,
        email,
        password,
        role: "admin",
      };

      users.push(newAdmin);
      setData("users", users);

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