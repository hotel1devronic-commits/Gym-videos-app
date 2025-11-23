import React, { useState } from 'react';

const AdminPanel = () => {
  const [email, setEmail] = useState('');
  const [refreshToken, setRefreshToken] = useState('');
  const [clientId, setClientId] = useState('');
  const [clientSecret, setClientSecret] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const response = await fetch('/api/addDriveAccount', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            email,
            refreshToken,
            clientId,
            clientSecret
        })
      });

      const result = await response.json();
      
      if (!response.ok) {
          throw new Error(result.error || 'Failed to add account');
      }
      
      setMessage(result.message);
      // Clear form
      setEmail('');
      setRefreshToken('');
      setClientId('');
      setClientSecret('');
    } catch (error) {
      console.error("Error adding account:", error);
      setMessage(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-panel-container">
      <h2>Add Google Drive Account</h2>
      <p className="info-text">Add a new Drive account to the pool. The system will automatically use accounts with available storage.</p>
      
      {message && <p className="status-message">{message}</p>}
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Account Email:</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="e.g., gymvideos@gmail.com"
            required
          />
        </div>
        <div className="form-group">
          <label>Refresh Token:</label>
          <input
            type="text"
            value={refreshToken}
            onChange={(e) => setRefreshToken(e.target.value)}
            placeholder="Paste Refresh Token here"
            required
          />
        </div>
        <div className="form-group">
          <label>Client ID:</label>
          <input
            type="text"
            value={clientId}
            onChange={(e) => setClientId(e.target.value)}
            required
          />
        </div>
        <div className="form-group">
          <label>Client Secret:</label>
          <input
            type="text"
            value={clientSecret}
            onChange={(e) => setClientSecret(e.target.value)}
            required
          />
        </div>
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? 'Adding...' : 'Add Account'}
        </button>
      </form>
    </div>
  );
};

export default AdminPanel;
