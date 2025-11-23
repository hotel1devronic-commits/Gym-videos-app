import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { google } from 'googleapis';

function initAdmin() {
  if (getApps().length === 0) {
    const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT || '{}');
    initializeApp({
      credential: cert(serviceAccount)
    });
  }
  return getFirestore();
}

export default async function handler(req, res) {
  if (req.method !== 'POST') { // Changed to POST to be safe, though GET could work
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const db = initAdmin();
    
    // 14 GB limit
    const limit = 15032385536; 
    
    const snapshot = await db.collection("drive_accounts")
      .where("isActive", "==", true)
      .where("usageBytes", "<", limit)
      .limit(1)
      .get();

    if (snapshot.empty) {
      return res.status(503).json({ error: "No available Drive accounts with free space." });
    }

    const accountDoc = snapshot.docs[0];
    const account = accountDoc.data();
    const accountId = accountDoc.id;

    const oauth2Client = new google.auth.OAuth2(
      account.clientId,
      account.clientSecret,
      "http://localhost:3000"
    );

    oauth2Client.setCredentials({
      refresh_token: account.refreshToken
    });

    const { token } = await oauth2Client.getAccessToken();

    if (!token) {
        return res.status(500).json({ error: "Failed to refresh access token." });
    }

    return res.status(200).json({ 
      accessToken: token, 
      driveAccountId: accountId 
    });

  } catch (error) {
    console.error("Error getting access token:", error);
    return res.status(500).json({ error: 'Internal Server Error', details: error.message });
  }
}
