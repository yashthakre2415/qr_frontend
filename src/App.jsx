
import { useState } from 'react';
import './App.css';

function App() {
  const [originalUrl, setOriginalUrl] = useState('');
  const [shortUrl, setShortUrl] = useState('');
  const [qrCode, setQrCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError('');
    setShortUrl('');
    setQrCode('');

    try {
      const response = await fetch('http://localhost:3000/scan/url', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ originalUrl }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'URL shorten nahi hua');
      }

      setShortUrl(data.shortUrl);

      const qrResponse = await fetch(
        `http://localhost:3000/scan/qr/${data.shortCode}`
      );

      const qrData = await qrResponse.json();

      if (!qrResponse.ok) {
        throw new Error(qrData.message || 'QR code generate nahi hua');
      }

      setQrCode(qrData.qrCode);
    } catch (err) {
      setError(err.message || 'Backend se connection nahi ho paya');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <h1>URL Shortener</h1>
      <p>Apna long URL short karo aur QR code generate karo.</p>

      <form onSubmit={handleSubmit}>
        <input
          type="url"
          placeholder="https://example.com"
          value={originalUrl}
          onChange={(e) => setOriginalUrl(e.target.value)}
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? 'Generating...' : 'Shorten URL'}
        </button>
      </form>

      {error && <p className="error">{error}</p>}

      {shortUrl && (
        <div className="result">
          <h2>Your Short URL</h2>
          <a href={shortUrl} target="_blank" rel="noreferrer">
            {shortUrl}
          </a>

          <h2>Your QR Code</h2>
          {qrCode && <img src={qrCode} alt="Generated QR Code" />}

          <p>QR code scan karke short link open kar sakte ho.</p>
        </div>
      )}
    </div>
  );
}

export default App;
