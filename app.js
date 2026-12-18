
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  updateProfile,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

import {
  getFirestore,
  doc,
  setDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

// FIREBASE CONFIGURATION
const firebaseConfig = {
  apiKey: "AIzaSyDbaif3Wu1mD7yFtr-Npl8r4oluyyr9SU0",
  authDomain: "login-setup-29199.firebaseapp.com",
  projectId: "login-setup-29199",
  storageBucket: "login-setup-29199.firebasestorage.app",
  messagingSenderId: "527004112610",
  appId: "1:527004112610:web:1c9b747e5af8b0ede4b0bb",
  measurementId: "G-BX1QB0DDV8"
};

// INITIALIZE FIREBASE
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// HTML ELEMENTS
const $ = (id) => document.getElementById(id);

const form = $("authForm");
const signInTab = $("signInTab");
const signUpTab = $("signUpTab");
const notice = $("notice");
const submitButton = $("submitButton");
const submitText = $("submitText");
const successState = $("successState");

let mode = "signin";

// SHOW MESSAGES
function showNotice(message, type = "error") {
  notice.textContent = message;
  notice.className = `notice ${type}`;
  notice.hidden = false;
}

function clearNotice() {
  notice.hidden = true;
  notice.textContent = "";
}

// ERROR HANDLING
function friendlyError(error) {
  console.error("Firebase error:", error);

  const messages = {
    "auth/email-already-in-use":
      "This email already has an account. Please sign in.",

    "auth/invalid-email":
      "Please enter a valid email address.",

    "auth/weak-password":
      "Password must contain at least 6 characters.",

    "auth/user-not-found":
      "No account found with this email.",

    "auth/wrong-password":
      "Incorrect email or password.",

    "auth/invalid-credential":
      "Incorrect email or password.",

    "auth/operation-not-allowed":
      "Enable Email/Password in Firebase Authentication settings.",

    "auth/unauthorized-domain":
      "Add your Vercel domain to Firebase Authorized domains.",

    "auth/network-request-failed":
      "Network error. Check your internet connection.",

    "auth/api-key-not-valid.-please-pass-a-valid-api-key.":
      "Your Firebase API key is invalid. Check firebaseConfig.",

    "permission-denied":
      "Firestore permission denied. Check your Firestore security rules.",

    "unavailable":
      "Firebase service is temporarily unavailable."
  };

  return messages[error.code] ||
    `${error.code || "Firebase error"}: ${error.message || "Unknown error"}`;
}

// CLEAR VALIDATION ERRORS
function clearErrors() {
  [
    "nameError",
    "emailError",
    "passwordError",
    "confirmError"
  ].forEach(id => {
    if ($(id)) $(id).textContent = "";
  });

  [
    "fullName",
    "email",
    "password",
    "confirmPassword"
  ].forEach(id => {
    if ($(id)) $(id).classList.remove("invalid");
  });
}

// CHANGE LOGIN / SIGNUP MODE
function setMode(nextMode) {
  mode = nextMode;

  const isSignup = mode === "signup";

  signInTab.classList.toggle("active", !isSignup);
  signUpTab.classList.toggle("active", isSignup);

  signInTab.setAttribute("aria-selected", String(!isSignup));
  signUpTab.setAttribute("aria-selected", String(isSignup));

  $("nameField").hidden = !isSignup;
  $("confirmField").hidden = !isSignup;
  $("forgotPassword").hidden = isSignup;

  $("formKicker").textContent =
    isSignup ? "GET STARTED" : "WELCOME BACK";

  $("formTitle").textContent =
    isSignup ? "Create your account" : "Sign in to your account";

  $("formSubtitle").textContent =
    isSignup
      ? "Fill in your details to get started."
      : "Enter your details to continue.";

  submitText.textContent =
    isSignup ? "Create account" : "Sign in";

  $("switchCopy").innerHTML = isSignup
    ? 'Already have an account? <button class="text-button" id="switchMode" type="button">Sign in</button>'
    : 'Don\'t have an account? <button class="text-button" id="switchMode" type="button">Create one</button>';

  $("password").setAttribute(
    "autocomplete",
    isSignup ? "new-password" : "current-password"
  );

  clearNotice();
  clearErrors();
}

// FORM VALIDATION
function validate() {
  clearErrors();

  let valid = true;

  const name = $("fullName").value.trim();
  const email = $("email").value.trim();
  const password = $("password").value;
  const confirm = $("confirmPassword").value;

  if (mode === "signup" && name.length < 2) {
    $("nameError").textContent = "Enter your full name.";
    valid = false;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    $("emailError").textContent = "Enter a valid email address.";
    valid = false;
  }

  if (password.length < 6) {
    $("passwordError").textContent =
      "Password must be at least 6 characters.";
    valid = false;
  }

  if (mode === "signup" && password !== confirm) {
    $("confirmError").textContent = "Passwords do not match.";
    valid = false;
  }

  return valid;
}

// LOADING BUTTON
function setLoading(loading) {
  submitButton.disabled = loading;

  submitText.textContent = loading
    ? "Please wait..."
    : mode === "signup"
      ? "Create account"
      : "Sign in";
}

// SHOW AUTHENTICATED SCREEN
function showAuthenticated(user, message) {
  form.hidden = true;
  $("formHeading").hidden = true;
  $("formKicker").hidden = true;
  document.querySelector(".tabs").hidden = true;
  $("switchCopy").hidden = true;

  successState.hidden = false;

  $("successTitle").textContent = "Welcome!";

  $("successMessage").textContent =
    message || `Signed in as ${user.email}.`;

}

// SHOW LOGIN SCREEN
function showAuthForm() {
  form.hidden = false;
  $("formHeading").hidden = false;
  $("formKicker").hidden = false;
  document.querySelector(".tabs").hidden = false;
  $("switchCopy").hidden = false;

  successState.hidden = true;
}

// SAVE USER PROFILE IN FIRESTORE
async function saveUserProfile(user, fullName) {
  const userRef = doc(db, "users", user.uid);

  await setDoc(userRef, {
    uid: user.uid,
    fullName: fullName,
    email: user.email,
    createdAt: serverTimestamp()
  });

  console.log("User profile saved successfully:", user.uid);
}

// SIGNUP AND LOGIN
form.addEventListener("submit", async (event) => {
  event.preventDefault();

  clearNotice();

  if (!validate()) return;

  setLoading(true);

  const email = $("email").value.trim();
  const password = $("password").value;

  try {

    if (mode === "signup") {

      const fullName = $("fullName").value.trim();

      // STEP 1: CREATE AUTHENTICATION ACCOUNT
      const credential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      console.log(
        "Authentication account created:",
        credential.user.uid
      );

      // STEP 2: UPDATE DISPLAY NAME
      try {
        await updateProfile(credential.user, {
          displayName: fullName
        });
      } catch (profileError) {
        console.error("Profile name update failed:", profileError);
      }

      // STEP 3: SAVE PROFILE IN FIRESTORE
      try {
        await saveUserProfile(credential.user, fullName);

        showNotice(
          "Account created and profile saved successfully!",
          "success"
        );

        showAuthenticated(
          credential.user,
          "Your account and profile are saved in Firebase."
        );

      } catch (firestoreError) {

        console.error("Firestore save failed:", firestoreError);

        showNotice(
          "Authentication succeeded, but Firestore saving failed: " +
          friendlyError(firestoreError)
        );

        showAuthenticated(
          credential.user,
          "Your account was created. Your profile still needs to be saved."
        );
      }

    } else {

      // LOGIN
      const credential = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

      console.log("Login successful:", credential.user.uid);

      showAuthenticated(
        credential.user,
        `You are signed in as ${credential.user.email}.`
      );
    }

  } catch (error) {

    showNotice(friendlyError(error));

  } finally {

    setLoading(false);

  }
});

// FORGOT PASSWORD
$("forgotPassword").addEventListener("click", async () => {

  clearNotice();

  const email = $("email").value.trim();

  if (!email) {
    showNotice("Enter your email address first.");
    return;
  }

  try {

    await sendPasswordResetEmail(auth, email);

    showNotice(
      "Password reset email sent. Check your inbox.",
      "success"
    );

  } catch (error) {

    showNotice(friendlyError(error));

  }

});

// SIGN OUT
$("signOutButton").addEventListener("click", async () => {

  try {

    await signOut(auth);

    showAuthForm();

    setMode("signin");

    form.reset();

    showNotice("You have been signed out.", "success");

  } catch (error) {

    showNotice(friendlyError(error));

  }

});

// PASSWORD VISIBILITY
$("togglePassword").addEventListener("click", () => {

  const input = $("password");

  const show = input.type === "password";

  input.type = show ? "text" : "password";

  $("togglePassword").textContent =
    show ? "Hide" : "Show";

});

// TAB EVENTS
signInTab.addEventListener("click", () => {
  setMode("signin");
});

signUpTab.addEventListener("click", () => {
  setMode("signup");
});

// SWITCH BETWEEN SIGNUP AND SIGNIN
$("switchCopy").addEventListener("click", (event) => {

  if (event.target.id === "switchMode") {

    setMode(mode === "signup" ? "signin" : "signup");

  }

});

// RESTORE LOGIN STATE
onAuthStateChanged(auth, (user) => {

  if (user) {

    showAuthenticated(user);

  } else {

    showAuthForm();

  }

});

// INITIALIZE LOGIN MODE
setMode("signin");

console.log("Firebase application initialized successfully.");
  
