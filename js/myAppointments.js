let patientAppointments = [];

document.addEventListener("DOMContentLoaded", async function () {

    const storedUser = localStorage.getItem("user");

    // Make sure the patient is logged in
    if (!storedUser) {
        window.location.href = "SignIn.html";
        return;
    }

    const user = JSON.parse(storedUser);

    console.log("Logged-in user:", user);

    try {

        // Get the patient using the logged-in user's ID
        const patientResponse = await fetch(
            `http://localhost:8080/patients/user/${user.userID}`
        );

        if (!patientResponse.ok) {
            throw new Error("Patient not found");
        }

        const patient = await patientResponse.json();

        console.log("Patient:", patient);

        // Get this patient's appointments
        const appointmentResponse = await fetch(
            `http://localhost:8080/appointments/patient/${patient.patientID}`
        );

        if (!appointmentResponse.ok) {
            throw new Error("Could not load appointments");
        }

        const appointments = await appointmentResponse.json();

        // Store appointments for View Details
        patientAppointments = appointments;

        console.log("Appointments:", appointments);

        displayAppointments(appointments);

    } catch (error) {

        console.error("Error loading appointments:", error);

        document.getElementById("upcomingAppointments").innerHTML =
            "<p>Could not load your appointments.</p>";

        document.getElementById("pastAppointments").innerHTML =
            "<p>Could not load your appointments.</p>";
    }
});


function displayAppointments(appointments) {

    const upcomingContainer =
        document.getElementById("upcomingAppointments");

    const pastContainer =
        document.getElementById("pastAppointments");

    upcomingContainer.innerHTML = "";
    pastContainer.innerHTML = "";

    let scheduledFound = false;
    let pastFound = false;

    appointments.forEach(function (appointment) {

        const status =
            (appointment.status || "PENDING").toUpperCase();

        // PENDING and APPROVED = Scheduled
        if (status === "PENDING" || status === "APPROVED") {

            upcomingContainer.innerHTML +=
                createAppointmentCard(appointment, true);

            scheduledFound = true;
        }

        // COMPLETED and CANCELLED = Past
        else if (
            status === "COMPLETED" ||
            status === "CANCELLED"
        ) {

            pastContainer.innerHTML +=
                createAppointmentCard(appointment, false);

            pastFound = true;
        }
    });

    if (!scheduledFound) {
        upcomingContainer.innerHTML =
            "<p>You have no scheduled appointments.</p>";
    }

    if (!pastFound) {
        pastContainer.innerHTML =
            "<p>You have no past appointments.</p>";
    }
}


function createAppointmentCard(appointment, upcoming) {

    const doctorName =
        appointment.doctor
            ? appointment.doctor.fullname
            : "Doctor";

    const date =
        formatDate(appointment.date);

    const time =
        appointment.time
            ? appointment.time.substring(0, 5)
            : "N/A";

    const status =
        appointment.status
            ? appointment.status.toLowerCase()
            : "pending";

    return `
        <div class="appointment-card">

            <div class="doctor-info">

                <div class="doctor-icon">
                </div>

                <div>
                    <h3>${doctorName}</h3>
                    <p>Doctor</p>
                </div>

            </div>

            <div class="appointment-details">

                <div>
                    <span>Date</span>
                    <strong>${date}</strong>
                </div>

                <div>
                    <span>Time</span>
                    <strong>${time}</strong>
                </div>

                <div>
                    <span>Description</span>
                    <strong>${appointment.description || "N/A"}</strong>
                </div>

                <div>
                    <span>Status</span>
                    <strong class="status ${status}">
                        ${capitalize(status)}
                    </strong>
                </div>

            </div>

            <div class="appointment-actions">

                <button
                    class="view-btn"
                    onclick="viewAppointment(${appointment.appointmentID})">
                    View Details
                </button>

                ${upcoming &&
                appointment.status !== "CANCELLED" &&
                appointment.status !== "COMPLETED"
                    ?
                    `<button
                        class="cancel-btn"
                        onclick="cancelAppointment(${appointment.appointmentID})">
                        Cancel
                    </button>`
                    :
                    ""
                }

            </div>

        </div>
    `;
}


function formatDate(dateString) {

    const date = new Date(dateString + "T00:00:00");

    return date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "long",
        year: "numeric"
    });
}


function capitalize(text) {

    return text.charAt(0).toUpperCase() + text.slice(1);
}


function viewAppointment(id) {

    const appointment = patientAppointments.find(
        appointment => appointment.appointmentID === id
    );

    if (!appointment) {
        return;
    }

    const doctorName = appointment.doctor
        ? appointment.doctor.fullname
        : "Doctor";

    const time = appointment.time
        ? appointment.time.substring(0, 5)
        : "N/A";

    const status = appointment.status || "PENDING";

    document.getElementById("modalDoctor").textContent =
        doctorName;

    document.getElementById("modalDate").textContent =
        formatDate(appointment.date);

    document.getElementById("modalTime").textContent =
        time;

    document.getElementById("modalDescription").textContent =
        appointment.description || "N/A";

    const statusElement =
        document.getElementById("modalStatus");

    statusElement.textContent =
        capitalize(status.toLowerCase());

    statusElement.className =
        `status ${status.toLowerCase()}`;

    document.getElementById("appointmentModal")
        .classList.add("show");
}


function closeAppointmentModal() {

    document.getElementById("appointmentModal")
        .classList.remove("show");
}


async function cancelAppointment(id) {

    const confirmed =
        confirm("Are you sure you want to cancel this appointment?");

    if (!confirmed) {
        return;
    }

    try {

        const response = await fetch(
            `http://localhost:8080/appointments/${id}/status?status=CANCELLED`,
            {
                method: "PUT"
            }
        );

        if (!response.ok) {
            throw new Error("Could not cancel appointment");
        }

        alert("Appointment cancelled successfully.");

        location.reload();

    } catch (error) {

        console.error("Error cancelling appointment:", error);

        alert("Could not cancel appointment.");
    }
}