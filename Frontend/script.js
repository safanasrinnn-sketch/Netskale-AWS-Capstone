
/* =========================================
   NETSKALE - FRONTEND DEMO
   ========================================= */

// HTML elements
const bookingForm = document.getElementById("bookingForm");
const bookingMessage = document.getElementById("bookingMessage");
const appointmentsList = document.getElementById("appointmentsList");

const totalAppointments = document.getElementById("totalAppointments");
const confirmedAppointments = document.getElementById("confirmedAppointments");
const pendingAppointments = document.getElementById("pendingAppointments");

const loginModal = document.getElementById("loginModal");
const registerModal = document.getElementById("registerModal");

// Buttons
const loginBtn = document.getElementById("loginBtn");
const registerBtn = document.getElementById("registerBtn");

// Demo appointment storage
let appointments = JSON.parse(
    localStorage.getItem("netskaleAppointments") || "[]"
);

// Set minimum booking date to today
const appointmentDateInput = document.getElementById("appointmentDate");

const today = new Date();
const localToday = new Date(
    today.getTime() - today.getTimezoneOffset() * 60000
).toISOString().split("T")[0];

appointmentDateInput.min = localToday;


// =========================================
// OPEN MODALS
// =========================================

loginBtn.addEventListener("click", function () {
    loginModal.classList.add("show");
});

registerBtn.addEventListener("click", function () {
    registerModal.classList.add("show");
});


// =========================================
// CLOSE MODALS
// =========================================

document.querySelectorAll("[data-close]").forEach(function (button) {
    button.addEventListener("click", function () {
        const modalId = button.getAttribute("data-close");
        document.getElementById(modalId).classList.remove("show");
    });
});

window.addEventListener("click", function (event) {
    if (event.target.classList.contains("modal")) {
        event.target.classList.remove("show");
    }
});


// =========================================
// REGISTRATION DEMO
// =========================================

const registerForm = document.getElementById("registerForm");

registerForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const name = document.getElementById("registerName").value;
    const registerMessage = document.getElementById("registerMessage");

    registerMessage.textContent =
        "Registration interface demo completed for " + name +
        ". Real account creation will be connected to Amazon Cognito later.";

    registerMessage.style.color = "#166534";

    registerForm.reset();
});


// =========================================
// LOGIN DEMO
// =========================================

const loginForm = document.getElementById("loginForm");

loginForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const loginMessage = document.getElementById("loginMessage");

    loginMessage.textContent =
        "Login interface demo. Secure authentication will be connected to Amazon Cognito later.";

    loginMessage.style.color = "#166534";

    loginForm.reset();
});


// =========================================
// SAVE APPOINTMENTS
// =========================================

function saveAppointments() {
    localStorage.setItem(
        "netskaleAppointments",
        JSON.stringify(appointments)
    );
}


// =========================================
// DISPLAY APPOINTMENTS
// =========================================

function displayAppointments() {

    if (appointments.length === 0) {
        appointmentsList.innerHTML =
            '<p class="empty-message">' +
            'No appointments have been booked yet.' +
            '</p>';

        updateDashboard();
        return;
    }

    let tableHTML = `
        <table class="appointment-table">
            <thead>
                <tr>
                    <th>Name</th>
                    <th>Service</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Status</th>
                    <th>Action</th>
                </tr>
            </thead>
            <tbody>
    `;

    appointments.forEach(function (appointment) {

        tableHTML += `
            <tr>
                <td>${escapeHTML(appointment.name)}</td>
                <td>${escapeHTML(appointment.service)}</td>
                <td>${escapeHTML(appointment.date)}</td>
                <td>${escapeHTML(appointment.time)}</td>
                <td>
                    <span class="status">
                        ${escapeHTML(appointment.status)}
                    </span>
                </td>
                <td>
                    <button
                        class="cancel-btn"
                        data-cancel="${appointment.id}">
                        Cancel
                    </button>
                </td>
            </tr>
        `;
    });

    tableHTML += `
            </tbody>
        </table>
    `;

    appointmentsList.innerHTML = tableHTML;

    updateDashboard();
}


// =========================================
// BASIC HTML ESCAPING
// =========================================

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function (character) {
        const replacements = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return replacements[character];
    });
}


// =========================================
// UPDATE DASHBOARD
// =========================================

function updateDashboard() {

    totalAppointments.textContent = appointments.length;

    const confirmed = appointments.filter(function (appointment) {
        return appointment.status === "Confirmed";
    }).length;

    const pending = appointments.filter(function (appointment) {
        return appointment.status === "Pending";
    }).length;

    confirmedAppointments.textContent = confirmed;
    pendingAppointments.textContent = pending;
}


// =========================================
// BOOKING FORM
// =========================================

bookingForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const name = document.getElementById("customerName").value.trim();
    const email = document.getElementById("customerEmail").value.trim();
    const service = document.getElementById("serviceType").value;
    const date = document.getElementById("appointmentDate").value;
    const time = document.getElementById("appointmentTime").value;
    const notes = document.getElementById("appointmentNotes").value.trim();

    // Demo check for an existing booking at the same time
    const slotAlreadyBooked = appointments.some(function (appointment) {
        return appointment.date === date &&
            appointment.time === time &&
            appointment.status !== "Cancelled";
    });

    if (slotAlreadyBooked) {
        bookingMessage.textContent =
            "This demo time slot is already booked. Please choose another time.";

        bookingMessage.style.color = "#b91c1c";
        return;
    }

    const appointment = {
        id: Date.now(),
        name: name,
        email: email,
        service: service,
        date: date,
        time: time,
        notes: notes,
        status: "Confirmed"
    };

    appointments.push(appointment);

    saveAppointments();
    displayAppointments();

    bookingMessage.textContent =
        "Appointment booked successfully in this browser demo!";

    bookingMessage.style.color = "#166534";

    bookingForm.reset();

    appointmentDateInput.min = localToday;

    document.getElementById("dashboard").scrollIntoView({
        behavior: "smooth"
    });
});


// =========================================
// CANCEL APPOINTMENT
// =========================================

appointmentsList.addEventListener("click", function (event) {

    const cancelButton = event.target.closest("[data-cancel]");

    if (!cancelButton) {
        return;
    }

    const appointmentId = Number(cancelButton.dataset.cancel);

    const confirmed = window.confirm(
        "Are you sure you want to cancel this appointment?"
    );

    if (!confirmed) {
        return;
    }

    appointments = appointments.filter(function (appointment) {
        return appointment.id !== appointmentId;
    });

    saveAppointments();
    displayAppointments();
});


// =========================================
// INITIAL DISPLAY
// =========================================

displayAppointments();
