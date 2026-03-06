import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// Components
import Navbar from './components/Navbar';
import SparkleEffect from './components/SparkleEffect';
import FloatingStars from './components/FloatingStars';
import SplashScreen from './components/SplashScreen';
import PageTransition from './components/PageTransition';
import SlidingDoor from './components/SlidingDoor';

// Sound effects
import { playSave } from './utils/sounds';

// Backend API helpers
import { studentLogin, loadStudentData, savePage, updateProfile, getToken, removeToken,
         getTeacherToken, removeTeacherToken } from './utils/api';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Challenge from './pages/Challenge';
import Empathize from './pages/Empathize';
import FindUser from './pages/FindUser';
import Feelings from './pages/Feelings';
import Ideate from './pages/Ideate';
import ValidateIdeas from './pages/ValidateIdeas';
import BestIdea from './pages/BestIdea';
import Completion from './pages/Completion';
import Profile from './pages/Profile';
import Portal from './pages/Portal';
import TeacherLogin from './pages/TeacherLogin';
import TeacherDashboard from './pages/TeacherDashboard';

// Styles
import './styles/global.css';
import './styles/layout.css';

/**
 * Main App Component
 * Handles routing and global state management.
 * All persistence goes through the Django REST backend;
 * localStorage is used only as an offline/session cache.
 */
function App() {
  // Student authentication state
  const [studentData, setStudentData] = useState(null);
  
  // All saved page data
  const [savedData, setSavedData] = useState({
    challenge: null,
    empathize: null,
    findUser: null,
    feelings: null,
    ideate: null,
    validate: null,
    bestIdea: null,
  });
  
  // Current step progress
  const [currentStep, setCurrentStep] = useState(1);

  // Star / XP reward counter
  const [starCount, setStarCount] = useState(0);

  // Teacher authentication state (separate from student)
  const [teacherData, setTeacherData] = useState(() => {
    try {
      const t = localStorage.getItem('dt_teacher_profile');
      return t ? JSON.parse(t) : null;
    } catch { return null; }
  });

  // Splash screen — show on first load, hide after 2.6 s
  const [showSplash, setShowSplash] = useState(true);

  // On mount: restore session from localStorage, then refresh from API
  useEffect(() => {
    const saved = localStorage.getItem('designThinkingData');
    if (saved) {
      const parsed = JSON.parse(saved);
      setSavedData(parsed.savedData || {});
      setStudentData(parsed.studentData || null);
      setCurrentStep(parsed.currentStep || 1);
      setStarCount(parsed.starCount || 0);
    }

    // If a student token exists refresh progress/saved data from backend
    if (getToken()) {
      loadStudentData()
        .then(({ saved_data, current_step, star_count }) => {
          setSavedData(saved_data || {});
          setCurrentStep(current_step || 1);
          setStarCount(star_count || 0);
        })
        .catch(() => {/* token invalid or offline — keep local state */});
    }
  }, []);

  // Mirror state into localStorage so the page survives a refresh
  useEffect(() => {
    if (studentData) {
      localStorage.setItem('designThinkingData', JSON.stringify({
        studentData, savedData, currentStep, starCount,
      }));
    }
  }, [studentData, savedData, currentStep, starCount]);

  /**
   * Handle student login — calls backend, falls back to local-only if offline.
   */
  const handleLogin = async (userData) => {
    try {
      const { student } = await studentLogin(userData);
      // Merge backend student record with any local fields (photo etc.)
      setStudentData({ ...userData, ...student, id: student.id });
      // Load progress right after login
      const { saved_data, current_step, star_count } = await loadStudentData();
      setSavedData(saved_data || {});
      setCurrentStep(current_step || 1);
      setStarCount(star_count || 0);
    } catch {
      // Backend unreachable — continue in offline mode
      setStudentData(userData);
    }
  };

  /**
   * Save one playbook page to the backend and update local state.
   */
  const handleSaveData = async (pageKey, data) => {
    // Optimistic local update
    setSavedData(prev => ({ ...prev, [pageKey]: data }));

    const stepMap = {
      challenge: 1, empathize: 2, findUser: 3,
      feelings: 4,  ideate: 5,   validate: 6, bestIdea: 7,
    };
    if (stepMap[pageKey] >= currentStep) {
      setCurrentStep(stepMap[pageKey] + 1);
    }
    setStarCount(prev => prev + 1);
    playSave();

    // Persist to backend (best-effort)
    try {
      const result = await savePage(pageKey, data);
      if (result.current_step) setCurrentStep(result.current_step);
      if (result.star_count  !== undefined) setStarCount(result.star_count);
    } catch { /* offline — localStorage already updated above */ }
  };

  /**
   * Update profile fields both locally and on the backend.
   */
  const handleUpdateProfile = async (profileData) => {
    setStudentData(prev => ({ ...prev, ...profileData }));
    try {
      await updateProfile(profileData);
    } catch { /* offline — local state already updated */ }
  };

  /**
   * Handle user logout
   */
  const handleLogout = () => {
    removeToken();
    setStudentData(null);
    setSavedData({});
    setCurrentStep(1);
    setStarCount(0);
    localStorage.removeItem('designThinkingData');
  };

  /**
   * Handle teacher login — store teacher profile in state + localStorage
   */
  const handleTeacherLogin = (teacher) => {
    setTeacherData(teacher);
    localStorage.setItem('dt_teacher_profile', JSON.stringify(teacher));
  };

  /**
   * Handle teacher logout
   */
  const handleTeacherLogout = () => {
    removeTeacherToken();
    setTeacherData(null);
    localStorage.removeItem('dt_teacher_profile');
  };

  /**
   * Protected Route Component
   * Redirects to login if user is not authenticated
   */
  const ProtectedRoute = ({ children }) => {
    if (!studentData) {
      return <Navigate to="/student-login" replace />;
    }
    return <PageTransition>{children}</PageTransition>;
  };

  /**
   * Protected Teacher Route
   * Redirects to teacher-login if no teacher session
   */
  const ProtectedTeacherRoute = ({ children }) => {
    if (!teacherData && !getTeacherToken()) {
      return <Navigate to="/teacher-login" replace />;
    }
    return children;
  };

  return (
    <>
      {/* Animated splash screen shown on first load */}
      {showSplash && <SplashScreen onDone={() => setShowSplash(false)} />}

    <Router>
      <div className="app-container">
        {/* Site-wide child-friendly effects */}
        <SparkleEffect />
        <FloatingStars />

        {/* Sliding-door page transition overlay — fires on every route change */}
        <SlidingDoor />

        {/* Navbar - shown for student sessions only (teacher has its own sidebar) */}
        {!teacherData && <Navbar
          studentName={studentData?.name}
          onLogout={handleLogout}
          starCount={starCount}
          studentPhoto={studentData?.photo}
        />}
        
        {/* Main content with padding for navbar */}
        <main className="main-content">
          <Routes>
            {/* Role selection portal (home) */}
            <Route
              path="/"
              element={
                teacherData || getTeacherToken()
                  ? <Navigate to="/teacher-dashboard" replace />
                  : studentData
                    ? <Navigate to="/dashboard" replace />
                    : <Portal />
              }
            />

            {/* Student login */}
            <Route
              path="/student-login"
              element={
                studentData
                  ? <Navigate to="/dashboard" replace />
                  : <Login onLogin={handleLogin} />
              }
            />

            {/* Backward-compat alias */}
            <Route path="/login" element={<Navigate to="/student-login" replace />} />

            {/* Teacher login / register */}
            <Route
              path="/teacher-login"
              element={
                teacherData || getTeacherToken()
                  ? <Navigate to="/teacher-dashboard" replace />
                  : <TeacherLogin onTeacherLogin={handleTeacherLogin} />
              }
            />

            {/* Teacher dashboard */}
            <Route
              path="/teacher-dashboard"
              element={
                <ProtectedTeacherRoute>
                  <TeacherDashboard
                    teacherData={teacherData}
                    onTeacherLogout={handleTeacherLogout}
                  />
                </ProtectedTeacherRoute>
              }
            />
            
            {/* Protected routes */}
            <Route 
              path="/dashboard" 
              element={
                <ProtectedRoute>
                  <Dashboard 
                    studentData={studentData}
                    currentStep={currentStep}
                  />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/challenge" 
              element={
                <ProtectedRoute>
                  <Challenge 
                    studentData={studentData}
                    onSaveData={handleSaveData}
                    savedData={savedData}
                  />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/empathize" 
              element={
                <ProtectedRoute>
                  <Empathize 
                    studentData={studentData}
                    onSaveData={handleSaveData}
                    savedData={savedData}
                  />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/find-user" 
              element={
                <ProtectedRoute>
                  <FindUser 
                    studentData={studentData}
                    onSaveData={handleSaveData}
                    savedData={savedData}
                  />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/feelings" 
              element={
                <ProtectedRoute>
                  <Feelings 
                    studentData={studentData}
                    onSaveData={handleSaveData}
                    savedData={savedData}
                  />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/ideate" 
              element={
                <ProtectedRoute>
                  <Ideate 
                    studentData={studentData}
                    onSaveData={handleSaveData}
                    savedData={savedData}
                  />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/validate" 
              element={
                <ProtectedRoute>
                  <ValidateIdeas 
                    studentData={studentData}
                    onSaveData={handleSaveData}
                    savedData={savedData}
                  />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/best-idea" 
              element={
                <ProtectedRoute>
                  <BestIdea 
                    studentData={studentData}
                    onSaveData={handleSaveData}
                    savedData={savedData}
                  />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/complete" 
              element={
                <ProtectedRoute>
                  <Completion 
                    studentData={studentData}
                    savedData={savedData}
                  />
                </ProtectedRoute>
              } 
            />

            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile
                    studentData={studentData}
                    onUpdateProfile={handleUpdateProfile}
                  />
                </ProtectedRoute>
              }
            />
            
            {/* 404 - Redirect to home */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </Router>
    </>
  );
}

export default App;
