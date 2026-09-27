const API_URL = "http://localhost:8080";

let allMedications = [];


document.addEventListener("DOMContentLoaded", function () {

    loadMedications();

    const searchInput =
        document.getElementById("searchMedication");

    searchInput.addEventListener("input", function () {

        const searchValue =
            searchInput.value.toLowerCase().trim();

        searchMedications(searchValue);

    });

});


async function loadMedications() {

    try {

        const response =
            await fetch(`${API_URL}/medication/all`);


        if (!response.ok) {

            throw new Error(
                `Could not load medications: ${response.status}`
            );

        }


        allMedications =
            await response.json();


        console.log(
            "Doctor medications:",
            allMedications
        );


        displayMedications(allMedications);

        updateMedicationStats(allMedications);


    } catch (error) {

        console.error(
            "Error loading medications:",
            error
        );

    }

}


function displayMedications(medications) {

    const tableBody =
        document.getElementById("medicationTableBody");


    tableBody.innerHTML = "";


    if (medications.length === 0) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="4">
                    No medications found.
                </td>
            </tr>
        `;

        return;

    }


    medications.forEach(function (medication) {

        const row =
            document.createElement("tr");


        const quantity =
            Number(medication.quantity || 0);


        const stockStatus =
            getStockStatus(quantity);


        row.innerHTML = `
    <td>
        <strong>
            ${medication.medicationName || "-"}
        </strong>
    </td>

    <td>
        ${medication.description || "-"}
    </td>

    <td>
        ${quantity}
    </td>

    <td>
        <span class="status ${stockStatus.className}">
            ${stockStatus.text}
        </span>
    </td>
`;


        tableBody.appendChild(row);

    });

}


function updateMedicationStats(medications) {

    const total =
        medications.length;


    const available =
        medications.filter(function (medication) {

            return Number(medication.quantity) > 10;

        }).length;


    const lowStock =
        medications.filter(function (medication) {

            const quantity =
                Number(medication.quantity);

            return quantity > 0 && quantity <= 10;

        }).length;


    const outOfStock =
        medications.filter(function (medication) {

            return Number(medication.quantity) === 0;

        }).length;


    document.getElementById(
        "totalMedications"
    ).textContent = total;


    document.getElementById(
        "availableMedications"
    ).textContent = available;


    document.getElementById(
        "lowStockMedications"
    ).textContent = lowStock;


    document.getElementById(
        "outOfStockMedications"
    ).textContent = outOfStock;

}


function getStockStatus(quantity) {

    if (quantity === 0) {

        return {
            text: "Out of Stock",
            className: "out"
        };

    }


    if (quantity <= 10) {

        return {
            text: "Low Stock",
            className: "low"
        };

    }


    return {
        text: "Available",
        className: "available"
    };

}


function searchMedications(searchValue) {

    if (searchValue === "") {

        displayMedications(allMedications);

        return;

    }


    const filteredMedications =
        allMedications.filter(function (medication) {

            const name =
                medication.medicationName
                    ?.toLowerCase() || "";


            const description =
                medication.description
                    ?.toLowerCase() || "";


            return (
                name.includes(searchValue) ||
                description.includes(searchValue)
            );

        });


    displayMedications(filteredMedications);

}