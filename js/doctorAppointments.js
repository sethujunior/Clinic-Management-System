document.addEventListener("DOMContentLoaded", async function () {

    const storedUser = localStorage.getItem("user");

    if (!storedUser) {
        window.location.href = "SignIn.html";
        return;
    }

    const user = JSON.parse(storedUser);

    try {
        const doctorResponse = await fetch(
            `http://localhost:8080/doctors/user/${user.userID}`
        );

        if (!doctorResponse.ok) {
            throw new Error("Doctor not found");
        }

        const doctor = await doctorResponse.json();

        const appointmentResponse = await fetch(
            `http://localhost:8080/appointments/doctor/${doctor.doctorID}`
        );

        if (!appointmentResponse.ok) {
            throw new Error("Could not load appointments");
        }

        const appointments = await appointmentResponse.json();

        displayAppointments(appointments);

    } catch (error) {
        console.error("Error loading doctor appointments:", error);

        const table = document.getElementById("appointmentsTableBody");

        if (table) {
            table.innerHTML = `
                <tr>
                    <td colspan="6">
                        Could not load appointments.
                    </td>
                </tr>
            `;
        }
    }
});

function displayAppointments(appointments) {

    const table = document.getElementById("appointmentsTableBody");
    const total = document.getElementById("totalAppointments");
    const totalCount = document.getElementById("totalCount");

    table.innerHTML = "";

    total.textContent = appointments.length + " Appointments";
    totalCount.textContent = appointments.length;

    if (appointments.length === 0) {
        table.innerHTML = `
            <tr>
                <td colspan="6">
                    No appointments found.
                </td>
            </tr>
        `;
        return;
    }

    const sortedAppointments = [...appointments].sort(function (a, b) {
        const dateA = new Date(`${a.date}T${a.time}`);
        const dateB = new Date(`${b.date}T${b.time}`);

        return dateA - dateB;
    });

    sortedAppointments.forEach(function (appointment) {

        const row = document.createElement("tr");

        const patientName = appointment.patient
            ? appointment.patient.fullname
            : "Unknown Patient";

        const time = appointment.time
            ? appointment.time.substring(0, 5)
            : "N/A";

        const date = formatDate(appointment.date);

        const reason = appointment.description || "N/A";

        const status = appointment.status || "PENDING";

        row.innerHTML = `
            <td class="time">
                ${time}
            </td>

            <td>
                <strong>${patientName}</strong>
            </td>

            <td>
                ${date}
            </td>

            <td>
                ${reason}
            </td>

            <td>
                <span class="status ${status.toLowerCase()}">
                    ${capitalize(status.toLowerCase())}
                </span>
            </td>

            <td>
                ${getActionButtons(appointment)}
            </td>
        `;

        table.appendChild(row);
    });
}

function getActionButtons(appointment) {

    const id = appointment.appointmentID;
    const status = appointment.status || "PENDING";

    if (status === "PENDING") {
        return `
            <button
                class="action-btn approve-btn"
                onclick="updateAppointmentStatus(${id}, 'APPROVED')">
                Approve
            </button>

            <button
                class="action-btn cancel-btn"
                onclick="updateAppointmentStatus(${id}, 'CANCELLED')">
                Cancel
            </button>
        `;
    }

    if (status === "APPROVED") {
        return `
            <button
                class="action-btn complete-btn"
                onclick="updateAppointmentStatus(${id}, 'COMPLETED')">
                Complete
            </button>

            <button
                class="action-btn cancel-btn"
                onclick="updateAppointmentStatus(${id}, 'CANCELLED')">
                Cancel
            </button>
        `;
    }

    if (status === "COMPLETED") {
        return `<span class="no-action">Completed</span>`;
    }

    if (status === "CANCELLED") {
        return `<span class="no-action">Cancelled</span>`;
    }

    return "-";
}

async function updateAppointmentStatus(appointmentID, status) {

    let message = "";

    if (status === "APPROVED") {
        message = "Approve this appointment?";
    }

    if (status === "COMPLETED") {
        message = "Mark this appointment as completed?";
    }

    if (status === "CANCELLED") {
        message = "Are you sure you want to cancel this appointment?";
    }

    const confirmed = confirm(message);

    if (!confirmed) {
        return;
    }

    try {

        const response = await fetch(
            `http://localhost:8080/appointments/${appointmentID}/status?status=${status}`,
            {
                method: "PUT"
            }
        );

        if (!response.ok) {
            throw new Error(
                "Could not update appointment status"
            );
        }

        await response.json();

        alert("Appointment status updated successfully.");

        window.location.reload();

    } catch (error) {

        console.error(
            "Error updating appointment:",
            error
        );

        alert(
            "Could not update appointment status."
        );
    }
}

function formatDate(dateString) {

    const date = new Date(dateString + "T00:00:00");

    return date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}

function capitalize(text) {
    return text.charAt(0).toUpperCase() + text.slice(1);
}