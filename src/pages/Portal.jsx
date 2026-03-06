import { useNavigate } from 'react-router-dom';
import '../styles/portal.css';

/**
 * Portal — Landing page to choose Student or Teacher role.
 */
const Portal = () => {
  const navigate = useNavigate();

  return (
    <div className="portal-page">
      {/* Decorative background shapes */}
      <div className="portal-bg">
        <span className="pb pb1">01</span>
        <span className="pb pb2">02</span>
        <span className="pb pb3">03</span>
        <span className="pb pb4">04</span>
        <span className="pb pb5">05</span>
        <span className="pb pb6">06</span>
      </div>

      <div className="portal-content">
        {/* ── Title ── */}
        <div className="portal-hero">
          <div className="portal-mascot">DT</div>
          <h1 className="portal-title">Design Thinking Heroes</h1>
          <p className="portal-subtitle">Who are you today?</p>
        </div>

        {/* ── Role cards ── */}
        <div className="portal-cards">
          <button
            className="portal-card portal-card--student"
            onClick={() => navigate('/student-login')}
          >
            <span className="portal-card-emoji">S</span>
            <h2 className="portal-card-title">I'm a Student</h2>
            <p className="portal-card-desc">
              Join your class and begin your Design Thinking adventure!
            </p>
            <span className="portal-card-btn">Let's Go! →</span>
          </button>

          <button
            className="portal-card portal-card--teacher"
            onClick={() => navigate('/teacher-login')}
          >
            <span className="portal-card-emoji">T</span>
            <h2 className="portal-card-title">I'm a Teacher</h2>
            <p className="portal-card-desc">
              Manage your classrooms, teams and track student progress.
            </p>
            <span className="portal-card-btn">Dashboard →</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Portal;
