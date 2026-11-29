import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getStorage, ref, getDownloadURL } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-storage.js";

const firebaseConfig = {
  apiKey: "AIzaSyAmQNqaR7_HfbfPebpdquR5w6MXA0YzzDk",
  authDomain: "info3171-dashboard.firebaseapp.com",
  projectId: "info3171-dashboard",
  storageBucket: "info3171-dashboard.firebasestorage.app",
  messagingSenderId: "344291468935",
  appId: "1:344291468935:web:5ef706abdab6737f8bba22"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const storage = getStorage(app);

// //CSV Files in Storage
// //Average Monthly Views
// const avgMontlyViewsFileRef = ref(storage, 'avg_view_every_month.csv');
// export const avgMonthlyViewsURL = getDownloadURL(avgMontlyViewsFileRef);

// //Top 100 YouTubers
// const top100YoutubersFileRef = ref(storage, 'top_100_youtubers.csv');
// export const top100YoutubersURL = getDownloadURL(top100YoutubersFileRef);


//CSV Files in Storage
//Average Monthly Views
export const avgMontlyViewsFileRef = ref(storage, 'avg_view_every_month.csv');
// export const avgMonthlyViewsURL = getDownloadURL(avgMontlyViewsFileRef);

//Top 100 YouTubers
export const top100YoutubersFileRef = ref(storage, 'top_100_youtubers.csv');
// export const top100YoutubersURL = getDownloadURL(top100YoutubersFileRef);


