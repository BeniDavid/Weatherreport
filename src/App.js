import React, {useState} from 'react';
import './App.css';

function App() {
  const [city, setCity] = useState('');
  const [report, setReport] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const apiKey = process.env.REACT_APP_OPENWEATHER_KEY || '';
  console.log('Client sees REACT_APP_OPENWEATHER_KEY:', Boolean(apiKey), 'length:', apiKey.length);

  async function getReport() {
    if (!city) return;
    if (!apiKey) {
      setError('Missing API key. Create a .env file with REACT_APP_OPENWEATHER_KEY and restart the dev server.');
      return;
    }
    setLoading(true);
    setError(null);
    setReport(null);
    try {
      const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
        city,
      )}&appid=${apiKey}`;
      console.log('Fetching weather URL:', url);
      const res = await fetch(url);
      let dataText = null;
      try {
        dataText = await res.text();
      } catch (e) {
        dataText = null;
      }
      console.log('OpenWeather raw response:', dataText);
      if (!res.ok) {
        let parsed = null;
        try {
          parsed = JSON.parse(dataText);
        } catch (e) {
          parsed = null;
        }
        const msg = (parsed && parsed.message) || dataText || res.statusText;
        throw new Error(`API ${res.status}: ${msg}`);
      }
      const data = JSON.parse(dataText || '{}');
      const weatherMain = data.weather && data.weather[0] && data.weather[0].main;
      const description = data.weather && data.weather[0] && data.weather[0].description;
      const kelvin = data.main && data.main.temp;
      const celsius = typeof kelvin === 'number' ? (kelvin - 273.15).toFixed(1) : null;
      setReport({weather: weatherMain || '-', temperature: celsius ? `${celsius} °C` : '-', description: description || '-'});
    } catch (err) {
      console.error('Weather fetch error:', err);
      setError(err.message || 'Could not fetch weather. Please check the city name.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="App" style={{padding: 24, fontFamily: 'sans-serif'}}>
      <h1>Weather Report</h1>
      <p>I can give you weather report of your city!</p>

      <div style={{display: 'flex', gap: 8, marginBottom: 12}}>
        <input
          aria-label="city-input"
          placeholder="Enter city"
          value={city}
          onChange={e => setCity(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter') getReport();
          }}
          style={{padding: 8, flex: 1}}
        />
        <button onClick={getReport} style={{padding: '8px 12px'}}>Get report</button>
      </div>

      {loading && <div>Loading...</div>}
      {error && <div style={{color: 'red'}}>{error}</div>}

      {report && (
        <ul style={{listStyle: 'none', padding: 0}}>
          <li>
            <strong>Weather:</strong> {report.weather}
          </li>
          <li>
            <strong>Temperature:</strong> {report.temperature}
          </li>
          <li>
            <strong>Description:</strong> {report.description}
          </li>
        </ul>
      )}
    </div>
  );
}

export default App;
