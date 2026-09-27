const API_URL = "http://localhost:8080";


document.addEventListener("DOMContentLoaded", function () {

    checkAdminLogin();

    loadMedications();


    const addMedicationBtn =
        document.getElementById("addMedicationBtn");


    addMedicationBtn.addEventListener(
        "click",
        addMedication
    );

});


// CHECK LOGIN

function checkAdminLogin() {

    const storedUser =
        localStorage.getItem("user");


    if (!storedUser) {

        window.location.href =
            "SignIn.html";

        return;
    }

}


// LOAD MEDICATIONS

async function loadMedications() {

    try {

        const response =
            await fetch(
                `${API_URL}/medication/all`
            );


        if (!response.ok) {

            throw new Error(
                `Could not load medications: ${response.status}`
            );
        }


        const medications =
            await response.json();


        console.log(
            "Medications:",
            medications
        );


        displayMedications(
            medications
        );


    } catch (error) {

        console.error(
            "Error loading medications:",
            error
        );
    }

}


// DISPLAY MEDICATIONS

function displayMedications(medications) {

    const tableBody =
        document.getElementById(
            "medicationTableBody"
        );


    tableBody.innerHTML = "";


    if (medications.length === 0) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="4">
                    No medications available.
                </td>
            </tr>
        `;

        return;
    }


    medications.forEach(
        function (medication) {

            const row =
                document.createElement("tr");


            row.innerHTML = `
                <td>
                    ${medication.medicationID}
                </td>

                <td>
                    ${medication.medicationName || "-"}
                </td>

                <td>
                    ${medication.description || "-"}
                </td>

                <td>
                    ${medication.quantity}
                </td>
            `;


            tableBody.appendChild(row);

        }
    );

}


// ADD MEDICATION

async function addMedication() {

    const medicationName =
        document
            .getElementById("medicationName")
            .value
            .trim();


    const description =
        document
            .getElementById("description")
            .value
            .trim();


    const quantityValue =
        document
            .getElementById("quantity")
            .value;


    // VALIDATION

    if (!medicationName) {

        alert(
            "Please enter the medication name."
        );

        return;
    }


    if (!description) {

        alert(
            "Please enter the medication description."
        );

        return;
    }


    if (quantityValue === "") {

        alert(
            "Please enter the quantity."
        );

        return;
    }


    const quantity =
        Number(quantityValue);


    if (quantity < 0) {

        alert(
            "Quantity cannot be negative."
        );

        return;
    }


    // CREATE MEDICATION OBJECT

    const medication = {

        medicationName:
            medicationName,

        description:
            description,

        quantity:
            quantity

    };


    console.log(
        "Sending medication:",
        medication
    );


    try {

        const response =
            await fetch(
                `${API_URL}/medication/create`,
                {

                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body:
                        JSON.stringify(
                            medication
                        )
                }
            );


        if (!response.ok) {

            throw new Error(
                `Could not add medication: ${response.status}`
            );
        }


        const savedMedication =
            await response.json();


        console.log(
            "Medication saved:",
            savedMedication
        );


        alert(
            "Medication added successfully."
        );


        clearMedicationForm();


        // Refresh medication table
        await loadMedications();


    } catch (error) {

        console.error(
            "Error adding medication:",
            error
        );


        alert(
            "Could not add medication. Please try again."
        );
    }

}


// CLEAR FORM

function clearMedicationForm() {

    document.getElementById(
        "medicationName"
    ).value = "";


    document.getElementById(
        "description"
    ).value = "";


    document.getElementById(
        "quantity"
    ).value = "";

}