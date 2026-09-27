const API_URL = "http://localhost:8080";

document.addEventListener("DOMContentLoaded", function () {
    loadPatients();
});

async function loadPatients() {

    try {

        const response =
            await fetch(`${API_URL}/patients/all`);

        if (!response.ok) {
            throw new Error(
                `Could not load patients: ${response.status}`
            );
        }

        const patients =
            await response.json();

        console.log("Patients:", patients);

        displayPatients(patients);

    } catch (error) {

        console.error(
            "Error loading patients:",
            error
        );

    }
}


function displayPatients(patients) {

    const tableBody =
        document.getElementById("patientsTableBody");

    tableBody.innerHTML = "";


    if (patients.length === 0) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="4">
                    No patients registered.
                </td>
            </tr>
        `;

        return;
    }


    patients.forEach(function (patient) {

        const row =
            document.createElement("tr");

        row.innerHTML = `
            <td>${patient.patientID}</td>
            <td>${patient.fullname || "-"}</td>
            <td>${patient.email || "-"}</td>
            <td>${patient.phoneNumber || "-"}</td>
        `;

        tableBody.appendChild(row);

    });

}