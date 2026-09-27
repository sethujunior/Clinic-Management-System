const API_URL = "http://localhost:8080";

let doctorID = null;

let patients = [];

let medications = [];

let prescriptions = [];


document.addEventListener("DOMContentLoaded", function () {

    // Set today's date automatically
    const dateInput =
        document.getElementById("date");

    const today =
        new Date();

    const todayString =
        today.getFullYear() + "-" +
        String(today.getMonth() + 1).padStart(2, "0") + "-" +
        String(today.getDate()).padStart(2, "0");

    dateInput.value = todayString;


    loadDoctorData();


    document
        .getElementById("issuePrescriptionBtn")
        .addEventListener("click", issuePrescription);

});


// ==============================
// LOAD DOCTOR DATA
// ==============================

async function loadDoctorData() {

    try {

        const user =
            JSON.parse(localStorage.getItem("user"));


        if (!user || !user.userID) {

            alert("Please log in first.");

            window.location.href =
                "SignIn.html";

            return;
        }


        const userID =
            user.userID;


        // Get logged-in doctor
        const doctorResponse =
            await fetch(
                `${API_URL}/doctors/user/${userID}`
            );


        if (!doctorResponse.ok) {

            throw new Error(
                "Failed to load doctor."
            );
        }


        const doctor =
            await doctorResponse.json();


        doctorID =
            doctor.doctorID;


        // Load required data
        await loadPatients();

        await loadMedications();

        await loadPrescriptions();


    } catch (error) {

        console.error(
            "Error loading doctor data:",
            error
        );

        alert(
            "Could not load prescription data."
        );
    }
}


// ==============================
// LOAD PATIENTS
// ==============================

async function loadPatients() {

    try {

        const response =
            await fetch(
                `${API_URL}/patients/doctor/${doctorID}`
            );


        if (!response.ok) {

            throw new Error(
                "Failed to load patients."
            );
        }


        patients =
            await response.json();


        const patientSelect =
            document.getElementById("patient");


        patientSelect.innerHTML =
            `<option value="">Select Patient</option>`;


        patients.forEach(function (patient) {

            const option =
                document.createElement("option");


            option.value =
                patient.patientID;


            option.textContent =
                patient.fullname;


            patientSelect.appendChild(option);

        });


    } catch (error) {

        console.error(
            "Error loading patients:",
            error
        );
    }
}


// ==============================
// LOAD MEDICATIONS
// ==============================

async function loadMedications() {

    try {

        const response =
            await fetch(
                `${API_URL}/medication/all`
            );


        if (!response.ok) {

            throw new Error(
                "Failed to load medications."
            );
        }


        medications =
            await response.json();


        const medicationSelect =
            document.getElementById("medication");


        medicationSelect.innerHTML =
            `<option value="">Select Medication</option>`;


        medications.forEach(function (medication) {

            const option =
                document.createElement("option");


            option.value =
                medication.medicationID;


            option.textContent =
                medication.medicationName;


            medicationSelect.appendChild(option);

        });


    } catch (error) {

        console.error(
            "Error loading medications:",
            error
        );
    }
}


// ==============================
// LOAD PRESCRIPTIONS
// ==============================

async function loadPrescriptions() {

    try {

        const response =
            await fetch(
                `${API_URL}/prescription/all`
            );


        if (!response.ok) {

            throw new Error(
                "Failed to load prescriptions."
            );
        }


        prescriptions =
            await response.json();


        displayPrescriptions();


    } catch (error) {

        console.error(
            "Error loading prescriptions:",
            error
        );
    }
}


// ==============================
// DISPLAY PRESCRIPTIONS
// ==============================

function displayPrescriptions() {

    const tableBody =
        document.getElementById(
            "prescriptionTableBody"
        );


    tableBody.innerHTML = "";


    // Only prescriptions issued by this doctor
    const doctorPrescriptions =
        prescriptions.filter(
            function (prescription) {

                return prescription.doctor &&
                    Number(
                        prescription.doctor.doctorID
                    ) === Number(doctorID);

            }
        );


    // Newest first
    doctorPrescriptions.sort(
        function (a, b) {

            return new Date(
                b.prescriptionDate
            ) - new Date(
                a.prescriptionDate
            );

        }
    );


    if (doctorPrescriptions.length === 0) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="5">
                    No prescriptions issued yet.
                </td>
            </tr>
        `;

        return;
    }


    doctorPrescriptions.forEach(
        function (prescription) {

            const row =
                document.createElement("tr");


            row.innerHTML = `

                <td>
                    <strong>
                        ${prescription.patient?.fullname || "Unknown"}
                    </strong>
                </td>

                <td>
                    ${prescription.medication?.medicationName || "Unknown"}
                </td>

                <td>
                    ${prescription.dosage || "-"}
                </td>

                <td>
                    ${prescription.frequency || "-"}
                </td>

                <td>
                    ${formatDate(prescription.prescriptionDate)}
                </td>
            `;


            tableBody.appendChild(row);

        }
    );
}


// ==============================
// ISSUE NEW PRESCRIPTION
// ==============================

async function issuePrescription() {

    try {

        const patientID =
            document.getElementById(
                "patient"
            ).value;


        const medicationID =
            document.getElementById(
                "medication"
            ).value;


        const dosage =
            document.getElementById(
                "dosage"
            ).value.trim();


        const frequency =
            document.getElementById(
                "frequency"
            ).value;


        const duration =
            document.getElementById(
                "duration"
            ).value.trim();


        const prescriptionDate =
            document.getElementById(
                "date"
            ).value;


        const instructions =
            document.getElementById(
                "instructions"
            ).value.trim();


        // ==============================
        // VALIDATION
        // ==============================

        if (!patientID) {

            alert(
                "Please select a patient."
            );

            return;
        }


        if (!medicationID) {

            alert(
                "Please select a medication."
            );

            return;
        }


        if (!dosage) {

            alert(
                "Please enter the dosage."
            );

            return;
        }


        if (!frequency) {

            alert(
                "Please select the frequency."
            );

            return;
        }


        if (!duration) {

            alert(
                "Please enter the duration."
            );

            return;
        }


        if (!prescriptionDate) {

            alert(
                "Please select the prescription date."
            );

            return;
        }


        // ==============================
        // FIND SELECTED PATIENT
        // ==============================

        const selectedPatient =
            patients.find(
                function (patient) {

                    return Number(
                        patient.patientID
                    ) === Number(patientID);

                }
            );


        if (!selectedPatient) {

            alert(
                "Selected patient could not be found."
            );

            return;
        }


        // ==============================
        // FIND SELECTED MEDICATION
        // ==============================

        const selectedMedication =
            medications.find(
                function (medication) {

                    return Number(
                        medication.medicationID
                    ) === Number(medicationID);

                }
            );


        if (!selectedMedication) {

            alert(
                "Selected medication could not be found."
            );

            return;
        }


        // ==============================
        // CREATE PRESCRIPTION OBJECT
        // ==============================

        const prescription = {

            patient: {
                patientID:
                    selectedPatient.patientID
            },

            medication: {
                medicationID:
                    selectedMedication.medicationID
            },

            doctor: {
                doctorID: doctorID
            },

            dosage: dosage,

            frequency: frequency,

            duration: duration,

            prescriptionDate:
                prescriptionDate,

            instructions:
                instructions
        };


        // ==============================
        // SEND TO BACKEND
        // ==============================

        const response =
            await fetch(
                `${API_URL}/prescription/create`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body:
                        JSON.stringify(
                            prescription
                        )
                }
            );


        if (!response.ok) {

            const errorText =
                await response.text();


            console.error(
                "Backend error:",
                errorText
            );


            throw new Error(
                "Failed to create prescription."
            );
        }


        const createdPrescription =
            await response.json();


        console.log(
            "Prescription created:",
            createdPrescription
        );


        // ==============================
        // SUCCESS
        // ==============================

        alert(
            "Prescription issued successfully!"
        );


        // Clear form
        document.getElementById(
            "patient"
        ).value = "";

        document.getElementById(
            "medication"
        ).value = "";

        document.getElementById(
            "dosage"
        ).value = "";

        document.getElementById(
            "frequency"
        ).value = "";

        document.getElementById(
            "duration"
        ).value = "";

        document.getElementById(
            "instructions"
        ).value = "";


        // Keep prescription date as today
        const today =
            new Date();

        document.getElementById(
            "date"
        ).value =
            today.getFullYear() + "-" +
            String(
                today.getMonth() + 1
            ).padStart(2, "0") + "-" +
            String(
                today.getDate()
            ).padStart(2, "0");


        // Reload history
        await loadPrescriptions();


    } catch (error) {

        console.error(
            "Error issuing prescription:",
            error
        );


        alert(
            "Could not issue prescription. Please try again."
        );
    }
}


// ==============================
// FORMAT DATE
// ==============================

function formatDate(dateString) {

    if (!dateString) {
        return "-";
    }


    const date =
        new Date(
            dateString + "T00:00:00"
        );


    return date.toLocaleDateString(
        "en-ZA",
        {
            day: "2-digit",
            month: "short",
            year: "numeric"
        }
    );
}