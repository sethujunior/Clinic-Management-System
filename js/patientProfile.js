const API_URL = "http://localhost:8080";

document.addEventListener("DOMContentLoaded", function () {
    loadPatientProfile();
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


        const user =
            JSON.parse(storedUser);


        if (!user.userID) {

            throw new Error(
                "Logged-in user ID was not found."
            );

        }


        const response =
            await fetch(
                `${API_URL}/patients/user/${user.userID}`
            );


        if (!response.ok) {

            throw new Error(
                `Could not load patient profile: ${response.status}`
            );

        }


        const patient =
            await response.json();


        console.log(
            "Patient profile:",
            patient
        );


        displayProfile(
            patient,
            user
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