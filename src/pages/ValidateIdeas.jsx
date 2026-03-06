import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import BookPageLayout from '../components/BookPageLayout';
import '../styles/bookpage.css';
import '../styles/validate.css';

/**
 * ValidateIdeas Page Component
 * Students score and validate their ideas
 * Step 6 of the Design Thinking process
 */
const ValidateIdeas = ({ studentData, onSaveData, savedData }) => {
  const navigate = useNavigate();

  // Validation state - ideas with scores
  const [validations, setValidations] = useState([
    { id: 1, idea: '', score: 5, solvesProblem: 'yes' },
    { id: 2, idea: '', score: 5, solvesProblem: 'yes' },
    { id: 3, idea: '', score: 5, solvesProblem: 'yes' },
    { id: 4, idea: '', score: 5, solvesProblem: 'yes' },
    { id: 5, idea: '', score: 5, solvesProblem: 'yes' },
    { id: 6, idea: '', score: 5, solvesProblem: 'yes' },
  ]);
  
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  // Load saved data on mount (including ideas from ideate step)
  useEffect(() => {
    if (savedData?.validate) {
      setValidations(savedData.validate);
    } else if (savedData?.ideate) {
      // Pre-fill ideas from ideate step
      setValidations(prev => prev.map((validation, index) => ({
        ...validation,
        idea: savedData.ideate[index]?.content || ''
      })));
    }
  }, [savedData]);

  /**
   * Handle validation field changes
   */
  const handleChange = (id, field, value) => {
    setValidations(prev => prev.map(v => 
      v.id === id ? { ...v, [field]: value } : v
    ));
  };

  /**
   * Handle save button click
   * TODO: Connect to backend API for data persistence
   */
  const handleSave = async () => {
    setIsSaving(true);
    setShowSuccess(false);

    try {
      // TODO: Connect to backend API here
      // Example API call structure:
      // const response = await fetch('/api/validate', {
      //   method: 'POST',
      //   headers: { 
      //     'Content-Type': 'application/json',
      //     'Authorization': `Bearer ${studentData.token}`
      //   },
      //   body: JSON.stringify({
      //     studentId: studentData.id,
      //     validations: validations
      //   })
      // });
      // if (!response.ok) throw new Error('Failed to save');

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));

      // Save to parent state
      if (onSaveData) {
        onSaveData('validate', validations);
      }

      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error) {
      console.error('Error saving validations:', error);
    } finally {
      setIsSaving(false);
    }
  };

  /**
   * Navigate to next step
   */
  const handleNext = () => {
    handleSave();
    navigate('/best-idea');
  };

  // Get best idea based on scores
  const getBestIdea = () => {
    const validIdeas = validations.filter(v => v.idea.trim() && v.solvesProblem === 'yes');
    if (validIdeas.length === 0) return null;
    return validIdeas.reduce((best, current) => 
      current.score > best.score ? current : best
    );
  };

  const bestIdea = getBestIdea();

  return (
    <BookPageLayout
      pageTitle="Validate Ideas"
      pageSubtitle="Let's check which ideas are the best! Score each idea and see which one wins!"
      stripTitle="Validate Ideas"
      stripColor="linear-gradient(175deg,#1A365D 0%,#3182CE 55%,#1A365D 100%)"
      topChars={[]}
      bottomChars={[]}
      stripIcons={[]}
      step={6}
      celebrate={showSuccess}
      heroCharacter={{
        name: 'Captain America',
        alias: 'Steve Rogers',
        universe: 'Marvel',
        imgSrc: 'https://i.annihil.us/u/prod/marvel/i/mg/3/50/537ba56d31087/portrait_incredible.jpg',
        powerIcons: [
          { src: 'https://cdn.jsdelivr.net/npm/twemoji@14.0.2/assets/72x72/2b50.png',  label: 'Star-Spangled' },
          { src: 'https://cdn.jsdelivr.net/npm/twemoji@14.0.2/assets/72x72/1f6e1.png', label: 'Shield' },
          { src: 'https://cdn.jsdelivr.net/npm/twemoji@14.0.2/assets/72x72/2705.png',  label: 'Mission Done' },
        ],
        accentColor: '#1565C0',
        gradBg: 'linear-gradient(135deg,#00081a 0%,#001845 50%,#00081a 100%)',
        quote: '"I can do this all day." — Testing, improving, never backing down.',
        tip: "Cap never rushes into battle without a plan. Score each idea like a mission briefing — the highest-rated idea becomes your superhero solution!",
        stepWord: 'VALIDATE',
      }}
    >
      <div className="validation-table">
            <div className="table-header">
              <div className="header-cell header-idea">Idea</div>
              <div className="header-cell header-score">Score (1-10)</div>
              <div className="header-cell header-solves">Solves Problem?</div>
            </div>

            {validations.map((validation) => (
              <div key={validation.id} className="table-row">
                <div className="table-cell cell-idea">
                  <span className="idea-number">{validation.id}</span>
                  <input
                    type="text"
                    className="idea-input"
                    placeholder="Write your idea..."
                    value={validation.idea}
                    onChange={(e) => handleChange(validation.id, 'idea', e.target.value)}
                  />
                </div>
                <div className="table-cell cell-score">
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={validation.score}
                    onChange={(e) => handleChange(validation.id, 'score', parseInt(e.target.value))}
                    className="score-slider"
                  />
                  <span className="score-value">{validation.score}/10</span>
                  <div className="score-stars">
                    {[...Array(validation.score)].map((_, i) => (
                      <span key={i} className="star">+</span>
                    ))}
                  </div>
                </div>
                <div className="table-cell cell-solves">
                  <div className="radio-group">
                    <label className="radio-label radio-yes">
                      <input
                        type="radio"
                        name={`solves-${validation.id}`}
                        value="yes"
                        checked={validation.solvesProblem === 'yes'}
                        onChange={(e) => handleChange(validation.id, 'solvesProblem', e.target.value)}
                      />
                      <span className="radio-text">Yes</span>
                    </label>
                    <label className="radio-label radio-no">
                      <input
                        type="radio"
                        name={`solves-${validation.id}`}
                        value="no"
                        checked={validation.solvesProblem === 'no'}
                        onChange={(e) => handleChange(validation.id, 'solvesProblem', e.target.value)}
                      />
                      <span className="radio-text">No</span>
                    </label>
                  </div>
                </div>
              </div>
            ))}
          </div>

      {bestIdea && (
        <div className="book-best-highlight">
          Best Idea: <strong>"{bestIdea.idea}"</strong> — Score: {bestIdea.score}/10
        </div>
      )}

      {showSuccess && <div className="book-success">Saved! Your ideas have been validated.</div>}

      <div className="book-btn-group">
        <button className="btn btn-secondary" onClick={() => navigate('/ideate')}>Back</button>
        <button className="btn btn-primary" onClick={handleSave} disabled={isSaving}>
          {isSaving ? 'Saving...' : 'Save'}
        </button>
        <button className="btn btn-success" onClick={handleNext}>Next: Best Idea</button>
      </div>
    </BookPageLayout>
  );
};

export default ValidateIdeas;
