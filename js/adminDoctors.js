const API_URL = "http://localhost:8080";

document.addEventListener("DOMContentLoaded", function () {
    loadDoctors();
});

async function loadDoctors() {

    try {

        const response =
            await fetch(`${API_URL}/doctors/all`);

        if (!response.ok) {
            throw new Error(
                `Could not load doctors: ${response.status}`
            );
        }

        const doctors =
            await response.json();

        console.log("Doctors:", doctors);

        displayDoctors(doctors);

    } catch (error) {

        console.error(
            "Error loading doctors:",
            error
        );

    }
}


function displayDoctors(doctors) {

    const tableBody =
        document.getElementById("doctorsTableBody");

    tableBody.innerHTML = "";


    if (doctors.length === 0) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="4">
                    No doctors registered.
                </td>
            </tr>
        `;

        return;
    }


    doctors.forEach(function (doctor) {

        const row =
            document.createElement("tr");

        row.innerHTML = `
            <td>${doctor.doctorID}</td>
            <td>${doctor.fullname || "-"}</td>
            <td>${doctor.email || "-"}</td>
            <td>${doctor.phoneNumber || "-"}</td>
        `;

        tableBody.appendChild(row);

    });

}