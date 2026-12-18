// Firebase Web SDK (modular CDN imports). Replace the config values below.
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import {
  getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword,
  sendPasswordResetEmail, updateProfile, onAuthStateChanged, signOut
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import {
  getFirestore, doc, setDoc, serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

// 1) Paste your Firebase web app configuration here.
const firebaseConfig = {
  apiKey: "AIzaSyDbaif3Wu1mD7yFtr-Npl8r4oluyyr9SU0",
  authDomain: "login-setup-29199.firebaseapp.com",
  projectId: "login-setup-29199",
  storageBucket: "login-setup-29199.firebasestorage.app",
  messagingSenderId: "527004112610",
  appId: "1:527004112610:web:1c9b747e5af8b0ede4b0bb",
  measurementId: "G-BX1QB0DDV8"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const $ = (id) => document.getElementById(id);
const form = $("authForm");
const signInTab = $("signInTab");
const signUpTab = $("signUpTab");
const notice = $("notice");
const submitButton = $("submitButton");
const submitText = $("submitText");
const successState = $("successState");
let mode = "signin";

function showNotice(message, type = "error") {
  notice.textContent = message;
  notice.className = `notice ${type}`;
  notice.hidden = false;
}
function clearNotice() {
  notice.hidden = true;
  notice.textContent = "";
}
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
  $("formKicker").textContent = isSignup ? "GET STARTED" : "WELCOME BACK";
  $("formTitle").textContent = isSignup ? "Create your account" : "Sign in to your account";
  $("formSubtitle").textContent = isSignup ? "Fill in your details to get started." : "Enter your details to continue.";
  submitText.textContent = isSignup ? "Create account" : "Sign in";
  $("switchCopy").innerHTML = isSignup
    ? 'Already have an account? <button class="text-button" id="switchMode" type="button">Sign in</button>'
    : 'Don\\'t have an account? <button class="text-button" id="switchMode" type="button">Create one</button>';
  $("switchMode").addEventListener("click", () => setMode(isSignup ? "signin" : "signup"));
  $("password").setAttribute("autocomplete", isSignup ? "new-password" : "current-password");
  clearNotice();
  clearErrors();
}
function clearErrors() {
  ["nameError", "emailError", "passwordError", "confirmError"].forEach(id => $(id).textContent = "");
  ["fullName", "email", "password", "confirmPassword"].forEach(id => $(id).classList.remove("invalid"));
}
function validate() {
  clearErrors();
  let valid = true;
  const name = $("fullName").value.trim();
  const email = $("email").value.trim();
  const password = $("password").value;
  const confirm = $("confirmPassword").value;
  if (mode === "signup" && name.length < 2) {
    $("nameError").textContent = "Please enter your full name."; valid = false;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    $("emailError").textContent = "Enter a valid email address."; valid = false;
  }
  if (password.length < 6) {
    $("passwordError").textContent = "Password must be at least 6 characters."; valid = false;
  }
  if (mode === "signup" && password !== confirm) {
    $("confirmError").textContent = "Passwords do not match."; valid = false;
  }
  return valid;
}
function friendlyError(error) {
  const messages = {
    "auth/email-already-in-use": "An account already exists with this email. Try signing in.",
    "auth/invalid-email": "Please enter a valid email address.",
    "auth/weak-password": "Choose a stronger password with at least 6 characters.",
    "auth/user-not-found": "No account was found with this email.",
    "auth/wrong-password": "Incorrect email or password.",
    "auth/invalid-credential": "Incorrect email or password.",
    "auth/too-many-requests": "Too many attempts. Please wait and try again.",
    "auth/network-request-failed": "Network error. Check your internet connection.",
    "auth/operation-not-allowed": "Email/password sign-in is not enabled in Firebase Authentication."
  };
  return messages[error.code] || error.message || "Something went wrong. Please try again.";
}
function setLoading(loading) {
  submitButton.disabled = loading;
  submitText.textContent = loading ? "Please wait..." : (mode === "signup" ? "Create account" : "Sign in");
}
function showAuthenticated(user) {
  form.hidden = true;
  $("formHeading").hidden = true;
  $("formKicker").hidden = true;
  document.querySelector(".tabs").hidden = true;
  $("switchCopy").hidden = true;
  successState.hidden = false;
  $("successTitle").textContent = mode === "signup" ? "Account created!" : "You're signed in.";
  $("successMessage").textContent = `Signed in as ${user.email}. Your profile is saved in Firebase.`;
}
function showAuthForm() {
  form.hidden = false;
  $("formHeading").hidden = false;
  $("formKicker").hidden = false;
  document.querySelector(".tabs").hidden = false;
  $("switchCopy").hidden = false;
  successState.hidden = true;
}

signInTab.addEventListener("click", () => setMode("signin"));
signUpTab.addEventListener("click", () => setMode("signup"));
$("switchMode").addEventListener("click", () => setMode("signup"));
$("togglePassword").addEventListener("click", () => {
  const input = $("password");
  const show = input.type === "password";
  input.type = show ? "text" : "password";
  $("togglePassword").textContent = show ? "Hide" : "Show";
  $("togglePassword").setAttribute("aria-label", show ? "Hide password" : "Show password");
});

$("forgotPassword").addEventListener("click", async () => {
  clearNotice();
  const email = $("email").value.trim();
  if (!email) return showNotice("Enter your email address first, then select Forgot password.");
  try {
    await sendPasswordResetEmail(auth, email);
    showNotice("Password reset email sent. Check your inbox.", "success");
  } catch (error) {
    showNotice(friendlyError(error));
  }
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearNotice();
  if (!validate()) return;
  setLoading(true);
  try {
    const email = $("email").value.trim();
    const password = $("password").value;
    if (mode === "signup") {
      const fullName = $("fullName").value.trim();
      const credential = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(credential.user, { displayName: fullName });
      // Store profile data only. Never store the user's password in Firestore.
      await setDoc(doc(db, "users", credential.user.uid), {
        uid: credential.user.uid,
        fullName,
        email,
        createdAt: serverTimestamp()
      });
      showNotice("Your account was created successfully.", "success");
      showAuthenticated(credential.user);
    } else {
      const credential = await signInWithEmailAndPassword(auth, email, password);
      showAuthenticated(credential.user);
    }
  } catch (error) {
    showNotice(friendlyError(error));
  } finally {
    setLoading(false);
  }
});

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

// Restore the signed-in state after a page refresh.
let initialAuthCheck = true;
onAuthStateChanged(auth, (user) => {
  if (!initialAuthCheck) return;
  initialAuthCheck = false;
  if (user) showAuthenticated(user);
  else showAuthForm();
});
