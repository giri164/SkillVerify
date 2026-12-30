import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

if (import.meta.env.DEV && window.location.hostname === "127.0.0.1") {
  const localhostUrl = new URL(window.location.href);
  localhostUrl.hostname = "localhost";
  window.location.replace(localhostUrl.toString());
}

const firebaseConfig = {
  apiKey: "AIzaSyDsFdO_vsLHv3BO89Ji_kQUOVuEt8R9g0w",
  authDomain: "skillverfiy.firebaseapp.com",
  projectId: "skillverfiy",
  storageBucket: "skillverfiy.firebasestorage.app",
  messagingSenderId: "580810873867",
  appId: "1:580810873867:web:4bfedf1ec816771814fb0e",
  measurementId: "G-RKWM778FSB"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
