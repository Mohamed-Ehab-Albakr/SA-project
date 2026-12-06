// My Appointments Logic 

document.addEventListener("DOMContentLoaded", () => {
  const appointmentsList = document.getElementById("appointments-list");
  if (!appointmentsList) return;
  const tableBody = document.getElementById("appointments-table-body");
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  if (!currentUser){
    appointmentsList.innerHTML = "Please log in first";
    return;
  }
  if(currentUser.role !=="patient" && currentUser.role !=="doctor"){
     appointmentsList.innerHTML ="You have to be a patient or doctor to view this page"
     return;
  }

  const otherPersonHeading = document.getElementById("other-person-heading");
  if (currentUser.role === "patient") {
    otherPersonHeading.textContent = "Doctor";
  } else {
    otherPersonHeading.textContent = "Patient";
  }

  
  const appointments =
    JSON.parse(localStorage.getItem("appointments")) || [];

const myAppointments = [];

for (let i = 0; i < appointments.length; i++) {
    const appointment = appointments[i];

    if (
        currentUser.role === "patient" &&
        appointment.patientName === currentUser.name
    ) {
        myAppointments.push(appointment);
    } else if (
        currentUser.role === "doctor" &&
        appointment.doctorName === currentUser.name
    ) {
        myAppointments.push(appointment);
    }
}

if (myAppointments.length === 0) {
    tableBody.innerHTML = '<tr><td colspan="4">No appointments found.</td></tr>';
    return;
}

for (let i = 0; i < myAppointments.length; i++) {
    const appointment = myAppointments[i];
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