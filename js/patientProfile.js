const API_URL = "http://localhost:8080";

let currentPatient = null;
let currentUser = null;


document.addEventListener("DOMContentLoaded", function () {

    loadPatientProfile();

    document
        .getElementById("editProfileForm")
        .addEventListener("submit", updatePatientProfile);

});


async function loadPatientProfile() {

    try {

        const storedUser =
            localStorage.getItem("user");


        if (!storedUser) {

            window.location.href =
                "SignIn.html";

            return;
        }


        currentUser =
            JSON.parse(storedUser);


        if (!currentUser.userID) {

            throw new Error(
                "Logged-in user ID was not found."
            );

        }


        const response =
            await fetch(
                `${API_URL}/patients/user/${currentUser.userID}`
            );


        if (!response.ok) {

            throw new Error(
                `Could not load patient profile: ${response.status}`
            );

        }


        currentPatient =
            await response.json();


        console.log(
            "Patient profile:",
            currentPatient
        );


        displayProfile(
            currentPatient,
            currentUser
        );


    } catch (error) {

        console.error(
            "Error loading patient profile:",
            error
        );

    }

}


function displayProfile(patient, user) {

    document.getElementById(
        "fullname"
    ).textContent =
        patient.fullname || "-";


    document.getElementById(
        "email"
    ).textContent =
        patient.email || "-";


    document.getElementById(
        "phoneNumber"
    ).textContent =
        patient.phoneNumber || "-";


    document.getElementById(
        "username"
    ).textContent =
        user.username || "-";


    document.getElementById(
        "role"
    ).textContent =
        user.role || "Patient";


    document.getElementById(
        "profileName"
    ).textContent =
        patient.fullname || "Patient";


    const initial =
        patient.fullname
            ? patient.fullname.charAt(0).toUpperCase()
            : "P";


    document.getElementById(
        "profileInitial"
    ).textContent =
        initial;

}


function openEditModal() {

    if (!currentPatient) {
        return;
    }


    document.getElementById(
        "editFullname"
    ).value =
        currentPatient.fullname || "";


    document.getElementById(
        "editEmail"
    ).value =
        currentPatient.email || "";


    document.getElementById(
        "editPhoneNumber"
    ).value =
        currentPatient.phoneNumber || "";


    document.getElementById(
        "editModal"
    ).classList.add("show");

}


function closeEditModal() {

    document.getElementById(
        "editModal"
    ).classList.remove("show");

}


async function updatePatientProfile(event) {

    event.preventDefault();


    if (!currentPatient) {
        return;
    }


    const fullname =
        document.getElementById(
            "editFullname"
        ).value.trim();


    const email =
        document.getElementById(
            "editEmail"
        ).value.trim();


    const phoneNumber =
        document.getElementById(
            "editPhoneNumber"
        ).value.trim();


    if (!fullname || !email || !phoneNumber) {

        alert(
            "Please complete all fields."
        );

        return;
    }


    const updatedPatient = {

        ...currentPatient,

        fullname: fullname,
        email: email,
        phoneNumber: phoneNumber

    };


    try {

        const response =
            await fetch(
                `${API_URL}/patients/update`,
                {
                    method: "PUT",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify(
                        updatedPatient
                    )
                }
            );


        if (!response.ok) {

            throw new Error(
                `Could not update patient: ${response.status}`
            );

        }


        currentPatient =
            await response.json();


        displayProfile(
            currentPatient,
            currentUser
        );


        closeEditModal();


        alert(
            "Profile updated successfully."
        );


    } catch (error) {

        console.error(
            "Error updating patient profile:",
            error
        );


        alert(
            "Could not update profile."
        );

    }
}
async function deleteAccount() {

    if (!currentPatient) {

        alert("Patient information could not be found.");
        return;

    }


    const confirmed =
        confirm(
            "Are you sure you want to delete your account?\n\n" +
            "This action cannot be undone."
        );


    if (!confirmed) {
        return;
    }


    try {

        const response =
            await fetch(
                `${API_URL}/patients/delete/${currentPatient.patientID}`,
                {
                    method: "DELETE"
                }
            );


        if (!response.ok) {

            throw new Error(
                `Delete failed: ${response.status}`
            );

        }


        const deleted =
            await response.json();


        if (!deleted) {

            alert(
                "Your account cannot be deleted because it has appointment records."
            );

            return;
        }


        alert(
            "Your account has been deleted successfully."
        );


        localStorage.removeItem("user");
        sessionStorage.clear();


        window.location.href =
            "SignIn.html";


    } catch (error) {

        console.error(
            "Error deleting account:",
            error
        );


        alert(
            "Could not delete your account."
        );

    }

}