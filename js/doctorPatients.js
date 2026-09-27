const patientTableBody =
    document.getElementById("patientTableBody");

const patientCount =
    document.getElementById("patientCount");

const patientSearch =
    document.getElementById("patientSearch");

let doctorPatients = [];
let doctorAppointments = [];


async function loadPatients() {

    const storedUser =
        localStorage.getItem("user");

    if (!storedUser) {
        alert("Please log in first.");
        window.location.href = "SignIn.html";
        return;
    }

    const user =
        JSON.parse(storedUser);

    try {

        // ==========================================
        // GET LOGGED-IN DOCTOR
        // ==========================================

        const doctorResponse = await fetch(
            `http://localhost:8080/doctors/user/${user.userID}`
        );

        if (!doctorResponse.ok) {
            throw new Error(
                "Could not find doctor profile."
            );
        }

        const doctor =
            await doctorResponse.json();


        // ==========================================
        // GET THIS DOCTOR'S PATIENTS
        // ==========================================

        const patientResponse = await fetch(
            `http://localhost:8080/patients/doctor/${doctor.doctorID}`
        );

        if (!patientResponse.ok) {
            throw new Error(
                "Could not load patients."
            );
        }

        doctorPatients =
            await patientResponse.json();


        // ==========================================
        // GET THIS DOCTOR'S APPOINTMENTS
        // ==========================================

        const appointmentResponse = await fetch(
            `http://localhost:8080/appointments/doctor/${doctor.doctorID}`
        );

        if (!appointmentResponse.ok) {
            throw new Error(
                "Could not load appointments."
            );
        }

        doctorAppointments =
            await appointmentResponse.json();


        // ==========================================
        // DISPLAY PATIENTS
        // ==========================================

        patientCount.textContent =
            doctorPatients.length;

        displayPatients(doctorPatients);


    } catch (error) {

        console.error(
            "Error loading patients:",
            error
        );

        patientTableBody.innerHTML = `
            <tr>
                <td colspan="4">
                    Unable to load patients.
                </td>
            </tr>
        `;
    }
}


// ==========================================
// DISPLAY PATIENTS
// ==========================================

function displayPatients(patients) {

    patientTableBody.innerHTML = "";


    if (patients.length === 0) {

        patientTableBody.innerHTML = `
            <tr>
                <td colspan="4">
                    No patients found.
                </td>
            </tr>
        `;

        return;
    }


    patients.forEach(function (patient) {

        const row =
            document.createElement("tr");


        // Patient initials
        const initials =
            patient.fullname
                .split(" ")
                .map(function (name) {
                    return name.charAt(0);
                })
                .join("")
                .substring(0, 2)
                .toUpperCase();


        const lastVisit =
            getLastVisit(patient.patientID);


        row.innerHTML = `

            <td>

                <div class="patient">

                    <div class="avatar">
                        ${initials}
                    </div>

                    <div>
                        <strong>
                            ${patient.fullname}
                        </strong>
                    </div>

                </div>

            </td>

            <td>
                ${patient.email || "-"}
            </td>

            <td>
                ${patient.phoneNumber || "-"}
            </td>

            <td>
                ${lastVisit}
            </td>

        `;


        patientTableBody.appendChild(row);

    });
}


// ==========================================
// GET PATIENT'S LAST COMPLETED VISIT
// ==========================================

function getLastVisit(patientID) {

    const completedAppointments =
        doctorAppointments.filter(function (appointment) {

            return appointment.patient &&
                Number(appointment.patient.patientID) ===
                Number(patientID) &&
                appointment.status === "COMPLETED";

        });


    if (completedAppointments.length === 0) {
        return "No completed visits";
    }


    completedAppointments.sort(function (a, b) {

        return new Date(b.date) -
            new Date(a.date);

    });


    return formatDate(
        completedAppointments[0].date
    );
}


// ==========================================
// SEARCH PATIENTS
// ==========================================

patientSearch.addEventListener(
    "input",
    function () {

        const searchValue =
            patientSearch.value
                .trim()
                .toLowerCase();


        const filteredPatients =
            doctorPatients.filter(function (patient) {

                const name =
                    (patient.fullname || "")
                        .toLowerCase();

                const email =
                    (patient.email || "")
                        .toLowerCase();

                const phone =
                    (patient.phoneNumber || "")
                        .toLowerCase();


                return name.includes(searchValue) ||
                    email.includes(searchValue) ||
                    phone.includes(searchValue);

            });


        displayPatients(filteredPatients);

    }
);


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
            month: "short",
            year: "numeric"
        }
    );
}


loadPatients();