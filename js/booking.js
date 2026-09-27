const doctorSelect = document.getElementById("doctor");
const dateInput = document.getElementById("appointmentDate");
const descriptionInput = document.getElementById("description");
const bookButton = document.getElementById("bookAppointmentBtn");

const summaryDoctor = document.getElementById("summaryDoctor");
const summaryDate = document.getElementById("summaryDate");
const summaryTime = document.getElementById("summaryTime");

const timeButtons = document.querySelectorAll(".time-btn");

let selectedTime = null;


// Prevent selecting past dates
const today = new Date();
const todayString = today.toISOString().split("T")[0];

dateInput.min = todayString;


// Load doctors from backend
async function loadDoctors() {

    try {

        const response = await fetch(
            "http://localhost:8080/doctors/all"
        );

        if (!response.ok) {
            throw new Error("Could not load doctors");
        }

        const doctors = await response.json();

        doctors.forEach(function (doctor) {

            const option = document.createElement("option");

            option.value = doctor.doctorID;
            option.textContent = doctor.fullname;

            doctorSelect.appendChild(option);
        });

    } catch (error) {

        console.error("Error loading doctors:", error);
    }
}


loadDoctors();


// Doctor selected
doctorSelect.addEventListener("change", async function () {

    const selectedDoctor =
        doctorSelect.options[doctorSelect.selectedIndex].text;

    summaryDoctor.textContent =
        doctorSelect.value === ""
            ? "Not Selected"
            : selectedDoctor;

    // Reset selected time
    resetTimeSlots();

    // Check availability if doctor and date are selected
    if (doctorSelect.value !== "" && dateInput.value !== "") {
        await checkAvailableTimes();
    }
});


// Date selected
dateInput.addEventListener("change", async function () {

    summaryDate.textContent =
        dateInput.value === ""
            ? "Not Selected"
            : dateInput.value;

    // Reset selected time
    resetTimeSlots();

    // Check availability if doctor and date are selected
    if (doctorSelect.value !== "" && dateInput.value !== "") {
        await checkAvailableTimes();
    }
});


// Time button clicked
timeButtons.forEach(function (button) {

    button.addEventListener("click", function () {

        // Do nothing if this time is already booked
        if (button.disabled) {
            return;
        }

        timeButtons.forEach(function (btn) {
            btn.classList.remove("selected");
        });

        button.classList.add("selected");

        selectedTime = button.dataset.time;

        summaryTime.textContent = selectedTime;
    });
});


// Reset all time slots
function resetTimeSlots() {

    selectedTime = null;

    summaryTime.textContent = "Not Selected";

    timeButtons.forEach(function (button) {

        button.disabled = false;

        button.classList.remove("selected");
        button.classList.remove("unavailable");

        button.title = "";
    });
}


// Check doctor's booked appointment times
async function checkAvailableTimes() {

    const doctorId = doctorSelect.value;
    const selectedDate = dateInput.value;

    if (doctorId === "" || selectedDate === "") {
        return;
    }

    try {

        const response = await fetch(
            `http://localhost:8080/appointments/doctor/${doctorId}`
        );

        if (!response.ok) {
            throw new Error("Could not load doctor's appointments");
        }

        const appointments = await response.json();

        console.log("Doctor appointments:", appointments);

        // Only appointments for the selected date
        // Cancelled appointments should not block a time slot
        const bookedAppointments = appointments.filter(function (appointment) {

            return appointment.date === selectedDate &&
                appointment.status !== "CANCELLED";
        });


        timeButtons.forEach(function (button) {

            const buttonTime = button.dataset.time;

            const isBooked = bookedAppointments.some(function (appointment) {

                if (!appointment.time) {
                    return false;
                }

                // Backend may return 09:00:00 while button uses 09:00
                const appointmentTime =
                    appointment.time.substring(0, 5);

                return appointmentTime === buttonTime;
            });


            if (isBooked) {

                button.disabled = true;

                button.classList.remove("selected");
                button.classList.add("unavailable");

                button.title = "This time is already booked";

                // If this was previously selected, clear it
                if (selectedTime === buttonTime) {

                    selectedTime = null;

                    summaryTime.textContent = "Not Selected";
                }
            }
        });

    } catch (error) {

        console.error(
            "Error checking appointment availability:",
            error
        );
    }
}


// Book appointment
bookButton.addEventListener("click", async function () {

    const doctorId = doctorSelect.value;
    const date = dateInput.value;
    const description = descriptionInput.value;


    if (doctorId === "") {

        alert("Please select a doctor.");
        return;
    }


    if (date === "") {

        alert("Please select an appointment date.");
        return;
    }


    if (selectedTime === null) {

        alert("Please select an appointment time.");
        return;
    }


    if (description.trim() === "") {

        alert("Please enter the reason for your visit.");
        return;
    }


    const user = JSON.parse(
        localStorage.getItem("user")
    );


    if (!user) {

        alert("Please log in first.");

        window.location.href = "SignIn.html";

        return;
    }


    try {

        const userID = user.userID;


        const patientResponse = await fetch(
            `http://localhost:8080/patients/user/${userID}`
        );


        if (!patientResponse.ok) {

            throw new Error(
                "Could not find patient profile."
            );
        }


        const patient =
            await patientResponse.json();


        const patientId =
            patient.patientID;


        const appointment = {

            patient: {
                patientID: patientId
            },

            doctor: {
                doctorID: Number(doctorId)
            },

            date: date,

            time: selectedTime,

            description: description,

            status: "PENDING"
        };


        const response = await fetch(
            "http://localhost:8080/appointments/create",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(appointment)
            }
        );


        if (response.ok) {

            const savedAppointment =
                await response.json();

            console.log(
                "Appointment created:",
                savedAppointment
            );

            alert(
                "Appointment booked successfully!"
            );

            window.location.href =
                "myAppointments.html";

        } else {

            const errorMessage =
                await response.text();

            alert(
                errorMessage ||
                "Unable to book appointment."
            );
        }

    } catch (error) {

        console.error(
            "Error booking appointment:",
            error
        );

        alert(
            "Could not book appointment. Make sure Spring Boot is running."
        );
    }
});