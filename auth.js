import {
    GoogleAuthProvider,
    signInWithPopup,
    signOut,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.2.1/firebase-auth.js";

import {
    auth
} from "./firebase.js";


const provider = new GoogleAuthProvider();


const loginButton = document.getElementById("loginButton");
const logoutButton = document.getElementById("logoutButton");

const userInfo = document.getElementById("userInfo");
const userName = document.getElementById("userName");


/* =========================
   LOGIN
========================= */

loginButton.addEventListener("click", async () => {

    try {

        loginButton.disabled = true;
        loginButton.textContent = "Masuk...";

        await signInWithPopup(
            auth,
            provider
        );

    } catch (error) {

        console.error(error);

        alert(
            "Gagal masuk.\n\n" +
            error.message
        );

        loginButton.disabled = false;
        loginButton.textContent = "?? Masuk";

    }

});


/* =========================
   LOGOUT
========================= */

logoutButton.addEventListener("click", async () => {

    try {

        await signOut(auth);

    } catch (error) {

        console.error(error);

        alert(
            "Gagal keluar."
        );

    }

});


/* =========================
   AUTH STATE
========================= */

onAuthStateChanged(auth, (user) => {

    if (user) {

        console.log(
            "Logged in:",
            user.email
        );


        loginButton.classList.add(
            "hidden"
        );

        userInfo.classList.remove(
            "hidden"
        );


        userName.textContent =
            user.displayName ||
            user.email;


    } else {

        console.log(
            "Not logged in"
        );


        loginButton.classList.remove(
            "hidden"
        );

        userInfo.classList.add(
            "hidden"
        );

    }

});