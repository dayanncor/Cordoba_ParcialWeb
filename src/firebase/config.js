import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// Configuración de Firebase para el proyecto cordobacorralespf
const firebaseConfig = {
  apiKey: "AIzaSyBUO56FmDCoPry35dJ0T3X1iE9SlkgajLk",
  authDomain: "cordobacorralespf.firebaseapp.com",
  projectId: "cordobacorralespf",
  storageBucket: "cordobacorralespf.firebasestorage.app",
  messagingSenderId: "755074371123",
  appId: "1:755074371123:web:ca160fcc0c1e4b95999d46"
};

// Inicializar Firebase y Firestore
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export { db };
