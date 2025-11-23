

// We no longer use gapi.auth2 for user sign-in.
// We only use the token from the backend to upload.

export const uploadVideoToDrive = async (file, name, description) => {
  try {
    // 1. Get Access Token from Backend (Vercel API)
    const tokenResponse = await fetch('/api/getDriveAccessToken', {
        method: 'POST',
    });
    
    if (!tokenResponse.ok) {
        const errorText = await tokenResponse.text();
        console.error(`Backend Error (${tokenResponse.status}):`, errorText);
        throw new Error(`Failed to get access token: ${tokenResponse.status} ${tokenResponse.statusText}`);
    }
    
    const { accessToken, driveAccountId } = await tokenResponse.json();

    // 2. Prepare Metadata
    const metadata = {
      name: name,
      description: description,
      mimeType: file.type,
    };

    const form = new FormData();
    form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
    form.append('file', file);

    // 3. Upload to Google Drive
    const response = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,webContentLink,webViewLink', {
      method: 'POST',
      headers: new Headers({ 'Authorization': 'Bearer ' + accessToken }),
      body: form,
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Upload failed: ${errorText}`);
    }

    const driveFile = await response.json();

    // 4. Update Usage Stats in Backend (Vercel API)
    fetch('/api/updateAccountUsage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
            driveAccountId: driveAccountId, 
            bytesUploaded: file.size 
        })
    }).catch(console.error);

    // 5. Set Public Permissions (Using the same token)
    await setFilePublic(driveFile.id, accessToken);

    return driveFile;

  } catch (error) {
    console.error("Upload Error:", error);
    throw error;
  }
};

const setFilePublic = async (fileId, accessToken) => {
    await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}/permissions`, {
        method: 'POST',
        headers: {
            'Authorization': 'Bearer ' + accessToken,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            role: 'reader',
            type: 'anyone',
        })
    });
};

export const deleteVideoFromDrive = async (fileId) => {
    // For deletion, we also need a token. 
    // Ideally, we should store which account uploaded the video to delete it with the correct token.
    // For now, we might need a backend function for deletion to find the right account.
    // OR: We just request a token (any token might not work if it's a different account).
    
    // TODO: Implement secure deletion via backend function `deleteDriveFile`.
    console.warn("Client-side deletion is temporarily disabled in Backend Strategy. Implement `deleteDriveFile` cloud function.");
};
