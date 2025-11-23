import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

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
    const { driveAccountId, bytesUploaded } = req.body;
    
    if (!driveAccountId || !bytesUploaded) {
        return res.status(400).json({ error: "Missing parameters" });
    }

    const docRef = db.collection("drive_accounts").doc(driveAccountId);
    
    await db.runTransaction(async (t) => {
        const doc = await t.get(docRef);
        if (!doc.exists) return;
        
        const newUsage = (doc.data().usageBytes || 0) + Number(bytesUploaded);
        t.update(docRef, { usageBytes: newUsage });
    });
    
    return res.status(200).json({ success: true });
  } catch (error) {
    console.error("Error updating usage:", error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}
