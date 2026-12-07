// Importar Firebase
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.17.1/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.17.1/firebase-firestore.js";
// Configuración del proyecto
const firebaseConfig = {
  apiKey: "AIzaSyBFpHDfV5hdG6dIFbsfGBCxKihKWkclL4I",
  authDomain: "psicoconecta-c6b63.firebaseapp.com",
  projectId: "psicoconecta-c6b63",
  storageBucket: "psicoconecta-c6b63.firebasestorage.app",
  messagingSenderId: "1061024257226",
  appId: "1:1061024257226:web:f8c9aba35b4e12a9571033"
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
// Exportar la aplicación
export { app, db };