import React, { useEffect, useState } from 'react';
import { auth } from './firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import UploadForm from './components/UploadForm';
import VideoList from './components/VideoList';
import Login from './components/Login';
import AdminPanel from './components/AdminPanel';
import './App.css';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('upload'); // 'upload' or 'admin'
  const [refreshList, setRefreshList] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleSignOut = () => {
    signOut(auth);
  };

  const handleUploadSuccess = () => {
    setRefreshList(prev => !prev);
  };

  if (loading) {
    return <div className="loading-screen">Loading...</div>;
  }

  if (!user) {
    return (
      <div className="app-container">
        <header className="app-header">
          <h1>Gym Video Admin</h1>
        </header>
        <main className="app-content">
          <Login />
        </main>
      </div>
    );
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Gym Video Admin</h1>
        <div className="header-actions">
          <button 
            onClick={() => setView(view === 'upload' ? 'admin' : 'upload')} 
            className="btn-secondary"
          >
            {view === 'upload' ? 'Manage Drive Accounts' : 'Back to Upload'}
          </button>
          <button onClick={handleSignOut} className="btn-secondary">Sign Out</button>
        </div>
      </header>

      <main className="app-content">
        {view === 'admin' ? (
          <AdminPanel />
        ) : (
          <>
            <section className="upload-section">
              <UploadForm onUploadSuccess={handleUploadSuccess} />
            </section>
            <section className="list-section">
              <VideoList refreshTrigger={refreshList} />
            </section>
          </>
        )}
      </main>
    </div>
  );
}

export default App;
