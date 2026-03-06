import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/cardbutton.css';

/**
 * CardButton Component
 * Reusable colorful card used in dashboard and throughout the app
 * Features large buttons with icons for child-friendly interaction
 */
const CardButton = ({ 
  title, 
  description, 
  emoji, 
  color, 
  to, 
  onClick,
  disabled = false,
  size = 'medium', // small, medium, large
  stepNumber,      // optional badge in top-left corner
}) => {
  const navigate = useNavigate();

  const handleClick = () => {
    if (disabled) return;
    
    if (onClick) {
      onClick();
    }
    
    if (to) {
      navigate(to);
    }
  };

  // Color themes — Candy Pastel palette
  const colorThemes = {
    red:    { bg: 'linear-gradient(135deg, #FF8FAB, #FF6F91)', shadow: 'rgba(255, 111, 145, 0.40)' },
    orange: { bg: 'linear-gradient(135deg, #FFB347, #FF9A3C)', shadow: 'rgba(255, 154, 60,  0.40)' },
    yellow: { bg: 'linear-gradient(135deg, #FFD966, #FFBF00)', shadow: 'rgba(255, 191, 0,   0.38)' },
    green:  { bg: 'linear-gradient(135deg, #90E0A0, #52C96A)', shadow: 'rgba(82,  201, 106, 0.38)' },
    blue:   { bg: 'linear-gradient(135deg, #74C7EC, #2FAEE0)', shadow: 'rgba(47,  174, 224, 0.38)' },
    purple: { bg: 'linear-gradient(135deg, #B39DDB, #7C5CBF)', shadow: 'rgba(124, 92,  191, 0.38)' },
    pink:   { bg: 'linear-gradient(135deg, #F48FB1, #E91E8C)', shadow: 'rgba(233, 30,  140, 0.35)' },
    teal:   { bg: 'linear-gradient(135deg, #4DD0B8, #2AB5A0)', shadow: 'rgba(42,  181, 160, 0.38)' },
  };

  const theme = colorThemes[color] || colorThemes.blue;

  return (
    <button
      className={`card-button card-button-${size} ${disabled ? 'disabled' : ''}`}
      onClick={handleClick}
      style={{
        background: theme.bg,
        boxShadow: `0 8px 25px ${theme.shadow}`,
      }}
      disabled={disabled}
    >
      {stepNumber != null && (
        <span className="card-step-badge">{stepNumber}</span>
      )}
      <div className="card-emoji">{emoji}</div>
      <h3 className="card-title">{title}</h3>
      {description && <p className="card-description">{description}</p>}
      <div className="card-sparkle"></div>
    </button>
  );
};

export default CardButton;
