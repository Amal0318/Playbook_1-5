import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import CharacterPlaceholder from '../components/CharacterPlaceholder';
import { getDialogue } from '../data/dialogues';
import '../styles/login.css';

/**
 * Login Page Component
 * Entry point for students to start their Design Thinking adventure
 * Collects student name and password (stored in React state for now)
 */
const Login = ({ onLogin }) => {
  const navigate = useNavigate();
  
  // Form state
  const [studentName, setStudentName] = useState('');
  const [password, setPassword] = useState('');
  const [grade, setGrade] = useState(3);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  /**
   * Handle form submission
   * Currently stores data in React state
   * TODO: Connect to backend API for authentication
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Basic validation
    if (!studentName.trim()) {
      setError('Please enter your name to continue.');
      return;
    }

    if (!password.trim()) {
      setError('Please enter your access code.');
      return;
    }

    setIsLoading(true);

    try {
      // TODO: Connect to backend API here
      // Example API call structure:
      // const response = await fetch('/api/auth/login', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ studentName, password })
      // });
      // const data = await response.json();
      // if (!response.ok) throw new Error(data.message);

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));

      // Store student info in parent state
      if (onLogin) {
        onLogin({ name: studentName, password, grade });
      }

      // Navigate to dashboard on success
      navigate('/dashboard');
    } catch (err) {
      setError('Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-background">
        <div className="floating-shapes">
          <span className="shape shape-1">01</span>
          <span className="shape shape-2">02</span>
          <span className="shape shape-3">03</span>
          <span className="shape shape-4">04</span>
          <span className="shape shape-5">05</span>
          <span className="shape shape-6">06</span>
        </div>
      </div>

      <div className="login-container">
        <div className="login-card">
          {/* Overlay characters flanking the login card */}
          <CharacterPlaceholder
            variant="overlay"
            character="DT"
            side="left"
            tip={getDialogue('login_left', grade)}
            label="Login left mascot"
          />
          <CharacterPlaceholder
            variant="overlay"
            character="01"
            side="right"
            tip={getDialogue('login_right', grade)}
            label="Login right mascot"
          />

          <div className="login-header">
            <div className="login-hero-icon">DT</div>
            <h1 className="login-title">
              Design Thinking Heroes
            </h1>
            <p className="login-subtitle">
              Ready to start your adventure?
            </p>
          </div>

          <form className="login-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">
                Your Name
              </label>
              <input
                type="text"
                className="form-input"
                placeholder="Enter your name..."
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                maxLength={30}
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                Access Code
              </label>
              <input
                type="password"
                className="form-input"
                placeholder="Enter your secret code..."
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                Your Grade
              </label>
              <select
                className="form-input form-select"
                value={grade}
                onChange={(e) => setGrade(parseInt(e.target.value))}
              >
                <option value={1}>Grade 1</option>
                <option value={2}>Grade 2</option>
                <option value={3}>Grade 3</option>
                <option value={4}>Grade 4</option>
                <option value={5}>Grade 5</option>
              </select>
            </div>

            {error && (
              <div className="error-message">{error}</div>
            )}

            <button 
              type="submit" 
              className="adventure-button"
              disabled={isLoading}
            >
              {isLoading ? 'Loading...' : 'Start Adventure'}
            </button>
          </form>

          <div className="login-footer">
            <p className="footer-text">
              Let's become Design Thinking Heroes together!
            </p>
            <button
              type="button"
              className="login-back-portal"
              onClick={() => navigate('/')}
            >
              ← Back to Home
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
