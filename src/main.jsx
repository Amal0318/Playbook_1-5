import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

/**
 * Main Entry Point
 * Design Thinking Heroes - Educational Platform for Kids
 * 
 * This is a frontend-only application structured for easy
 * backend integration in the future.
 * 
 * TODO: Future backend integration points:
 * - Authentication API (/api/auth/login, /api/auth/logout)
 * - User data API (/api/user/data)
 * - Challenge API (/api/challenge)
 * - Empathize API (/api/empathize)
 * - Find User API (/api/find-user)
 * - Feelings API (/api/feelings)
 * - Ideate API (/api/ideate)
 * - Validate API (/api/validate)
 * - Best Idea API (/api/best-idea)
 * - Progress tracking API (/api/progress)
 */
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
