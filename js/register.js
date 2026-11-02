const registerButton = document.getElementById("registerBtn");

registerButton.addEventListener("click", async function () {

    const fullname = document.getElementById("fullname").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const email = document.getElementById("email").value.trim();
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;
    const role = document.getElementById("role").value;

    // Validation
    if (fullname === "") {
        alert("Please enter your full name.");
        return;
    }

    if (phone === "") {
        alert("Please enter your phone number.");
        return;
    }

    if (email === "") {
        alert("Please enter your email.");
        return;
    }

    if (username === "") {
        alert("Please enter a username.");
        return;
    }

    if (password === "") {
        alert("Please enter a password.");
        return;
    }

    try {


        const userResponse = await fetch(
            "http://localhost:8080/users/create",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    username: username,
                    password: password,
                    role: role
                })
            }
        );

        if (!userResponse.ok) {
            throw new Error("Could not create user account.");
        }

        const user = await userResponse.json();

        console.log("Created User:", user);

        // Get the generated user ID
        const userID = user.userID;


        let profileResponse;

        if (role === "Patient") {

            profileResponse = await fetch(
                "http://localhost:8080/patients/create",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        fullname: fullname,
                        email: email,
                        phoneNumber: phone,

                        user: {
                            userID: userID
                        }
                    })
                }
            );

        } else if (role === "Doctor") {

            profileResponse = await fetch(
                "http://localhost:8080/doctors/create",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        fullname: fullname,
                        email: email,
                        phoneNumber: phone,

                        user: {
                            userID: userID
                        }
                    })
                }
            );
        }

        if (!profileResponse.ok) {
            throw new Error(
                "User was created, but the profile could not be created."
            );
        }

        const profile = await profileResponse.json();

        console.log("Created Profile:", profile);


        sessionStorage.setItem(
            "successMessage",
            "Account created successfully! Please sign in."
        );
        console.log("Account created successfully! Please sign in.");

        window.location.href = "SignIn.html";


    } catch (error) {

        console.error("Registration error:", error);

        alert(error.message);
    }

});