const API_URL = "http://localhost:8080";

document.addEventListener("DOMContentLoaded", function () {
    loadDashboardData();
});

async function loadDashboardData() {
    try {
        const [
            patientsResponse,
            doctorsResponse,
            appointmentsResponse,
            medicationsResponse
        ] = await Promise.all([
            fetch(`${API_URL}/patients/all`),
            fetch(`${API_URL}/doctors/all`),
            fetch(`${API_URL}/appointments/all`),
            fetch(`${API_URL}/medication/all`)
        ]);

        if (!patientsResponse.ok) {
            throw new Error("Could not load patients.");
        }

        if (!doctorsResponse.ok) {
            throw new Error("Could not load doctors.");
        }

        if (!appointmentsResponse.ok) {
            throw new Error("Could not load appointments.");
        }

        if (!medicationsResponse.ok) {
            throw new Error("Could not load medications.");
        }

        const patients = await patientsResponse.json();
        const doctors = await doctorsResponse.json();
        const appointments = await appointmentsResponse.json();
        const medications = await medicationsResponse.json();

        document.getElementById("totalPatients").textContent =
            patients.length;

        document.getElementById("totalDoctors").textContent =
            doctors.length;

        document.getElementById("totalAppointments").textContent =
            appointments.length;

        document.getElementById("totalMedications").textContent =
            medications.length;

        displayRecentAppointments(appointments);

    } catch (error) {
        console.error("Error loading admin dashboard:", error);
    }
}

function displayRecentAppointments(appointments) {
    const tableBody =
        document.getElementById("recentAppointmentsBody");

    tableBody.innerHTML = "";

    if (appointments.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="4">No appointments found.</td>
            </tr>
        `;
        return;
    }

    const recentAppointments = [...appointments]
        .sort(function (a, b) {
            const dateA = new Date(
                `${a.date}T${a.time || "00:00:00"}`
            );

            const dateB = new Date(
                `${b.date}T${b.time || "00:00:00"}`
            );

            return dateB - dateA;
        })
        .slice(0, 5);

    recentAppointments.forEach(function (appointment) {
        const row = document.createElement("tr");

        const patientName =
            appointment.patient?.fullname || "-";

        const doctorName =
            appointment.doctor?.fullname || "-";

        const date =
            formatDate(appointment.date);

        const status =
            appointment.status || "-";

        row.innerHTML = `
            <td>${patientName}</td>
            <td>${doctorName}</td>
            <td>${date}</td>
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

    return date.toLocaleDateString("en-ZA", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}