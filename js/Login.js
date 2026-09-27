document.getElementById("loginForm").addEventListener("submit", async function (event) {

    event.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    try {

        const response = await fetch("http://localhost:8080/users/login", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                username: username,
                password: password
            })
        });

        const data = await response.json();

        console.log("Login response:", data);

        if (!response.ok || data === null) {
            throw new Error("Invalid username or password");
        }

        // Store logged-in user
        localStorage.setItem("user", JSON.stringify(data));

        sessionStorage.setItem(
            "successMessage",
            "Login successful!"
        );

        // Redirect based on role
        if (data.role === "Patient") {

            window.location.href = "patientDashboard.html";

        } else if (data.role === "Doctor") {

            window.location.href = "doctorDashboard.html";

        } else if (data.role === "Admin") {

            window.location.href = "adminDashboard.html";

        } else {

            throw new Error("Unknown user role.");
        }

    } catch (error) {

        console.error("Login error:", error);

        document.getElementById("loginMessage").textContent =
            "Invalid username or password.";
    }

});