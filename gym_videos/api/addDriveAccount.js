import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

// Helper to initialize Firebase Admin
// User must set FIREBASE_SERVICE_ACCOUNT env var with the JSON content of their service account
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
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const db = initAdmin();
    const { email, refreshToken, clientId, clientSecret } = req.body;

    if (!email || !refreshToken || !clientId || !clientSecret) {
      return res.status(400).json({ error: 'Missing credentials' });
    }

    await db.collection("drive_accounts").add({
      email,
      refreshToken,
      clientId,
      clientSecret,
      usageBytes: 0,
      isActive: true,
      createdAt: new Date(),
    });

    return res.status(200).json({ success: true, message: `Account ${email} added successfully.` });
  } catch (error) {
    console.error("Error adding account:", error);
    return res.status(500).json({ error: 'Internal Server Error', details: error.message });
  }
}
