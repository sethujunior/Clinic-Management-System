const API_URL = "http://localhost:8080";

document.addEventListener("DOMContentLoaded", function () {
    loadAppointments();
});

async function loadAppointments() {

    try {

        const response =
            await fetch(`${API_URL}/appointments/all`);

        if (!response.ok) {
            throw new Error(
                `Could not load appointments: ${response.status}`
            );
        }

        const appointments =
            await response.json();

        console.log("Appointments:", appointments);

        displayAppointments(appointments);

    } catch (error) {

        console.error(
            "Error loading appointments:",
            error
        );

    }
}


function displayAppointments(appointments) {

    const tableBody =
        document.getElementById("appointmentsTableBody");

    tableBody.innerHTML = "";


    if (appointments.length === 0) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="7">
                    No appointments found.
                </td>
            </tr>
        `;

        return;
    }


    const sortedAppointments =
        [...appointments].sort(function (a, b) {

            const dateA = new Date(
                `${a.date}T${a.time || "00:00:00"}`
            );

            const dateB = new Date(
                `${b.date}T${b.time || "00:00:00"}`
            );

            return dateB - dateA;
        });


    sortedAppointments.forEach(function (appointment) {

        const row =
            document.createElement("tr");

        const patientName =
            appointment.patient?.fullname || "-";

        const doctorName =
            appointment.doctor?.fullname || "-";

        const date =
            formatDate(appointment.date);

        const time =
            formatTime(appointment.time);

        const description =
            appointment.description || "-";

        const status =
            appointment.status || "-";


        row.innerHTML = `
            <td>${appointment.appointmentID}</td>

            <td>${patientName}</td>

            <td>${doctorName}</td>

            <td>${date}</td>

            <td>${time}</td>

            <td>${description}</td>

            <td>
                <span class="pill ${getStatusClass(status)}">
                    ${status}
                </span>
            </td>
        `;

        tableBody.appendChild(row);

    });

}


function getStatusClass(status) {

    const value =
        status.toUpperCase();

    if (value === "APPROVED") {
        return "pill-green";
    }

    if (value === "PENDING") {
        return "pill-amber";
    }

    if (value === "CANCELLED") {
        return "pill-red";
    }

    if (value === "COMPLETED") {
        return "pill-blue";
    }

    return "pill-blue";
}


function formatDate(dateString) {

    if (!dateString) {
        return "-";
    }

    const date =
        new Date(`${dateString}T00:00:00`);

    return date.toLocaleDateString(
        "en-ZA",
        {
            day: "2-digit",
            month: "short",
            year: "numeric"
        }
    );

}


function formatTime(timeString) {

    if (!timeString) {
        return "-";
    }

    return timeString.substring(0, 5);

}