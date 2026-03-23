import { initializeApp } from "firebase/app";
import {
  type Messaging,
  getMessaging,
  getToken,
  onMessage,
} from "firebase/messaging";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);

function initMessaging(): Messaging {
  return getMessaging(app);
}

// get FCM registration token in browser
async function getFCMToken(): Promise<string | undefined> {
  try {
    const vapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY;
    const currentToken = await getToken(initMessaging(), { vapidKey });
    return currentToken || undefined;
  } catch (err) {
    console.error("Gagal memperoleh token FCM", err);
    return undefined;
  }
}

// foreground message listener
function subscribeOnMessage() {
  onMessage(initMessaging(), (payload) => {
    new Notification(payload.notification?.title || "Notifikasi", {
      body: payload.notification?.body,
      icon: payload.notification?.icon,
    });
  });
}

export const firebaseClient = {
  subscribeOnMessage,
  getFCMToken,
};
