import { initializeApp } from "https://www.gstatic.com/firebasejs/12.2.1/firebase-app.js";
import {getAuth, onAuthStateChanged, signOut} from "https://www.gstatic.com/firebasejs/12.2.1/firebase-auth.js";
import { getFirestore, getDoc, doc } from "https://www.gstatic.com/firebasejs/12.2.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyB4Ry5uBQBlw7JxWQ7nMVwB1QCor0MMCBY",
  authDomain: "fit-flow-80f47.firebaseapp.com",
  projectId: "fit-flow-80f47",
  storageBucket: "fit-flow-80f47.firebasestorage.app",
  messagingSenderId: "287493119087",
  appId: "1:287493119087:web:0c4b47aa5ff7de4bcf019a"
};
 
// Initialize Firebase
const app = initializeApp(firebaseConfig);

const auth = getAuth();
const db = getFirestore();

onAuthStateChanged(auth, (user) => {
  const loggedInUserId = localStorage.getItem('loggedInUserId');
  if (loggedInUserId) {
    console.log(user);
    // Changed from "users" to "members" collection
    const docRef = doc(db, "members", loggedInUserId);
    getDoc(docRef)
    .then((docSnap) => {
      if (docSnap.exists()) {
        const userData = docSnap.data();
        document.getElementById('loggedUserFName').innerText = userData.firstName;
        document.getElementById('loggedUserEmail').innerText = userData.email;
        document.getElementById('loggedUserLName').innerText = userData.lastName;
        // Updated field name from phoneNumber to phone
        const phoneElement = document.getElementById('loggedUserPhone');
        if (phoneElement) {
          phoneElement.innerText = userData.phone || 'Not provided';
        }
      }
      else {
        console.log("No member document found matching id");
      }
    })
    .catch((error) => {
      console.log("Error getting member document:", error);
    })
  }
  else {
    console.log("User Id not Found in Local storage");
  }
})

const logoutButton = document.getElementById('logout');

logoutButton.addEventListener('click', () => {
  localStorage.removeItem('loggedInUserId');
  signOut(auth)
  .then(() => {
    window.location.href = 'index.html';
  })
  .catch((error) => {
    console.error('Error Signing out:', error);
  })
})