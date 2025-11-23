import React, { useState } from 'react';
import { uploadVideoToDrive } from '../services/googleDrive';
import { db } from '../firebase';
import { collection, addDoc } from 'firebase/firestore';
import { v4 as uuidv4 } from 'uuid';

const UploadForm = ({ onUploadSuccess }) => {
  const [file, setFile] = useState(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file || !name) {
      setError('Please select a file and enter a name.');
      return;
    }

    setUploading(true);
    setError('');

    try {
      // 1. Upload to Google Drive
      const driveFile = await uploadVideoToDrive(file, name, description);
      const fileId = driveFile.id;
      const webViewLink = driveFile.webViewLink; // Link to open in Drive
      const webContentLink = driveFile.webContentLink; // Link to download/stream

      // 2. Set Public Permissions (Handled internally by uploadVideoToDrive)
      // await setFilePublic(fileId);

      // 3. Save Metadata to Firebase
      const videoData = {
        id: uuidv4(),
        name,
        description,
        driveFileId: fileId,
        webViewLink,
        webContentLink,
        createdAt: new Date().toISOString(),
      };

      await addDoc(collection(db, 'videos'), videoData);

      // 4. Reset and Notify
      setFile(null);
      setName('');
      setDescription('');
      if (onUploadSuccess) onUploadSuccess();
      alert('Video uploaded successfully!');

    } catch (err) {
      console.error('Error uploading video:', err);
      setError('Failed to upload video. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="upload-form-container">
      <h2>Upload New Video</h2>
      {error && <p className="error-message">{error}</p>}
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Video Name:</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter video name"
            required
          />
        </div>
        <div className="form-group">
          <label>Description:</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Enter description"
          />
        </div>
        <div className="form-group">
          <label>Video File:</label>
          <input
            type="file"
            accept="video/*"
            onChange={handleFileChange}
            required
          />
        </div>
        <button type="submit" disabled={uploading} className="btn-primary">
          {uploading ? 'Uploading...' : 'Upload Video'}
        </button>
      </form>
    </div>
  );
};

export default UploadForm;
