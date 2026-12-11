/* =========================================
   NETSKALE - AWS FRONTEND
   ========================================= */

// =========================================
// HTML ELEMENTS
// =========================================

const bookingForm = document.getElementById("bookingForm");
const bookingMessage = document.getElementById("bookingMessage");
const appointmentsList = document.getElementById("appointmentsList");

const totalAppointments = document.getElementById("totalAppointments");
const confirmedAppointments = document.getElementById("confirmedAppointments");
const pendingAppointments = document.getElementById("pendingAppointments");

const appointmentDateInput = document.getElementById("appointmentDate");

const loginBtn = document.getElementById("loginBtn");
const registerBtn = document.getElementById("registerBtn");

// =========================================
// AWS API CONFIGURATION
// =========================================

const API_BASE_URL =
    "https://20fqifvble.execute-api.ap-southeast-2.amazonaws.com";

let appointments = [];

// =========================================
// DATE CONFIGURATION
// =========================================

const today = new Date();

const localToday = new Date(
    today.getTime() - today.getTimezoneOffset() * 60000
).toISOString().split("T")[0];

appointmentDateInput.min = localToday;

// =========================================
// AMAZON COGNITO CONFIGURATION
// =========================================

const COGNITO_DOMAIN =
    "https://ap-southeast-2wahywlfhb.auth.ap-southeast-2.amazoncognito.com";

const COGNITO_CLIENT_ID =
    "4cud8g9egar4kk4p6krepa2ov5";

const REDIRECT_URI = window.location.origin;

// =========================================
// AUTHENTICATION TOKEN
// =========================================

function getIdToken() {

    return localStorage.getItem("netskale_id_token");

}
// =========================================
// CHECK ADMIN ROLE FROM COGNITO ID TOKEN
// =========================================

function isAdminUser() {

    const idToken = getIdToken();

    if (!idToken) {
        return false;
    }

    try {

        const payload = idToken.split(".")[1];

        const decodedPayload = JSON.parse(
            atob(
                payload.replace(/-/g, "+").replace(/_/g, "/")
            )
        );

        const groups = decodedPayload["cognito:groups"] || [];

        return groups.includes("Admins");

    } catch (error) {

        console.error("Unable to read user groups:", error);

        return false;

    }

}

// =========================================
// AUTHENTICATED API REQUEST
// =========================================

async function apiFetch(url, options = {}) {

    const idToken = getIdToken();

    if (!idToken) {

        throw new Error("Please login to access appointments.");

    }

    const headers = {

        ...(options.headers || {}),

        Authorization: `Bearer ${idToken}`

    };

    return fetch(url, {

        ...options,

        headers

    });

}

// =========================================
// LOGIN STATUS AND LOGOUT
// =========================================

function updateAuthUI() {

    const idToken = getIdToken();

    if (idToken) {

        loginBtn.style.display = "none";
        registerBtn.style.display = "none";

        let logoutBtn = document.getElementById("logoutBtn");

        if (!logoutBtn) {

            logoutBtn = document.createElement("button");

            logoutBtn.id = "logoutBtn";
            logoutBtn.className = "btn btn-outline";
            logoutBtn.textContent = "Logout";

            loginBtn.parentElement.appendChild(logoutBtn);

            logoutBtn.addEventListener("click", function () {

                logoutFromCognito();

            });

        }

    } else {

        loginBtn.style.display = "";
        registerBtn.style.display = "";

        const logoutBtn = document.getElementById("logoutBtn");

        if (logoutBtn) {

            logoutBtn.remove();

        }

    }

}

// =========================================
// LOGOUT
// =========================================

function logoutFromCognito() {

    localStorage.removeItem("netskale_id_token");
    localStorage.removeItem("netskale_access_token");
    localStorage.removeItem("cognito_pkce_verifier");
    localStorage.removeItem("cognito_state");

    const logoutURL = new URL(COGNITO_DOMAIN + "/logout");

    logoutURL.searchParams.set("client_id", COGNITO_CLIENT_ID);
    logoutURL.searchParams.set("logout_uri", REDIRECT_URI);

    window.location.href = logoutURL.toString();

}

// =========================================
// GENERATE RANDOM STRING FOR PKCE
// =========================================

function generateRandomString(length) {

    const charset =
        "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~";

    const randomValues = new Uint8Array(length);

    crypto.getRandomValues(randomValues);

    return Array.from(randomValues)

        .map(function (value) {

            return charset[value % charset.length];

        })

        .join("");

}

// =========================================
// BASE64 URL CONVERSION
// =========================================

function base64URL(arrayBuffer) {

    const bytes = new Uint8Array(arrayBuffer);

    let binary = "";

    bytes.forEach(function (byte) {

        binary += String.fromCharCode(byte);

    });

    return btoa(binary)

        .replace(/\+/g, "-")

        .replace(/\//g, "_")

        .replace(/=+$/, "");

}

// =========================================
// GENERATE PKCE CHALLENGE
// =========================================

async function generateCodeChallenge(verifier) {

    const encoder = new TextEncoder();

    const data = encoder.encode(verifier);

    const digest = await crypto.subtle.digest("SHA-256", data);

    return base64URL(digest);

}

// =========================================
// REDIRECT TO COGNITO
// =========================================

async function redirectToCognito() {

    const verifier = generateRandomString(64);

    const state = generateRandomString(32);

    const challenge = await generateCodeChallenge(verifier);

    localStorage.setItem("cognito_pkce_verifier", verifier);

    localStorage.setItem("cognito_state", state);

    const authURL = new URL(COGNITO_DOMAIN + "/oauth2/authorize");

    authURL.searchParams.set("client_id", COGNITO_CLIENT_ID);

    authURL.searchParams.set("response_type", "code");

    authURL.searchParams.set("scope", "openid email");

    authURL.searchParams.set("redirect_uri", REDIRECT_URI);

    authURL.searchParams.set("code_challenge", challenge);

    authURL.searchParams.set("code_challenge_method", "S256");

    authURL.searchParams.set("state", state);

    window.location.href = authURL.toString();

}

// =========================================
// LOGIN BUTTON
// =========================================

loginBtn.addEventListener("click", function () {

    redirectToCognito();

});

// =========================================
// REGISTER BUTTON
// =========================================

registerBtn.addEventListener("click", function () {

    redirectToCognito();

});

// =========================================
// COGNITO AUTHENTICATION CALLBACK
// =========================================

async function handleCognitoCallback() {

    const urlParams = new URLSearchParams(window.location.search);

    const code = urlParams.get("code");

    const returnedState = urlParams.get("state");

    // No authorization code means this is not a callback

    if (!code) {

        return;

    }

    const savedState = localStorage.getItem("cognito_state");

    const verifier = localStorage.getItem("cognito_pkce_verifier");

    // Validate state parameter

    if (!savedState || returnedState !== savedState) {

        alert("Authentication error: Invalid state parameter.");

        return;

    }

    if (!verifier) {

        alert("Authentication error: PKCE verifier not found.");

        return;

    }

    try {

        // Exchange authorization code for tokens

        const response = await fetch(

            COGNITO_DOMAIN + "/oauth2/token",

            {

                method: "POST",

                headers: {

                    "Content-Type": "application/x-www-form-urlencoded"

                },

                body: new URLSearchParams({

                    grant_type: "authorization_code",

                    client_id: COGNITO_CLIENT_ID,

                    code: code,

                    redirect_uri: REDIRECT_URI,

                    code_verifier: verifier

                })

            }

        );

        const tokens = await response.json();

        if (!response.ok) {

            throw new Error(

                tokens.error_description ||

                tokens.error ||

                "Token exchange failed"

            );

        }

        // Store authentication tokens

        localStorage.setItem(

            "netskale_id_token",

            tokens.id_token

        );

        localStorage.setItem(

            "netskale_access_token",

            tokens.access_token

        );

        // Remove temporary PKCE values

        localStorage.removeItem("cognito_pkce_verifier");

        localStorage.removeItem("cognito_state");

        // Remove authorization code from URL

        window.history.replaceState(

            {},

            document.title,

            REDIRECT_URI

        );

        updateAuthUI();

    } catch (error) {

        console.error("Cognito authentication error:", error);

        alert("Authentication failed. Please try again.");

    }

}

// =========================================
// CLOSE MODALS
// =========================================

document.querySelectorAll("[data-close]").forEach(function (button) {

    button.addEventListener("click", function () {

        const modalId = button.getAttribute("data-close");

        const modal = document.getElementById(modalId);

        if (modal) {

            modal.classList.remove("show");

        }

    });

});

// Close modal when clicking outside

window.addEventListener("click", function (event) {

    if (event.target.classList.contains("modal")) {

        event.target.classList.remove("show");

    }

});

// =========================================
// LOAD APPOINTMENTS FROM AWS
// =========================================

function getDynamoValue(attribute) {

    if (!attribute) {

        return "";

    }

    if (attribute.S !== undefined) {

        return attribute.S;

    }

    if (attribute.N !== undefined) {

        return attribute.N;

    }

    return "";

}

// =========================================
// FETCH APPOINTMENTS
// =========================================


async function loadAppointments() {


    try {

        const response = await apiFetch(
            API_BASE_URL + "/appointments"
        );

        if (!response.ok) {

            throw new Error(
                "Failed to load appointments. HTTP " +
                response.status
            );

        }

        const data = await response.json();

        appointments = (data.appointments || []).map(function (item) {

            return {

                id: getDynamoValue(item.appointmentId),

                name: getDynamoValue(item.customerName),

                email: getDynamoValue(item.customerEmail),

                service: getDynamoValue(item.service),

                date: getDynamoValue(item.appointmentDate),

                time: getDynamoValue(item.appointmentTime),

                status: getDynamoValue(item.status),

                notes: getDynamoValue(item.notes)

            };

        });

        displayAppointments();

    } catch (error) {

        console.error("AWS loading error:", error);

        if (appointmentsList) {
            appointmentsList.innerHTML =
                '<p class="empty-message">' +
                'Unable to load appointments from AWS.' +
                '</p>';
        }

        appointments = [];

        updateDashboard();

    }

}

// =========================================
// DISPLAY APPOINTMENTS
// =========================================

function displayAppointments() {

    const adminUser = isAdminUser();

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

        let actionHTML = "—";

if (adminUser) {

    actionHTML = `

        ${appointment.status === "Pending" ? `
            <button
                type="button"
                class="confirm-btn"
                data-confirm="${escapeHTML(appointment.id)}">
                Confirm
            </button>
        ` : ""}

        <button
            type="button"
            class="cancel-btn"
            data-cancel="${escapeHTML(appointment.id)}">
            Delete
        </button>

    `;

} else if (
    appointment.status === "Pending" ||
    appointment.status === "Confirmed"
) {

    actionHTML = `

        <button
            type="button"
            class="cancel-btn"
            data-customer-cancel="${escapeHTML(appointment.id)}">
            Cancel Booking
        </button>

    `;

}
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

                    ${actionHTML}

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
// BOOKING FORM - AWS API
// =========================================

bookingForm.addEventListener("submit", async function (event) {

    event.preventDefault();
    // Prevent Admin accounts from booking appointments
    if (isAdminUser()) {

        bookingMessage.textContent =
            "Admin accounts cannot book appointments. Please log in using a Customer account to book an appointment.";

        bookingMessage.style.color = "#b91c1c";

        return;
    }

    const name = document.getElementById("customerName").value.trim();

    const email = document.getElementById("customerEmail").value.trim();

    const service = document.getElementById("serviceType").value;

    const date = document.getElementById("appointmentDate").value;

    const time = document.getElementById("appointmentTime").value;

    const notes = document.getElementById("appointmentNotes").value.trim();

    // Check for duplicate time slots

    const slotAlreadyBooked = appointments.some(function (appointment) {

        return appointment.date === date &&

            appointment.time === time &&

            appointment.status !== "Cancelled";

    });

    if (slotAlreadyBooked) {

        bookingMessage.textContent =

            "This time slot is already booked. Please choose another time.";

        bookingMessage.style.color = "#b91c1c";

        return;

    }

    // Appointment data for AWS

    const appointmentData = {

        customerName: name,

        customerEmail: email,

        service: service,

        appointmentDate: date,

        appointmentTime: time

    };

    try {

        bookingMessage.textContent = "Booking your appointment...";

        bookingMessage.style.color = "#64748b";

        const response = await apiFetch(

            API_BASE_URL + "/appointments",

            {

                method: "POST",

                headers: {

                    "Content-Type": "application/json"

                },

                body: JSON.stringify(appointmentData)

            }

        );

        const result = await response.json();

        if (!response.ok) {

            throw new Error(

                result.message || "Booking failed"

            );

        }

        // Reload appointments from AWS

        await loadAppointments();

        bookingMessage.textContent =

            "Appointment booked successfully in AWS!";

        bookingMessage.style.color = "#166534";

        bookingForm.reset();

        appointmentDateInput.min = localToday;

        document.getElementById("dashboard").scrollIntoView({

            behavior: "smooth"

        });

    } catch (error) {

        console.error("Booking error:", error);

        bookingMessage.textContent =

            "Unable to book appointment. Please try again.";

        bookingMessage.style.color = "#b91c1c";

    }

});

// =========================================
// CANCEL APPOINTMENT - AWS API
// =========================================

appointmentsList.addEventListener("click", async function (event) {

    // CUSTOMER: Cancel booking without deleting its history
    const customerCancelButton = event.target.closest("[data-customer-cancel]");

    if (customerCancelButton) {

        const appointmentId = customerCancelButton.dataset.customerCancel;

        const approved = window.confirm(
            "Are you sure you want to cancel this appointment?"
        );

        if (!approved) {
            return;
        }

        try {

            customerCancelButton.disabled = true;

            const response = await apiFetch(
                API_BASE_URL + "/appointments/" +
                encodeURIComponent(appointmentId) + "/cancel",
                {
                    method: "POST"
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || "Appointment cancellation failed"
                );
            }

            alert("Your appointment has been cancelled successfully!");

            await loadAppointments();

        } catch (error) {

            console.error("Customer cancellation error:", error);

            alert(
                error.message ||
                "Unable to cancel appointment. Please try again."
            );

            customerCancelButton.disabled = false;

        }

        return;
    }

    const confirmButton = event.target.closest("[data-confirm]");

    if (confirmButton) {

        const appointmentId = confirmButton.dataset.confirm;

        const approved = window.confirm(
            "Are you sure you want to confirm this appointment?"
        );

        if (!approved) {
            return;
        }

        try {

            confirmButton.disabled = true;

            const response = await apiFetch(
                API_BASE_URL + "/appointments/" +
                encodeURIComponent(appointmentId),
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        status: "Confirmed"
                    })
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || "Appointment confirmation failed"
                );
            }

            alert("Appointment confirmed successfully!");

            await loadAppointments();

        } catch (error) {

            console.error("Confirmation error:", error);

            alert("Unable to confirm appointment. Please try again.");

            confirmButton.disabled = false;

        }

        return;
    }

const cancelButton = event.target.closest("[data-cancel]");

    if (!cancelButton) {

        return;

    }

    const appointmentId = cancelButton.dataset.cancel;

    const confirmed = window.confirm(

        "Are you sure you want to delete this appointment and release the booking slot?"

    );

    if (!confirmed) {

        return;

    }

    try {

        cancelButton.disabled = true;

        const response = await apiFetch(

            API_BASE_URL + "/appointments/" +

            encodeURIComponent(appointmentId),

            {

                method: "DELETE"

            }

        );

        const result = await response.json();

        if (!response.ok) {

            throw new Error(

                result.message || "Cancellation failed"

            );

        }

        // Reload the latest data from AWS

        await loadAppointments();

    } catch (error) {

        console.error("Cancellation error:", error);

        alert("Unable to cancel appointment. Please try again.");

        cancelButton.disabled = false;

    }

});

// =========================================
// INITIALIZE NETSKALE
// =========================================

async function initializeNetskale() {

    // Process Cognito callback first

    await handleCognitoCallback();

    // Update login/logout buttons

    updateAuthUI();

    // Load appointments after callback and token storage

    await loadAppointments();

}

initializeNetskale();
