import { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/auth')
      .then((response) => response.json())
      .then((data) => {
        setAuthenticated(data.authenticated);
      })
      .catch(() => {
        setError('Unable to connect to the server.');
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const login = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          username,
          password
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      setAuthenticated(true);
      setPassword('');
    } catch (err) {
      setError(err.message);
    }
  };

  const logout = async () => {
    try {
      const response = await fetch('/api/logout', {
        method: 'POST'
      });

      if (!response.ok) {
        throw new Error('Unable to log out.');
      }

      setAuthenticated(false);
      setUsername('');
      setPassword('');
      setError('');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="soccer-app">
      <header>
        <h1>Golden Nighthawk Soccer Manager</h1>
        <p>Manage Players and Teams</p>

        <nav>
          <a href="https://gedeonndjibu.github.io/web215/">
            Back to WEB215
          </a>
        </nav>
      </header>

      <main>
        {loading ? (
          <p>Loading...</p>
        ) : authenticated ? (
          <section className="dashboard">
            <h2>Dashboard</h2>

            <p>You're Logged In!</p>

            <p>
              Welcome to Golden Nighthawk Soccer Manager.
            </p>

            <h3>Player Management</h3>
            <p>Coming soon.</p>

            <h3>Team Management</h3>
            <p>Coming soon.</p>

            <button onClick={logout}>
              Log Out
            </button>
          </section>
        ) : (
          <section className="login-card">
            <h2>Login</h2>

            <p>Please log in to access the application.</p>

            <form onSubmit={login}>
              <label htmlFor="username">
                Username
              </label>

              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) =>
                  setUsername(e.target.value)
                }
                autoComplete="username"
                required
              />

              <label htmlFor="password">
                Password
              </label>

              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) =>
                  setPassword(e.target.value)
                }
                autoComplete="current-password"
                required
              />

              <button type="submit">
                Log In
              </button>
            </form>
          </section>
        )}

        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
      </main>

      <footer>
        <p>Designed by Golden Nighthawk Designs</p>
        <p>
          <em>Soaring Toward Excellence</em>
        </p>
      </footer>
    </div>
  );
}

export default App;
