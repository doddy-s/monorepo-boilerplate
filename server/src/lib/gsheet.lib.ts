import { google } from "googleapis";
import { env } from "./env.lib";

const credentials = JSON.parse(atob(env.GOOGLE_SA_BASE64));

const auth = new google.auth.GoogleAuth({
  credentials,
  scopes: ["https://www.googleapis.com/auth/spreadsheets"],
});

export const gsheet = google.sheets({ version: "v4", auth });
