importScripts("https://www.gstatic.com/firebasejs/10.7.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.7.0/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyC0l9QoDRFG6Vd0EaWbjjGrcRKrkPDD5P0",
  authDomain: "breaking-bugs.firebaseapp.com",
  projectId: "breaking-bugs",
  messagingSenderId: "513709456133",
  appId: "1:513709456133:web:f8bf5866016947419dd56c"
});

const messaging = firebase.messaging();