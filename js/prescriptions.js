const API_URL = "http://localhost:8080";

document.addEventListener("DOMContentLoaded", function () {
    loadPatientPrescriptions();
});

async function loadPatientPrescriptions() {

    try {

        // Get logged-in user
        const storedUser = localStorage.getItem("user");

        if (!storedUser) {
            alert("Please log in first.");
            window.location.href = "SignIn.html";
            return;
        }

        const user = JSON.parse(storedUser);

        console.log("Logged-in user:", user);

        if (!user.userID) {
            throw new Error("User ID not found.");
        }


        // ==========================================
        // GET LOGGED-IN PATIENT
        // ==========================================

        const patientResponse = await fetch(
            `${API_URL}/patients/user/${user.userID}`
        );

        if (!patientResponse.ok) {
            throw new Error(
                `Patient request failed: ${patientResponse.status}`
            );
        }

        const patient = await patientResponse.json();

        console.log("Logged-in patient:", patient);

        const patientID = patient.patientID;

        if (!patientID) {
            throw new Error("Patient ID not found.");
        }


        // ==========================================
        // GET ALL PRESCRIPTIONS
        // ==========================================

        const prescriptionResponse = await fetch(
            `${API_URL}/prescription/all`
        );

        if (!prescriptionResponse.ok) {
            throw new Error(
                `Prescription request failed: ${prescriptionResponse.status}`
            );
        }

        const allPrescriptions =
            await prescriptionResponse.json();

        console.log("All prescriptions:", allPrescriptions);


        // ==========================================
        // GET ONLY THIS PATIENT'S PRESCRIPTIONS
        // ==========================================

        const patientPrescriptions =
            allPrescriptions.filter(function (prescription) {

                return prescription.patient &&
                    Number(prescription.patient.patientID) ===
                    Number(patientID);

            });

        console.log(
            "Patient prescriptions:",
            patientPrescriptions
        );


        // Newest first
        patientPrescriptions.sort(function (a, b) {

            return new Date(b.prescriptionDate) -
                new Date(a.prescriptionDate);

        });


        displayPrescriptions(patientPrescriptions);

    } catch (error) {

        console.error(
            "Error loading patient prescriptions:",
            error
        );

        const currentContainer =
            document.getElementById("currentPrescriptions");

        if (currentContainer) {

            currentContainer.innerHTML = `
                <div class="prescription-card">
                    <p>Could not load prescriptions.</p>
                </div>
            `;

        }

    }
}


// ==========================================
// DISPLAY PRESCRIPTIONS
// ==========================================

function displayPrescriptions(prescriptions) {

    const currentContainer =
        document.getElementById("currentPrescriptions");


    currentContainer.innerHTML = "";


    // No prescriptions
    if (prescriptions.length === 0) {

        currentContainer.innerHTML = `
            <div class="prescription-card">
                <p>No prescriptions have been issued to you yet.</p>
            </div>
        `;

        return;
    }


    // ==========================================
    // DISPLAY EVERY PRESCRIPTION
    // ==========================================

    prescriptions.forEach(function (prescription) {

        const medicationName =
            prescription.medication?.medicationName ||
            "Medication";

        const doctorName =
            prescription.doctor?.fullname ||
            "Doctor";

        const dosage =
            prescription.dosage || "-";

        const frequency =
            prescription.frequency || "-";

        const duration =
            prescription.duration || "-";

        const instructions =
            prescription.instructions ||
            "No additional instructions provided.";

        const prescriptionDate =
            formatDate(prescription.prescriptionDate);


        const card =
            document.createElement("div");

        card.className = "prescription-card";


        card.innerHTML = `

            <div class="prescription-header">

                <div class="medication-info">

                    <div class="medicine-icon">
                        💊
                    </div>

                    <div>

                        <h3>${medicationName}</h3>

                        <p>
                            Prescribed by ${doctorName}
                        </p>

                    </div>

                </div>

            </div>


            <div class="prescription-details">

                <div>
                    <span>Dosage</span>
                    <strong>${dosage}</strong>
                </div>

                <div>
                    <span>Frequency</span>
                    <strong>${frequency}</strong>
                </div>

                <div>
                    <span>Duration</span>
                    <strong>${duration}</strong>
                </div>

                <div>
                    <span>Date Issued</span>
                    <strong>${prescriptionDate}</strong>
                </div>

            </div>


            <div class="instructions">

                <strong>Instructions</strong>

                <p>${instructions}</p>

            </div>

        `;


        currentContainer.appendChild(card);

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