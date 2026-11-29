
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDeJVvkTB1i_2Uk8LEDtndjpYG-IHhNiC8",
  authDomain: "inventario-759ad.firebaseapp.com",
  projectId: "inventario-759ad",
  storageBucket: "inventario-759ad.firebasestorage.app",
  messagingSenderId: "988899126203",
  appId: "1:988899126203:web:b73f4fe7cb52135e5bf29e"
};


export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
