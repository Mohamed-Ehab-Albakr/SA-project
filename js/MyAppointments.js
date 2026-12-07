// My Appointments Logic

document.addEventListener("DOMContentLoaded", () => {
  const appointmentsList = document.getElementById("appointments-list");
  const upcomingBody = document.getElementById("upcoming-appointments-body");
  const previousBody = document.getElementById("previous-appointments-body");

  if (!appointmentsList || !upcomingBody || !previousBody) return;

  const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");
  if (!currentUser) {
    appointmentsList.innerHTML = "Please log in first";
    return;
  }
  if (currentUser.role !== "patient" && currentUser.role !== "doctor") {
    appointmentsList.innerHTML =
      "You have to be a patient or doctor to view this page";
    return;
  }

  document.querySelectorAll(".other-person-heading").forEach(heading => {
    heading.textContent = currentUser.role === "patient" ? "Doctor" : "Patient";
  });

  const normalizeEmail = email => String(email || "").trim().toLowerCase();
  const normalizeName = name => String(name || "").trim().toLowerCase();
  const getLocalDate = () => {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${now.getFullYear()}-${month}-${day}`;
  };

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

  function getMyAppointments() {
    const appointments = JSON.parse(
      localStorage.getItem("appointments") || "[]"
    );

    return appointments.filter(appointment => {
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
  }

  function renderRows(appointments, tableBody, isUpcoming) {
    tableBody.innerHTML = "";

    if (appointments.length === 0) {
      tableBody.innerHTML =
        '<tr><td colspan="5">No appointments found.</td></tr>';
      return;
    }

    appointments.forEach(appointment => {
      const row = document.createElement("tr");
      const otherPersonCell = document.createElement("td");
      otherPersonCell.textContent = currentUser.role === "patient"
        ? appointment.doctorName || "Unknown Doctor"
        : appointment.patientName || "Patient";
      row.appendChild(otherPersonCell);

      [appointment.date || "", appointment.time || ""].forEach(value => {
        const cell = document.createElement("td");
        cell.textContent = value;
        row.appendChild(cell);
      });

      const status = appointment.status || "Confirmed";
      const statusCell = document.createElement("td");
      statusCell.textContent = status;
      row.appendChild(statusCell);

      const actionCell = document.createElement("td");
      if (
        currentUser.role === "patient" &&
        isUpcoming &&
        status.toLowerCase() !== "cancelled"
      ) {
        const cancelButton = document.createElement("button");
        cancelButton.type = "button";
        cancelButton.textContent = "Cancel";
        cancelButton.addEventListener("click", () => {
          cancelAppointment(appointment.id);
        });
        actionCell.appendChild(cancelButton);
      } else {
        actionCell.textContent =
          status.toLowerCase() === "cancelled" ? "Cancelled" : "—";
      }

      row.appendChild(actionCell);
      tableBody.appendChild(row);
    });
  }

  function cancelAppointment(appointmentId) {
    if (currentUser.role !== "patient") return;
    if (!confirm("Are you sure you want to cancel this appointment?")) return;

    const appointments = JSON.parse(
      localStorage.getItem("appointments") || "[]"
    );
    const appointment = appointments.find(item =>
      String(item.id) === String(appointmentId)
    );

    const matchesPatientEmail = appointment &&
      currentUser.email &&
      appointment.patientEmail &&
      normalizeEmail(appointment.patientEmail) ===
        normalizeEmail(currentUser.email);
    const matchesLegacyPatientName = appointment &&
      !appointment.patientEmail &&
      appointment.patientName === currentUser.name;
    const belongsToPatient = matchesPatientEmail || matchesLegacyPatientName;

    if (
      !belongsToPatient ||
      String(appointment.status || "Confirmed").toLowerCase() === "cancelled"
    ) {
      return;
    }

    appointment.status = "Cancelled";
    localStorage.setItem("appointments", JSON.stringify(appointments));
    renderAppointments();
  }

  function renderAppointments() {
    const today = getLocalDate();
    const appointments = getMyAppointments().sort((first, second) =>
      String(first.date || "").localeCompare(String(second.date || "")) ||
      String(first.time || "").localeCompare(String(second.time || ""))
    );
    const upcoming = appointments.filter(appointment =>
      /^\d{4}-\d{2}-\d{2}$/.test(String(appointment.date || "")) &&
      appointment.date >= today
    );
    const previous = appointments.filter(appointment =>
      !/^\d{4}-\d{2}-\d{2}$/.test(String(appointment.date || "")) ||
      appointment.date < today
    ).reverse();

    renderRows(upcoming, upcomingBody, true);
    renderRows(previous, previousBody, false);
  }

  window.addEventListener("storage", renderAppointments);
  renderAppointments();
});
