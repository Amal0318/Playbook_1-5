import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/completion.css';

/**
 * Completion Page
 * Shown after the student finishes all 7 Design Thinking steps.
 * Celebrates their achievement and lets them download a PDF certificate.
 */
const Completion = ({ studentData, savedData }) => {
  const navigate  = useNavigate();
  const printRef  = useRef(null);

  const name        = studentData?.name || 'Hero';
  const ideaName    = savedData?.bestIdea?.funName        || 'My Amazing Idea';
  const ideaDesc    = savedData?.bestIdea?.ideaDescription || '';
  const drawingUrl  = savedData?.bestIdeaDrawing           || null;

  // Confetti pieces (memoised so they don't shuffle on re-render)
  const confettiItems = useRef(
    Array.from({ length: 30 }, (_, i) => ({
      id: i,
      left: `${(i * 3.5) % 100}%`,
      delay: `${(i * 0.13) % 2.5}s`,
      emoji: ['+', '*', '-', '·', '+', '*', '-'][i % 7],
    }))
  ).current;

  // Scroll to top when page loads
  useEffect(() => { window.scrollTo(0, 0); }, []);

  const handleDownloadPDF = () => {
    window.print();
  };

  return (
    <div className="completion-page">

      {/* ── Confetti (screen only) ── */}
      <div className="cp-confetti no-print" aria-hidden="true">
        {confettiItems.map(c => (
          <span
            key={c.id}
            className="cp-confetti-piece"
            style={{ left: c.left, animationDelay: c.delay }}
          >{c.emoji}</span>
        ))}
      </div>

      {/* ── Printable certificate area ── */}
      <div className="cp-card" ref={printRef} id="completion-certificate">

        {/* Certificate header (visible in print) */}
        <div className="cp-print-header print-only">
          <p className="cp-print-school">Design Thinking Heroes</p>
        </div>

        {/* Hero emoji + headline */}
        <div className="cp-hero-wrap">
          <div className="cp-hero-emoji">DT</div>
        </div>

        <h1 className="cp-title">You Did It, {name}!</h1>
        <p className="cp-subtitle">
          You've completed your entire Design Thinking Adventure!<br />
          You are now officially a <strong>Design Thinking Hero!</strong>
        </p>

        {/* Badge */}
        <div className="cp-badge-wrap">
          <span className="cp-badge">HERO</span>
          <p className="cp-badge-label">Design Thinking Hero Badge</p>
        </div>

        {/* Idea showcase */}
        <div className="cp-idea-card">
          <h2 className="cp-idea-heading">My Winning Idea</h2>
          <p className="cp-idea-name">"{ideaName}"</p>
          {ideaDesc && (
            <p className="cp-idea-desc">{ideaDesc}</p>
          )}
        </div>

        {/* Drawing */}
        {drawingUrl && (
          <div className="cp-drawing-wrap">
            <h2 className="cp-drawing-heading">My Drawing</h2>
            <img
              src={drawingUrl}
              alt="My idea drawing"
              className="cp-drawing-img"
            />
          </div>
        )}

        {/* Journey summary */}
        <div className="cp-journey">
          <h2 className="cp-journey-heading">My Design Thinking Journey</h2>
          <div className="cp-steps">
            {[
              { num: '01', label: 'Challenge'  },
              { num: '02', label: 'Empathize'  },
              { num: '03', label: 'Find User'  },
              { num: '04', label: 'Feelings'   },
              { num: '05', label: 'Brainstorm' },
              { num: '06', label: 'Validate'   },
              { num: '07', label: 'Best Idea'  },
            ].map((step, i) => (
              <div key={i} className="cp-step">
                <span className="cp-step-emoji">{step.num}</span>
                <span className="cp-step-label">{step.label}</span>
                <span className="cp-step-check">v</span>
              </div>
            ))}
          </div>
        </div>

        {/* Print footer */}
        <div className="cp-print-footer print-only">
          <p>Completed on {new Date().toLocaleDateString('en-GB', { day:'numeric', month:'long', year:'numeric' })}</p>
          <p>Keep thinking, keep designing, keep being awesome!</p>
        </div>
      </div>

      {/* ── Action buttons (screen only) ── */}
      <div className="cp-actions no-print">
        <button
          className="btn cp-btn-pdf"
          onClick={handleDownloadPDF}
        >
          Download as PDF
        </button>

        <button
          className="btn btn-primary"
          onClick={() => navigate('/dashboard')}
        >
          Back to Dashboard
        </button>

        <button
          className="btn btn-secondary"
          onClick={() => navigate('/best-idea')}
        >
          Edit My Idea
        </button>
      </div>

      {/* Screen tip */}
      <p className="cp-tip no-print">
        Tip: Click <strong>Download as PDF</strong> to save your certificate — choose <em>"Save as PDF"</em> as the printer.
      </p>
    </div>
  );
};

export default Completion;
