import React, { useEffect, useState } from 'react';
import { db } from '../firebase';
import { collection, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { deleteVideoFromDrive } from '../services/googleDrive';
import QRCodeGenerator from './QRCodeGenerator';

const VideoList = ({ refreshTrigger }) => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedVideoForQR, setSelectedVideoForQR] = useState(null);

  const fetchVideos = async () => {
    setLoading(true);
    try {
      const querySnapshot = await getDocs(collection(db, 'videos'));
      const videoList = querySnapshot.docs.map(doc => ({
        firestoreId: doc.id,
        ...doc.data()
      }));
      setVideos(videoList);
    } catch (error) {
      console.error("Error fetching videos:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVideos();
  }, [refreshTrigger]);

  const handleDelete = async (video) => {
    if (!window.confirm(`Are you sure you want to delete "${video.name}"?`)) return;

    try {
      // 1. Delete from Google Drive
      await deleteVideoFromDrive(video.driveFileId);

      // 2. Delete from Firebase
      await deleteDoc(doc(db, 'videos', video.firestoreId));

      // 3. Refresh List
      fetchVideos();
    } catch (error) {
      console.error("Error deleting video:", error);
      alert("Failed to delete video.");
    }
  };

  const handleGenerateQR = (video) => {
    setSelectedVideoForQR(video);
  };

  return (
    <div className="video-list-container">
      <h2>Uploaded Videos</h2>
      {loading ? (
        <p>Loading videos...</p>
      ) : (
        <div className="video-grid">
          {videos.map((video) => (
            <div key={video.id} className="video-card">
              <h3>{video.name}</h3>
              <p>{video.description}</p>
              <div className="video-actions">
                <a href={video.webViewLink} target="_blank" rel="noopener noreferrer" className="btn-link">View Video</a>
                <button onClick={() => handleGenerateQR(video)} className="btn-secondary">Generate QR</button>
                <button onClick={() => handleDelete(video)} className="btn-danger">Delete</button>
              </div>
              {selectedVideoForQR && selectedVideoForQR.id === video.id && (
                <div className="qr-wrapper">
                  <QRCodeGenerator url={video.webViewLink} filename={video.name} />
                  <button onClick={() => setSelectedVideoForQR(null)} className="btn-close">Close QR</button>
                </div>
              )}
            </div>
          ))}
          {videos.length === 0 && <p>No videos found.</p>}
        </div>
      )}
    </div>
  );
};

export default VideoList;
