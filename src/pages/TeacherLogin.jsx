import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { teacherLogin, teacherRegister } from '../utils/api';
import '../styles/teacherlogin.css';

const TeacherLogin = ({ onTeacherLogin }) => {
  const navigate  = useNavigate();
  const [tab, setTab]       = useState('login');   // 'login' | 'register'
  const [error, setError]   = useState('');
  const [loading, setLoading] = useState(false);

  /* ── Login form ── */
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });

  /* ── Register form ── */
  const [regForm, setRegForm] = useState({
    firstName: '', lastName: '', email: '',
    schoolName: '', password: '', password2: '',
  });

  const handleLoginChange  = (e) => setLoginForm(p  => ({ ...p,  [e.target.name]: e.target.value }));
  const handleRegChange    = (e) => setRegForm(p    => ({ ...p,  [e.target.name]: e.target.value }));

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    if (!loginForm.email || !loginForm.password) {
      setError('Please fill in all fields.');
      return;
    }
    setLoading(true);
    try {
      const { teacher } = await teacherLogin(loginForm);
      onTeacherLogin(teacher);
      navigate('/teacher-dashboard');
    } catch (err) {
      setError(err.message || 'Login failed. Check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    if (regForm.password !== regForm.password2) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      const { teacher } = await teacherRegister(regForm);
      onTeacherLogin(teacher);
      navigate('/teacher-dashboard');
    } catch (err) {
      setError(err.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="tl-page">
      <div className="tl-card">
        {/* Header */}
        <div className="tl-header">
          <span className="tl-mascot">T</span>
          <h1 className="tl-title">Teacher Portal</h1>
          <p className="tl-subtitle">Manage your classroom heroes</p>
        </div>

        {/* Tabs */}
        <div className="tl-tabs">
          <button
            className={`tl-tab ${tab === 'login' ? 'tl-tab--active' : ''}`}
            onClick={() => { setTab('login'); setError(''); }}
          >
            Sign In
          </button>
          <button
            className={`tl-tab ${tab === 'register' ? 'tl-tab--active' : ''}`}
            onClick={() => { setTab('register'); setError(''); }}
          >
            Register
          </button>
        </div>

        {/* Error */}
        {error && <p className="tl-error">{error}</p>}

        {/* ── Login form ── */}
        {tab === 'login' && (
          <form className="tl-form" onSubmit={handleLogin}>
            <div className="tl-field">
              <label>Email</label>
              <input
                type="email"
                name="email"
                placeholder="your@email.com"
                value={loginForm.email}
                onChange={handleLoginChange}
                required
              />
            </div>
            <div className="tl-field">
              <label>Password</label>
              <input
                type="password"
                name="password"
                placeholder="••••••••"
                value={loginForm.password}
                onChange={handleLoginChange}
                required
              />
            </div>
            <button className="tl-btn" type="submit" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        )}

        {/* ── Register form ── */}
        {tab === 'register' && (
          <form className="tl-form" onSubmit={handleRegister}>
            <div className="tl-row">
              <div className="tl-field">
                <label>First Name</label>
                <input
                  name="firstName"
                  placeholder="Alice"
                  value={regForm.firstName}
                  onChange={handleRegChange}
                  required
                />
              </div>
              <div className="tl-field">
                <label>Last Name</label>
                <input
                  name="lastName"
                  placeholder="Smith"
                  value={regForm.lastName}
                  onChange={handleRegChange}
                />
              </div>
            </div>
            <div className="tl-field">
              <label>Email</label>
              <input
                type="email"
                name="email"
                placeholder="teacher@school.com"
                value={regForm.email}
                onChange={handleRegChange}
                required
              />
            </div>
            <div className="tl-field">
              <label>School Name</label>
              <input
                name="schoolName"
                placeholder="Sunshine Primary School"
                value={regForm.schoolName}
                onChange={handleRegChange}
              />
            </div>
            <div className="tl-row">
              <div className="tl-field">
                <label>Password</label>
                <input
                  type="password"
                  name="password"
                  placeholder="min 6 chars"
                  value={regForm.password}
                  onChange={handleRegChange}
                  required
                />
              </div>
              <div className="tl-field">
                <label>Confirm Password</label>
                <input
                  type="password"
                  name="password2"
                  placeholder="repeat"
                  value={regForm.password2}
                  onChange={handleRegChange}
                  required
                />
              </div>
            </div>
            <button className="tl-btn" type="submit" disabled={loading}>
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>
        )}

        <Link className="tl-back" to="/">← Back to portal</Link>
      </div>
    </div>
  );
};

export default TeacherLogin;
