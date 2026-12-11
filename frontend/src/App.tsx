import { useEffect, useState } from 'react';
import './App.css';

const API_URL = 'http://localhost:5000/api';

type User = {
    id?: string;
    _id?: string;
    name: string;
    email: string;
    role: string;
};

type Incident = {
    _id: string;
    title: string;
    description: string;
    category: string;
    status: string;
    reportedBy: string | { _id: string; name?: string };
    createdAt: string;
};

function App() {
    const [user, setUser] = useState<User | null>(() => {
        const savedUser = localStorage.getItem('user');
        return savedUser ? JSON.parse(savedUser) : null;
    });
    const [token, setToken] = useState(localStorage.getItem('token') || '');
    const [isRegistering, setIsRegistering] = useState(false);
    const [incidents, setIncidents] = useState<Incident[]>([]);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [category, setCategory] = useState('Wi-Fi');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    async function request(endpoint: string, options: RequestInit = {}) {
        const response = await fetch(`${API_URL}${endpoint}`, {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
                ...options.headers
            }
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
            throw new Error(data.message || data.error || 'Something went wrong.');
        }

        return data;
    }

    async function loadIncidents() {
        try {
            const data = await request('/incidents');
            setIncidents(Array.isArray(data) ? data : data.incidents || []);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Could not load incidents.');
        }
    }

    useEffect(() => {
        if (user && token) {
            loadIncidents();
        }
    }, [user, token]);

    async function handleAuth(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError('');
        setLoading(true);

        try {
            const endpoint = isRegistering ? '/auth/register' : '/auth/login';
            const body = isRegistering
                ? { name, email, password }
                : { email, password };

            const data = await request(endpoint, {
                method: 'POST',
                body: JSON.stringify(body)
            });

            if (isRegistering) {
                setMessage('Your account has been created. Please log in.');
                setIsRegistering(false);
                setPassword('');
            } else {
                const loggedInUser = data.user;
                if (!data.token || !loggedInUser) {
                    throw new Error('The server did not return the expected login details.');
                }

                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(loggedInUser));
                setToken(data.token);
                setUser(loggedInUser);
                setPassword('');
                setMessage('');
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Authentication failed.');
        } finally {
            setLoading(false);
        }
    }

    async function handleCreateIncident(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError('');
        setMessage('');

        try {
            await request('/incidents', {
                method: 'POST',
                body: JSON.stringify({ title, description, category })
            });

            setTitle('');
            setDescription('');
            setCategory('Wi-Fi');
            setMessage('Your incident has been submitted successfully.');
            await loadIncidents();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Could not submit incident.');
        }
    }

    async function updateStatus(id: string, status: string) {
        setError('');

        try {
            await request(`/incidents/${id}`, {
                method: 'PUT',
                body: JSON.stringify({ status })
            });
            await loadIncidents();
            setMessage('Incident status updated.');
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Could not update incident.');
        }
    }

    async function deleteIncident(id: string) {
        if (!window.confirm('Are you sure you want to delete this incident?')) {
            return;
        }

        setError('');

        try {
            await request(`/incidents/${id}`, { method: 'DELETE' });
            await loadIncidents();
            setMessage('Incident deleted.');
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Could not delete incident.');
        }
    }

    function logout() {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setToken('');
        setUser(null);
        setIncidents([]);
        setMessage('');
        setError('');
    }

    if (!user) {
        return (
            <main className="auth-page">
                <section className="auth-card">
                    <div className="brand-mark">IT</div>
                    <h1>Campus IT Service Desk</h1>
                    <p className="subtitle">
                        {isRegistering ? 'Create your student account' : 'Sign in to your account'}
                    </p>

                    {error && <div className="alert error">{error}</div>}
                    {message && <div className="alert success">{message}</div>}

                    <form onSubmit={handleAuth}>
                        {isRegistering && (
                            <label>
                                Full name
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(event) => setName(event.target.value)}
                                    placeholder="Enter your name"
                                    required
                                />
                            </label>
                        )}

                        <label>
                            Email address
                            <input
                                type="email"
                                value={email}
                                onChange={(event) => setEmail(event.target.value)}
                                placeholder="Enter your email"
                                required
                            />
                        </label>

                        <label>
                            Password
                            <input
                                type="password"
                                value={password}
                                onChange={(event) => setPassword(event.target.value)}
                                placeholder="Enter your password"
                                required
                            />
                        </label>

                        <button className="primary-button full-width" disabled={loading}>
                            {loading ? 'Please wait...' : isRegistering ? 'Create account' : 'Sign in'}
                        </button>
                    </form>

                    <p className="auth-switch">
                        {isRegistering ? 'Already have an account?' : 'Need a student account?'}
                        <button
                            className="text-button"
                            onClick={() => {
                                setIsRegistering(!isRegistering);
                                setError('');
                                setMessage('');
                            }}
                        >
                            {isRegistering ? 'Sign in' : 'Register'}
                        </button>
                    </p>
                </section>
            </main>
        );
    }

    const isStaff = user.role === 'IT Staff' || user.role === 'Administrator';
    const openCount = incidents.filter((incident) => incident.status === 'Open').length;
    const progressCount = incidents.filter((incident) => incident.status === 'In Progress').length;
    const resolvedCount = incidents.filter((incident) => incident.status === 'Resolved').length;

    return (
        <div className="app-layout">
            <header className="topbar">
                <div className="topbar-brand">
                    <div className="small-brand">IT</div>
                    <span>Campus IT Service Desk</span>
                </div>
                <div className="user-area">
                    <div className="user-details">
                        <strong>{user.name}</strong>
                        <span>{user.role}</span>
                    </div>
                    <button className="logout-button" onClick={logout}>Log out</button>
                </div>
            </header>

            <main className="dashboard">
                <div className="welcome-row">
                    <div>
                        <p className="eyebrow">SERVICE DESK</p>
                        <h1>{isStaff ? 'Incident Management' : 'My Dashboard'}</h1>
                        <p className="subtitle">
                            {isStaff
                                ? 'View and manage reported IT incidents.'
                                : 'Report an IT problem and keep track of its progress.'}
                        </p>
                    </div>
                    <button className="secondary-button" onClick={loadIncidents}>Refresh</button>
                </div>

                {error && <div className="alert error">{error}</div>}
                {message && <div className="alert success">{message}</div>}

                <section className="stats-grid">
                    <div className="stat-card">
                        <span>Total incidents</span>
                        <strong>{incidents.length}</strong>
                    </div>
                    <div className="stat-card">
                        <span>Open</span>
                        <strong>{openCount}</strong>
                    </div>
                    <div className="stat-card">
                        <span>In progress</span>
                        <strong>{progressCount}</strong>
                    </div>
                    <div className="stat-card">
                        <span>Resolved</span>
                        <strong>{resolvedCount}</strong>
                    </div>
                </section>

                {!isStaff && (
                    <section className="panel">
                        <div className="panel-heading">
                            <div>
                                <h2>Report an incident</h2>
                                <p>Tell us about the IT problem you are experiencing.</p>
                            </div>
                        </div>

                        <form className="incident-form" onSubmit={handleCreateIncident}>
                            <label>
                                Incident title
                                <input
                                    value={title}
                                    onChange={(event) => setTitle(event.target.value)}
                                    placeholder="e.g. Unable to connect to university Wi-Fi"
                                    required
                                />
                            </label>

                            <label>
                                Category
                                <select value={category} onChange={(event) => setCategory(event.target.value)}>
                                    <option>Wi-Fi</option>
                                    <option>Account Access</option>
                                    <option>Hardware</option>
                                    <option>Software</option>
                                    <option>Other</option>
                                </select>
                            </label>

                            <label className="full-field">
                                Description
                                <textarea
                                    value={description}
                                    onChange={(event) => setDescription(event.target.value)}
                                    placeholder="Describe the problem and any steps you have already tried..."
                                    rows={4}
                                    required
                                />
                            </label>

                            <button className="primary-button" type="submit">Submit incident</button>
                        </form>
                    </section>
                )}

                <section className="panel">
                    <div className="panel-heading">
                        <div>
                            <h2>{isStaff ? 'All reported incidents' : 'My incidents'}</h2>
                            <p>
                                {isStaff
                                    ? 'Review incidents and update their progress.'
                                    : 'Your submitted IT support requests.'}
                            </p>
                        </div>
                    </div>

                    {incidents.length === 0 ? (
                        <div className="empty-state">
                            <h3>No incidents found</h3>
                            <p>There are currently no incidents to display.</p>
                        </div>
                    ) : (
                        <div className="incident-list">
                            {incidents.map((incident) => (
                                <article className="incident-item" key={incident._id}>
                                    <div className="incident-main">
                                        <div className="incident-title-row">
                                            <h3>{incident.title}</h3>
                                            <span className={`status status-${incident.status.toLowerCase().replace(' ', '-')}`}>
                                                {incident.status}
                                            </span>
                                        </div>
                                        <p className="incident-description">{incident.description}</p>
                                        <div className="incident-meta">
                                            <span>{incident.category}</span>
                                            <span>Reported: {new Date(incident.createdAt).toLocaleDateString('en-GB')}</span>
                                            <span>ID: {incident._id.slice(-6)}</span>
                                        </div>
                                    </div>

                                    {isStaff && (
                                        <div className="incident-actions">
                                            <label>
                                                Status
                                                <select
                                                    value={incident.status}
                                                    onChange={(event) => updateStatus(incident._id, event.target.value)}
                                                >
                                                    <option>Open</option>
                                                    <option>In Progress</option>
                                                    <option>Resolved</option>
                                                </select>
                                            </label>
                                            {user.role === 'Administrator' && (
                                                <button
                                                    className="delete-button"
                                                    onClick={() => deleteIncident(incident._id)}
                                                >
                                                    Delete
                                                </button>
                                            )}
                                        </div>
                                    )}
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
}

export default App;
