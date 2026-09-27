function logout() {
    localStorage.removeItem("user");
    sessionStorage.clear();
    window.location.href = "SignIn.html";
}