document.addEventListener("DOMContentLoaded", async function () {

    console.log("Doctor dashboard JS started");

    const storedUser = localStorage.getItem("user");

    if (!storedUser) {
        window.location.href = "SignIn.html";
        return;
    }

    const user = JSON.parse(storedUser);

    try {

        // ==========================================
        // GET LOGGED-IN DOCTOR
        // ==========================================

        const doctorResponse = await fetch(
            `http://localhost:8080/doctors/user/${user.userID}`
        );

        if (!doctorResponse.ok) {
            throw new Error("Doctor not found");
        }

        const doctor = await doctorResponse.json();

        console.log("Doctor:", doctor);

        document.getElementById("doctorName").textContent =
            doctor.fullname;


        // ==========================================
        // GET DOCTOR APPOINTMENTS
        // ==========================================

        const appointmentResponse = await fetch(
            `http://localhost:8080/appointments/doctor/${doctor.doctorID}`
        );

        if (!appointmentResponse.ok) {
            throw new Error("Could not load appointments");
        }

        const appointments =
            await appointmentResponse.json();

        console.log("Doctor appointments:", appointments);


        // ==========================================
        // TODAY'S APPOINTMENTS
        // ==========================================

        const today = new Date();

        const todayString =
            today.getFullYear() + "-" +
            String(today.getMonth() + 1).padStart(2, "0") + "-" +
            String(today.getDate()).padStart(2, "0");

        const todayAppointments =
            appointments.filter(function (appointment) {

                return appointment.date === todayString &&
                    appointment.status !== "CANCELLED";

            });


        document.getElementById(
            "todayAppointmentCount"
        ).textContent = todayAppointments.length;


        document.getElementById(
            "todayAppointmentsStat"
        ).textContent = todayAppointments.length;


        // ==========================================
        // PENDING APPOINTMENTS
        // ==========================================

        const pendingAppointments =
            appointments.filter(function (appointment) {

                return appointment.status === "PENDING";

            });


        document.getElementById(
            "pendingReviewsStat"
        ).textContent = pendingAppointments.length;


        // ==========================================
        // TOTAL PATIENTS
        // ==========================================

        const patientResponse = await fetch(
            `http://localhost:8080/patients/doctor/${doctor.doctorID}`
        );

        if (!patientResponse.ok) {
            throw new Error("Could not load patients");
        }

        const patients =
            await patientResponse.json();


        document.getElementById(
            "totalPatientsStat"
        ).textContent = patients.length;


        // ==========================================
        // GET PRESCRIPTIONS
        // ==========================================

        const prescriptionResponse = await fetch(
            "http://localhost:8080/prescription/all"
        );

        if (!prescriptionResponse.ok) {
            throw new Error("Could not load prescriptions");
        }

        const allPrescriptions =
            await prescriptionResponse.json();


        // Only prescriptions issued by this doctor
        const doctorPrescriptions =
            allPrescriptions.filter(function (prescription) {

                return prescription.doctor &&
                    Number(prescription.doctor.doctorID) ===
                    Number(doctor.doctorID);

            });


        document.getElementById(
            "prescriptionsStat"
        ).textContent = doctorPrescriptions.length;


        // ==========================================
        // DISPLAY UPCOMING APPOINTMENTS
        // ==========================================

        displayUpcomingAppointments(appointments);


        // ==========================================
        // DISPLAY RECENT PRESCRIPTIONS
        // ==========================================

        displayRecentPrescriptions(
            doctorPrescriptions
        );


    } catch (error) {

        console.error(
            "ERROR ON DOCTOR DASHBOARD:",
            error
        );

    }

});


// ==========================================
// DISPLAY UPCOMING APPOINTMENTS
// ==========================================

function displayUpcomingAppointments(appointments) {

    const table =
        document.getElementById("upcomingAppointments");

    table.innerHTML = "";


    const scheduledAppointments =
        appointments.filter(function (appointment) {

            const status =
                appointment.status || "PENDING";

            return status === "PENDING" ||
                status === "APPROVED";

        });


    // Sort by date and then time
    scheduledAppointments.sort(function (a, b) {

        const first =
            new Date(`${a.date}T${a.time}`);

        const second =
            new Date(`${b.date}T${b.time}`);

        return first - second;

    });


    if (scheduledAppointments.length === 0) {

        table.innerHTML = `
            <tr>
                <td colspan="4">
                    No upcoming appointments.
                </td>
            </tr>
        `;

        return;
    }


    scheduledAppointments.forEach(function (appointment) {

        const row =
            document.createElement("tr");


        const patientName =
            appointment.patient
                ? appointment.patient.fullname
                : "Unknown Patient";


        const time =
            appointment.time
                ? appointment.time.substring(0, 5)
                : "N/A";


        const status =
            appointment.status
                ? appointment.status.toLowerCase()
                : "pending";


        row.innerHTML = `
            <td>${time}</td>

            <td>${patientName}</td>

            <td>
                ${appointment.description || "N/A"}
            </td>

            <td>
                <span class="status ${status}">
                    ${capitalize(status)}
                </span>
            </td>
        `;


        table.appendChild(row);

    });

}


// ==========================================
// DISPLAY RECENT PRESCRIPTIONS
// ==========================================

function displayRecentPrescriptions(prescriptions) {

    const table =
        document.getElementById("recentPrescriptions");

    table.innerHTML = "";


    // Newest prescriptions first
    prescriptions.sort(function (a, b) {

        return new Date(b.prescriptionDate) -
            new Date(a.prescriptionDate);

    });


    // Only show latest 4 on dashboard
    const recentPrescriptions =
        prescriptions.slice(0, 4);


    if (recentPrescriptions.length === 0) {

        table.innerHTML = `
            <tr>
                <td colspan="3">
                    No prescriptions issued yet.
                </td>
            </tr>
        `;

        return;
    }


    recentPrescriptions.forEach(function (prescription) {

        const row =
            document.createElement("tr");


        const patientName =
            prescription.patient
                ? prescription.patient.fullname
                : "Unknown Patient";


        const medicationName =
            prescription.medication
                ? prescription.medication.medicationName
                : "Medication";


        const date =
            formatDate(prescription.prescriptionDate);


        row.innerHTML = `
            <td>${patientName}</td>
            <td>${medicationName}</td>
            <td>${date}</td>
        `;


        table.appendChild(row);

    });

}


// ==========================================
// FORMAT DATE
// ==========================================

function formatDate(dateString) {

    if (!dateString) {
        return "-";
    }

    const date =
        new Date(dateString + "T00:00:00");


    return date.toLocaleDateString(
        "en-ZA",
        {
            day: "2-digit",
            month: "long",
            year: "numeric"
        }
    );

}

// ==========================================
// CAPITALIZE
// ==========================================

function capitalize(text) {

    return text.charAt(0).toUpperCase() +
        text.slice(1);

}