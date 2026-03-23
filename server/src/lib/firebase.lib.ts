import admin from "firebase-admin";
import { env } from "./env.lib";

const firebase = admin.initializeApp({
  credential: admin.credential.cert({
    projectId: env.FIREBASE_PROJECT_ID,
    privateKey: env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n"),
    clientEmail: env.FIREBASE_CLIENT_EMAIL,
  }),
  projectId: env.FIREBASE_PROJECT_ID,
});

export default firebase;
