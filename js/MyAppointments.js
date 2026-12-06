// My Appointments Logic 

document.addEventListener("DOMContentLoaded", () => {
  const appointmentsList = document.getElementById("appointments-list");
  if (!appointmentsList) return;
  const tableBody = document.getElementById("appointments-table-body");
  if (!tableBody) return;

  const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");
  if (!currentUser){
    appointmentsList.innerHTML = "Please log in first";
    return;
  }
  if(currentUser.role !=="patient" && currentUser.role !=="doctor"){
     appointmentsList.innerHTML ="You have to be a patient or doctor to view this page"
     return;
  }

  const otherPersonHeading = document.getElementById("other-person-heading");
  if (otherPersonHeading) {
    otherPersonHeading.textContent =
      currentUser.role === "patient" ? "Doctor" : "Patient";
  }

  const normalizeEmail = email => String(email || "").trim().toLowerCase();
  const normalizeName = name => String(name || "").trim().toLowerCase();
  const appointments = JSON.parse(localStorage.getItem("appointments") || "[]");
  const doctors = JSON.parse(localStorage.getItem("doctors") || "[]");
  const currentDoctor = currentUser.role === "doctor"
    ? doctors.find(doctor =>
      normalizeEmail(doctor.email) === normalizeEmail(currentUser.email)
    )
    : null;
  const doctorId = currentDoctor
    ? currentDoctor.id !== undefined && currentDoctor.id !== null
      ? currentDoctor.id
      : currentDoctor.AutoID
    : null;

  const myAppointments = appointments.filter(appointment => {
    if (currentUser.role === "patient") {
      return (currentUser.email &&
          normalizeEmail(appointment.patientEmail) === normalizeEmail(currentUser.email)) ||
        (!appointment.patientEmail &&
          appointment.patientName === currentUser.name);
    }

    const matchesDoctorId =
      doctorId !== null &&
      doctorId !== undefined &&
      appointment.doctorId !== null &&
      appointment.doctorId !== undefined &&
      String(appointment.doctorId) === String(doctorId);
    const matchesLegacyDoctorName =
      (appointment.doctorId === null || appointment.doctorId === undefined) &&
      normalizeName(appointment.doctorName) ===
        normalizeName(currentDoctor ? currentDoctor.name : currentUser.name);

    return matchesDoctorId || matchesLegacyDoctorName;
  });

  if (myAppointments.length === 0) {
    tableBody.innerHTML = '<tr><td colspan="4">No appointments found.</td></tr>';
    return;
  }

  for (const appointment of myAppointments) {
    const row = document.createElement("tr");

    const otherPersonCell = document.createElement("td");
    if (currentUser.role === "patient") {
        otherPersonCell.textContent = appointment.doctorName || "Unknown Doctor";
    } else {
        otherPersonCell.textContent = appointment.patientName || "Patient";
    }
    row.appendChild(otherPersonCell);

    const dateCell = document.createElement("td");
    dateCell.textContent = appointment.date || "";
    row.appendChild(dateCell);

    const timeCell = document.createElement("td");
    timeCell.textContent = appointment.time || "";
    row.appendChild(timeCell);

    const statusCell = document.createElement("td");
    statusCell.textContent = appointment.status || "Confirmed";
    row.appendChild(statusCell);

    tableBody.appendChild(row);
  }
});