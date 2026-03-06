import React from 'react';
import '../styles/progressbar.css';

/**
 * ProgressBar Component
 * Shows visual step progress through the Design Thinking journey
 * Each step is represented by a colorful circle
 */
const ProgressBar = ({ currentStep, totalSteps = 8 }) => {
  // Steps in the learning flow
  const steps = [
    { id: 1, name: 'Challenge' },
    { id: 2, name: 'Empathize' },
    { id: 3, name: 'Find User' },
    { id: 4, name: 'Feelings'  },
    { id: 5, name: 'Ideate'    },
    { id: 6, name: 'Validate'  },
    { id: 7, name: 'Best Idea' },
  ];

  return (
    <div className="progress-container">
      <div className="progress-bar">
        {steps.map((step, index) => (
          <React.Fragment key={step.id}>
            <div
              className={`progress-step ${currentStep >= step.id ? 'completed' : ''} ${currentStep === step.id ? 'active' : ''}`}
            >
              <div className="step-circle">
                <span className="step-num">{String(step.id).padStart(2, '0')}</span>
              </div>
              <span className="step-label">{step.name}</span>
            </div>
            {index < steps.length - 1 && (
              <div className={`progress-line ${currentStep > step.id ? 'completed' : ''}`}></div>
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

export default ProgressBar;
