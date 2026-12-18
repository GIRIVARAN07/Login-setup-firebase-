# Orange Auth — Firebase Login & Signup

A responsive email/password authentication interface built with plain HTML, CSS and JavaScript, Firebase Authentication, and Cloud Firestore.

## Included
- Sign up with full name, email and password
- Sign in with email and password
- Password reset email
- Client-side form validation
- Firebase Authentication
- Firestore profile document at `users/{uid}`
- User-scoped Firestore security rules
- Responsive white and orange interface

## 1. Create a Firebase project
1. Open https://console.firebase.google.com/
2. Select **Add project** and follow the setup steps.
3. In the project overview, select **Add app** and choose the Web (`</>`) app.
4. Register the app and copy the Firebase configuration object.
5. Open `app.js` and replace the placeholder values in `firebaseConfig` with your actual values.

Do not publish your Firebase config with placeholder values. The Firebase web config identifies your project; it is not a substitute for security rules.

## 2. Enable email/password authentication
1. In Firebase Console, open **Build → Authentication**.
2. Select **Get started** if prompted.
3. Open **Sign-in method**.
4. Select **Email/Password**, enable it, and save.

## 3. Create the Firestore database
1. Open **Build → Firestore Database**.
2. Select **Create database**.
3. Choose a location suitable for your users.
4. Create the database.
5. Open the **Rules** tab.
6. Replace the rules with the contents of `firestore.rules`.
7. Select **Publish**.

The app stores profile information in `users/{uid}`. Firebase Authentication handles passwords; this project never writes passwords to Firestore.

## 4. Run the project locally
Because this project uses JavaScript modules, run it through a local web server rather than opening `index.html` directly.

### Option A — VS Code Live Server
1. Open this project folder in VS Code.
2. Install the **Live Server** extension.
3. Right-click `index.html`.
4. Select **Open with Live Server**.

### Option B — Python local server
If Python is installed, open a terminal in the project folder and run:

```bash
python -m http.server 5500
```

Then open http://localhost:5500 in your browser.

## 5. Test
1. Open the page and choose **Create account**.
2. Enter a name, email and password (at least 6 characters).
3. Submit. The user should appear in Firebase Authentication and a profile document should appear in Firestore under `users/{uid}`.
4. Sign out, then sign in with the same email and password.
5. Test **Forgot password?** with the account email.

## Important production notes
- Never store plain-text passwords in Firestore.
- Keep Firestore rules restrictive. Do not use public read/write rules in production.
- Add your deployed website domain under **Authentication → Settings → Authorized domains** if required.
- Firebase client configuration is intended to be used in browser apps; access control comes from Authentication and Security Rules.
- For production, consider enabling an appropriate password policy, email enumeration protection, and App Check.
- This starter creates the profile after the Auth account. If Firestore profile creation fails, the Auth account may still exist; sign in again and handle/retry profile creation in a production-ready flow.

## Project files
- `index.html` — page structure
- `style.css` — responsive white/orange design
- `app.js` — Firebase Auth and Firestore logic
- `firestore.rules` — user-specific database access rules
