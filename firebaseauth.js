// Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.2.1/firebase-app.js";
import {getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword} from "https://www.gstatic.com/firebasejs/12.2.1/firebase-auth.js";
import { getFirestore, setDoc, doc, serverTimestamp } from "https://www.gstatic.com/firebasejs/12.2.1/firebase-firestore.js";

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

// Generate Member ID function
function generateMemberId(userId) {
  const year = new Date().getFullYear();
  const shortId = userId.substring(0, 6).toUpperCase();
  return `FF${year}${shortId}`;
}

function showMessage(message, divId) {
  var messageDiv = document.getElementById(divId);
  messageDiv.style.display = "block";
  messageDiv.innerHTML = message;
  messageDiv.style.opacity = 1;
  setTimeout(function() {
      messageDiv.style.opacity = 0;
  }, 5000);
}

// Sign Up Event Listener
const signUp = document.getElementById('submitSignUp');
signUp.addEventListener('click', (event) => {
  event.preventDefault();
  const email = document.getElementById('rEmail').value;
  const password = document.getElementById('rPassword').value;
  const firstName = document.getElementById('fName').value;
  const lastName = document.getElementById('lName').value;
  const phoneNumber = document.getElementById('rPhone').value;

  const auth = getAuth();
  const db = getFirestore();

  // Basic phone number validation
  if (!phoneNumber || phoneNumber.trim() === '') {
    showMessage('Please enter a valid phone number', 'signUpMessage');
    return;
  }

  createUserWithEmailAndPassword(auth, email, password)
  .then((userCredential) => {
      const user = userCredential.user;
      
      // Generate member ID using the user's UID
      const memberId = generateMemberId(user.uid);
      
      // Create join date as 30 days from now (default membership end date)
      const joinDate = new Date();
      const membershipEndDate = new Date();
      membershipEndDate.setMonth(membershipEndDate.getMonth() + 1); // Default 1 month membership
      
      const memberData = {
          email: email,
          firstName: firstName,
          lastName: lastName,
          phone: phoneNumber,
          memberId: memberId, // Store the generated member ID
          role: "member", // Add role identifier
          joinDate: joinDate,
          
          // Default membership details (will be updated in membership-details.html)
          membership: "Basic", // Default membership
          membershipType: "Monthly", // Default type
          membershipDuration: 1, // Default 1 month
          membershipPrice: 1500, // Default price
          membershipEndDate: membershipEndDate,
          membershipStatus: "Pending", // Default status until payment is made
          
          // Payment related fields (defaults)
          paymentStatus: "pending", // Default pending until user completes payment
          paymentType: "full", // Default to full payment
          paymentMethod: "", // To be filled in membership details
          amountPaid: 0, // To be updated when payment is made
          lastPayment: null, // Will be set when first payment is made
          
          // Installment fields (null by default)
          nextInstallmentDate: null,
          installmentCount: null,
          installmentAmount: null,
          remainingBalance: null,
          totalInstallments: null,
          paidInstallments: 0,
          
          // User activity tracking
          currentStreak: 0,
          totalWorkouts: 0,
          
          // Profile completion tracking
          profileCompleted: false, // Track if user completed membership details
          
          // Preferences (to be filled in membership details)
          workoutTime: "",
          fitnessGoal: "",
          experienceLevel: "",
          
          // Additional notes
          additionalNotes: "",
          
          // Timestamps
          createdAt: serverTimestamp(),
          membershipUpdatedAt: null, // Will be set when membership details are completed
          updatedAt: serverTimestamp()
      };
      
      showMessage('Account Created Successfully! Welcome to FitFlow!', 'signUpMessage');
      
      // Store in 'members' collection
      const docRef = doc(db, 'members', user.uid);
      setDoc(docRef, memberData)
      .then(() => {
          // Store user ID for session management
          localStorage.setItem('loggedInUserId', user.uid);
          // Mark as new user registration
          sessionStorage.setItem('newUserRegistration', 'true');
          // Redirect to welcome page after successful registration
          setTimeout(() => {
              window.location.href = "welcome.html";
          }, 2000);
      })
      .catch((error) => {
          console.error("Error writing document", error);
          showMessage('Error saving user data. Please try again.', 'signUpMessage');
      });
  })
  .catch((error) => {
      const errorCode = error.code;
      if(errorCode === 'auth/email-already-in-use') {
          showMessage('Email already exists!', 'signUpMessage');
      }
      else if(errorCode === 'auth/weak-password') {
          showMessage('Password should be at least 6 characters', 'signUpMessage');
      }
      else if(errorCode === 'auth/invalid-email') {
          showMessage('Please enter a valid email address', 'signUpMessage');
      }
      else {
          showMessage('Unable to create account: ' + error.message, 'signUpMessage');
      }
  });
});

// Sign In Event Listener
const signIn = document.getElementById('submitSignIn');
signIn.addEventListener('click', (event) => {
    event.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const auth = getAuth();
    
    signInWithEmailAndPassword(auth, email, password)
    .then((userCredential) => {
        showMessage('Signed In Successfully! Redirecting...', 'signInMessage');
        const user = userCredential.user;
        localStorage.setItem('loggedInUserId', user.uid);
        
        // Redirect to dashboard after successful login (existing users)
        setTimeout(() => {
            window.location.href = "dashboard.html";
        }, 1500);
    })
    .catch((error) => {
        const errorCode = error.code;
        if(errorCode === 'auth/invalid-credential' || errorCode === 'auth/wrong-password' || errorCode === 'auth/user-not-found') {
            showMessage('Incorrect Email or Password', 'signInMessage');
        }
        else if(errorCode === 'auth/invalid-email') {
            showMessage('Invalid email format', 'signInMessage');
        }
        else if(errorCode === 'auth/too-many-requests') {
            showMessage('Too many failed attempts. Please try again later.', 'signInMessage');
        }
        else {
            showMessage('Error signing in. Please try again.', 'signInMessage');
        }
    });
});