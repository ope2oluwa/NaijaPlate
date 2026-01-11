// firebase-config.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
  GoogleAuthProvider,
  signInWithPopup,
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyDpCFufkYFAYICnvTOcy7gARwlrJ53DnJY",
  authDomain: "naijaplate-4bd12.firebaseapp.com",
  projectId: "naijaplate-4bd12",
  storageBucket: "naijaplate-4bd12.firebasestorage.app",
  messagingSenderId: "507765708664",
  appId: "1:507765708664:web:4fe15d82cf97d508945a8d",
  measurementId: "G-BPYKKPQ5RB",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();

// We attach these to the 'window' object so your 'app.js'
// can access them without needing a complex build tool.
window.auth = auth;
window.googleProvider = provider;
window.signUp = createUserWithEmailAndPassword;
window.logIn = signInWithEmailAndPassword;
window.logOut = signOut;
window.onAuthStateChanged = onAuthStateChanged;
window.signInWithGoogle = signInWithPopup;

console.log("Firebase initialized and ready! 🚀");

window.createUserWithEmailAndPassword = createUserWithEmailAndPassword;
window.signInWithEmailAndPassword = signInWithEmailAndPassword;