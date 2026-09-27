document.addEventListener("DOMContentLoaded", async function () {

    // Get logged-in user
    const storedUser = localStorage.getItem("user");

    // Make sure someone is logged in
    if (!storedUser) {
        window.location.href = "SignIn.html";
        return;
    }

    const user = JSON.parse(storedUser);

    console.log("Logged-in user:", user);

    try {

        const patientResponse = await fetch(
            `http://localhost:8080/patients/user/${user.userID}`
        );

        if (!patientResponse.ok) {
            throw new Error("Patient not found");
        }

        const patient = await patientResponse.json();

        console.log("Patient:", patient);

        // Display patient's name
        document.getElementById("patientName").textContent =
            patient.fullname;


        const appointmentResponse = await fetch(
            `http://localhost:8080/appointments/patient/${patient.patientID}`
        );

        if (!appointmentResponse.ok) {
            throw new Error("Could not load appointments");
        }

        const appointments = await appointmentResponse.json();

        console.log("Patient appointments:", appointments);



        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // Upcoming appointments
        const upcomingAppointments = appointments.filter(function (appointment) {

            const appointmentDate = new Date(appointment.date);

            return appointmentDate >= today &&
                appointment.status !== "COMPLETED" &&
                appointment.status !== "CANCELLED";
        });


        // Completed appointments
        const completedAppointments = appointments.filter(function (appointment) {

            return appointment.status === "COMPLETED";
        });


        // Number of different doctors visited
        const doctorIDs = new Set();

        completedAppointments.forEach(function (appointment) {

            if (appointment.doctor &&
                appointment.doctor.doctorID) {

                doctorIDs.add(appointment.doctor.doctorID);
            }
        });


        const upcomingCount =
            document.getElementById("upcomingCount");

        const doctorsVisitedCount =
            document.getElementById("doctorsVisitedCount");

        const prescriptionsCount =
            document.getElementById("prescriptionsCount");

        const totalVisitsCount =
            document.getElementById("totalVisitsCount");


        if (upcomingCount) {
            upcomingCount.textContent =
                upcomingAppointments.length;
        }

        if (doctorsVisitedCount) {
            doctorsVisitedCount.textContent =
                doctorIDs.size;
        }

        if (totalVisitsCount) {
            totalVisitsCount.textContent =
                completedAppointments.length;
        }

        // Get prescriptions from backend
        const prescriptionResponse = await fetch(
            "http://localhost:8080/prescription/all"
        );

        if (!prescriptionResponse.ok) {
            throw new Error("Could not load prescriptions");
        }

        const prescriptions = await prescriptionResponse.json();

        console.log("Prescriptions:", prescriptions);

        // Only prescriptions belonging to this patient
        const patientPrescriptions = prescriptions.filter(function (prescription) {

            return prescription.patient &&
                prescription.patient.patientID === patient.patientID;
        });

        if (prescriptionsCount) {
            prescriptionsCount.textContent =
                patientPrescriptions.length;
        }


        const upcomingDoctor =
            document.getElementById("upcomingDoctor");

        const upcomingDate =
            document.getElementById("upcomingDate");

        const upcomingTime =
            document.getElementById("upcomingTime");

        const upcomingStatus =
            document.getElementById("upcomingStatus");


        if (upcomingAppointments.length > 0) {

            // Sort appointments from earliest to latest
            upcomingAppointments.sort(function (a, b) {

                const dateA =
                    new Date(`${a.date}T${a.time}`);

                const dateB =
                    new Date(`${b.date}T${b.time}`);

                return dateA - dateB;
            });


            const appointment = upcomingAppointments[0];


            // Doctor
            if (upcomingDoctor) {

                if (appointment.doctor) {

                    upcomingDoctor.textContent =
                        appointment.doctor.fullname;

                } else {

                    upcomingDoctor.textContent =
                        "Doctor not available";
                }
            }


            // Date
            if (upcomingDate) {

                upcomingDate.textContent =
                    formatDate(appointment.date);
            }


            // Time
            if (upcomingTime) {

                upcomingTime.textContent =
                    appointment.time;
            }


            // Status
            if (upcomingStatus) {

                upcomingStatus.textContent =
                    appointment.status;

                upcomingStatus.className =
                    "status " +
                    appointment.status.toLowerCase();
            }

        } else {

            if (upcomingDoctor) {
                upcomingDoctor.textContent =
                    "No upcoming appointment";
            }

            if (upcomingDate) {
                upcomingDate.textContent = "-";
            }

            if (upcomingTime) {
                upcomingTime.textContent = "-";
            }

            if (upcomingStatus) {
                upcomingStatus.textContent = "-";
            }
        }

        const recentAppointments =
            document.getElementById("recentAppointments");


        if (recentAppointments) {

            recentAppointments.innerHTML = "";


            if (appointments.length === 0) {

                recentAppointments.innerHTML = `
                    <tr>
                        <td colspan="4">
                            No appointments found.
                        </td>
                    </tr>
                `;

            } else {

                // Sort newest first
                const sortedAppointments =
                    [...appointments].sort(function (a, b) {

                        const dateA =
                            new Date(`${a.date}T${a.time}`);

                        const dateB =
                            new Date(`${b.date}T${b.time}`);

                        return dateB - dateA;
                    });


                // Show latest 5 appointments
                sortedAppointments
                    .slice(0, 5)
                    .forEach(function (appointment) {

                        const row =
                            document.createElement("tr");


                        const doctorName =
                            appointment.doctor
                                ? appointment.doctor.fullname
                                : "Unknown Doctor";


                        row.innerHTML = `
                            <td>${doctorName}</td>
                            <td>${formatDate(appointment.date)}</td>
                            <td>${appointment.time}</td>
                            <td>${appointment.status}</td>
                        `;


                        recentAppointments.appendChild(row);
                    });
            }
        }

    } catch (error) {

        console.error(
            "Error loading patient dashboard:",
            error
        );

        document.getElementById("patientName").textContent =
            "Patient";
    }

});


function formatDate(dateString) {

    const date = new Date(dateString);

    return date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}
