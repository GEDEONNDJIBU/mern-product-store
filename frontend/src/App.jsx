
import { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [players, setPlayers] = useState([]);
  const [playersLoading, setPlayersLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState('');

  const [name, setName] = useState('');
  const [position, setPosition] = useState('');
  const [number, setNumber] = useState('');
  const [team, setTeam] = useState('');

  // Check authentication
  useEffect(() => {
    fetch('/api/auth')
      .then(response => response.json())
      .then(data => {
        setAuthenticated(data.authenticated);
      })
      .catch(() => {
        setError('Unable to connect to the server.');
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  // Retrieve players
  useEffect(() => {
    if (!authenticated) {
      return;
    }

    let active = true;
    setPlayersLoading(true);

    fetch('/api/players')
      .then(async response => {
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error('Unable to retrieve players.');
        }

        if (active) {
          setPlayers(data.data);
        }
      })
      .catch(err => {
        if (active) {
          setError(err.message);
        }
      })
      .finally(() => {
        if (active) {
          setPlayersLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [authenticated]);

  // Reset player form
  const resetForm = () => {
    setName('');
    setPosition('');
    setNumber('');
    setTeam('');
    setEditingId(null);
  };

  // Create or update a player
  const savePlayer = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!name.trim() || !team.trim()) {
      setError('Player name and team are required.');
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(
        editingId
          ? `/api/players/${editingId}`
          : '/api/players',
        {
          method: editingId ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            name: name.trim(),
            position,
            number: Number(number),
            team: team.trim()
          })
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || 'Unable to save player.'
        );
      }

      if (editingId) {
        setPlayers(previousPlayers =>
          previousPlayers.map(player =>
            player._id === editingId
              ? data.data
              : player
          )
        );

        setSuccess('Player updated successfully!');
      } else {
        setPlayers(previousPlayers => [
          ...previousPlayers,
          data.data
        ]);

        setSuccess('Player added successfully!');
      }

      resetForm();
      setSearch('');

    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Populate the form for editing
  const editPlayer = (player) => {
    setEditingId(player._id);
    setName(player.name);
    setPosition(player.position);
    setNumber(player.number);
    setTeam(player.team);
    setError('');
    setSuccess('');

    document.getElementById('playerName')?.focus();

    document.getElementById('playerForm')
      ?.scrollIntoView({ behavior: 'smooth' });
  };

  // Delete a player
  const deletePlayer = async (id) => {
    if (!window.confirm(
      'Are you sure you want to delete this player?'
    )) {
      return;
    }

    setError('');
    setSuccess('');
    setSaving(true);

    try {
      const response = await fetch(
        `/api/players/${id}`,
        {
          method: 'DELETE'
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || 'Unable to delete player.'
        );
      }

      setPlayers(previousPlayers =>
        previousPlayers.filter(
          player => player._id !== id
        )
      );

      if (editingId === id) {
        resetForm();
      }

      setSuccess('Player deleted successfully!');

    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Login
  const login = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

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
      setSuccess('Login successful!');

    } catch (err) {
      setError(err.message);
    }
  };

  // Logout
  const logout = async () => {
    setError('');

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
      setPlayers([]);
      setSearch('');
      setSuccess('You have successfully logged out.');
      resetForm();

    } catch (err) {
      setError(err.message);
    }
  };

  // Search players
  const filteredPlayers = players.filter(player =>
    [
      player.name,
      player.position,
      player.number,
      player.team
    ].some(value =>
      String(value ?? '')
        .toLowerCase()
        .includes(search.trim().toLowerCase())
    )
  );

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
              Manage your soccer players below.
            </p>

            <div className="dashboard-summary">
              <h3>Total Players</h3>
              <p>{players.length}</p>
            </div>

            <h3>
              {editingId
                ? 'Edit Player'
                : 'Add a New Player'}
            </h3>

            <form
              id="playerForm"
              className="player-form"
              onSubmit={savePlayer}
            >
              <label htmlFor="playerName">
                Player Name
              </label>

              <input
                id="playerName"
                type="text"
                placeholder="Enter player name"
                value={name}
                onChange={e => setName(e.target.value)}
                disabled={saving}
                required
              />

              <label htmlFor="position">
                Position
              </label>

              <select
                id="position"
                value={position}
                onChange={e => setPosition(e.target.value)}
                disabled={saving}
                required
              >
                <option value="">Select Position</option>
                <option value="Goalkeeper">Goalkeeper</option>
                <option value="Defender">Defender</option>
                <option value="Midfielder">Midfielder</option>
                <option value="Winger">Winger</option>
                <option value="Striker">Striker</option>
              </select>

              <label htmlFor="number">
                Jersey Number
              </label>

              <input
                id="number"
                type="number"
                placeholder="Enter jersey number"
                value={number}
                onChange={e => setNumber(e.target.value)}
                min="1"
                max="99"
                step="1"
                disabled={saving}
                required
              />

              <label htmlFor="team">
                Team
              </label>

              <input
                id="team"
                type="text"
                placeholder="Enter team name"
                value={team}
                onChange={e => setTeam(e.target.value)}
                disabled={saving}
                required
              />

              <button
                type="submit"
                disabled={saving || playersLoading}
              >
                {saving
                  ? 'Processing...'
                  : editingId
                    ? 'Save Changes'
                    : 'Add Player'}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="cancel-button"
                  onClick={resetForm}
                  disabled={saving}
                >
                  Cancel
                </button>
              )}
            </form>

            {success && (
              <p className="success" role="status">
                {success}
              </p>
            )}

            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}

            <h3>Player Management</h3>

            <div className="player-search">
              <label htmlFor="search">
                Search Players
              </label>

              <input
                id="search"
                type="search"
                placeholder="Search by name, position, number or team"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                >
                  Clear Search
                </button>
              )}

              <p aria-live="polite">
                Showing {filteredPlayers.length} of{' '}
                {players.length} players
              </p>
            </div>

            {playersLoading ? (
              <p>Loading players...</p>
            ) : filteredPlayers.length === 0 ? (
              <p>
                {players.length === 0
                  ? 'No players available.'
                  : 'No matching players found.'}
              </p>
            ) : (
              <div className="table-container">
                <table className="players-table">
                  <thead>
                    <tr>
                      <th scope="col">Player Name</th>
                      <th scope="col">Position</th>
                      <th scope="col">Number</th>
                      <th scope="col">Team</th>
                      <th scope="col">Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredPlayers.map(player => (
                      <tr key={player._id}>
                        <td>{player.name}</td>
                        <td>{player.position}</td>
                        <td>{player.number}</td>
                        <td>{player.team}</td>

                        <td>
                          <div className="action-buttons">
                            <button
                              className="edit-button"
                              onClick={() => editPlayer(player)}
                              disabled={saving}
                              aria-label={`Edit ${player.name}`}
                            >
                              Edit
                            </button>

                            <button
                              className="delete-button"
                              onClick={() =>
                                deletePlayer(player._id)
                              }
                              disabled={saving}
                              aria-label={`Delete ${player.name}`}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <p>Total Players: {players.length}</p>

            <button
              onClick={logout}
              disabled={saving}
            >
              Log Out
            </button>
          </section>
        ) : (
          <section className="login-card">
            <h2>Login</h2>

            <p>Please log in to access the application.</p>

            {success && (
              <p className="success" role="status">
                {success}
              </p>
            )}

            <form onSubmit={login}>
              <label htmlFor="username">
                Username
              </label>

              <input
                id="username"
                type="text"
                value={username}
                onChange={e =>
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
                onChange={e =>
                  setPassword(e.target.value)
                }
                autoComplete="current-password"
                required
              />

              <button type="submit">
                Log In
              </button>
            </form>

            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}
          </section>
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

