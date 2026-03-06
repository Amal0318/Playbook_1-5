import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import BookPageLayout from '../components/BookPageLayout';
import '../styles/bookpage.css';
import '../styles/feelings.css';

/**
 * Feelings Page Component
 * Students explore user emotions - Sad Space (problems) and Happy Space (solutions)
 * Step 4 of the Design Thinking process
 */
const Feelings = ({ studentData, onSaveData, savedData }) => {
  const navigate = useNavigate();

  // Feelings state - up to 3 entries each
  const [sadItems, setSadItems] = useState(['', '', '']);
  const [happyItems, setHappyItems] = useState(['', '', '']);
  
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  // Load saved data on mount
  useEffect(() => {
    if (savedData?.feelings) {
      if (savedData.feelings.sadItems) {
        setSadItems(savedData.feelings.sadItems);
      }
      if (savedData.feelings.happyItems) {
        setHappyItems(savedData.feelings.happyItems);
      }
    }
  }, [savedData]);

  /**
   * Handle sad item changes
   */
  const handleSadChange = (index, value) => {
    const newItems = [...sadItems];
    newItems[index] = value;
    setSadItems(newItems);
  };

  /**
   * Handle happy item changes
   */
  const handleHappyChange = (index, value) => {
    const newItems = [...happyItems];
    newItems[index] = value;
    setHappyItems(newItems);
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
      // const response = await fetch('/api/feelings', {
      //   method: 'POST',
      //   headers: { 
      //     'Content-Type': 'application/json',
      //     'Authorization': `Bearer ${studentData.token}`
      //   },
      //   body: JSON.stringify({
      //     studentId: studentData.id,
      //     feelings: { sadItems, happyItems }
      //   })
      // });
      // if (!response.ok) throw new Error('Failed to save');

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));

      // Save to parent state
      if (onSaveData) {
        onSaveData('feelings', { sadItems, happyItems });
      }

      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error) {
      console.error('Error saving feelings:', error);
    } finally {
      setIsSaving(false);
    }
  };

  /**
   * Navigate to next step
   */
  const handleNext = () => {
    handleSave();
    navigate('/ideate');
  };

  return (
    <BookPageLayout
      pageTitle="How Do They Feel?"
      pageSubtitle="Explore the user's emotions. What makes them sad? What would make them happy?"
      stripTitle="Feelings Map"
      stripColor="linear-gradient(175deg,#97266D 0%,#D53F8C 55%,#97266D 100%)"
      topChars={[]}
      bottomChars={[]}
      stripIcons={[]}
      step={4}
      celebrate={showSuccess}
      heroCharacter={{
        name: 'Wonder Woman',
        alias: 'Diana Prince',
        universe: 'DC',
        imgSrc: 'https://upload.wikimedia.org/wikipedia/en/9/93/Wonder_Woman.JPG',
        powerIcons: [
          { src: 'https://cdn.jsdelivr.net/npm/twemoji@14.0.2/assets/72x72/2694.png',  label: 'Sword' },
          { src: 'https://cdn.jsdelivr.net/npm/twemoji@14.0.2/assets/72x72/1f31f.png', label: 'Divine Power' },
          { src: 'https://cdn.jsdelivr.net/npm/twemoji@14.0.2/assets/72x72/2764.png',  label: 'Truth' },
        ],
        accentColor: '#C8A951',
        gradBg: 'linear-gradient(135deg,#0d0020 0%,#200010 50%,#0d0020 100%)',
        quote: '"I will fight for those who cannot fight for themselves."',
        tip: "Diana feels the pain of those she protects. Map what makes your user sad — then map what would make them happy. Empathy IS your Lasso of Truth!",
        stepWord: 'FEELINGS',
      }}
    >
      <div className="feelings-container">
          {/* Sad Space */}
          <div className="feelings-section sad-section">
            <div className="section-header sad-header">
              <h2 className="section-title">
                  Sad Space
              </h2>
              <p className="section-subtitle">
                What problems make the user feel sad or frustrated?
              </p>
            </div>
            
            <div className="feelings-list">
              {sadItems.map((item, index) => (
                <div key={`sad-${index}`} className="feeling-item sad-item">
                  <span className="item-number">{index + 1}</span>
                  <input
                    type="text"
                    className="feeling-input"
                    placeholder={`Problem ${index + 1}...`}
                    value={item}
                    onChange={(e) => handleSadChange(index, e.target.value)}
                  />
                  <span className="item-emoji">--</span>
                </div>
              ))}
            </div>
          </div>

          {/* Divider */}
          <div className="feelings-divider">
            <span className="divider-arrow">&rarr;</span>
            <span className="divider-text">Transform!</span>
            <span className="divider-arrow">&rarr;</span>
          </div>

          {/* Happy Space */}
          <div className="feelings-section happy-section">
            <div className="section-header happy-header">
              <h2 className="section-title">
                  Happy Space
              </h2>
              <p className="section-subtitle">
                What solutions would make the user feel happy?
              </p>
            </div>
            
            <div className="feelings-list">
              {happyItems.map((item, index) => (
                <div key={`happy-${index}`} className="feeling-item happy-item">
                  <span className="item-number">{index + 1}</span>
                  <input
                    type="text"
                    className="feeling-input"
                    placeholder={`Solution ${index + 1}...`}
                    value={item}
                    onChange={(e) => handleHappyChange(index, e.target.value)}
                  />
                  <span className="item-emoji">+</span>
                </div>
              ))}
            </div>
          </div>
        </div>

      {showSuccess && <div className="book-success">Saved! You understand their feelings.</div>}

      <div className="book-btn-group">
        <button className="btn btn-secondary" onClick={() => navigate('/find-user')}>Back</button>
        <button className="btn btn-primary" onClick={handleSave} disabled={isSaving}>
          {isSaving ? 'Saving...' : 'Save'}
        </button>
        <button className="btn btn-success" onClick={handleNext}>Next: Brainstorm</button>
      </div>
    </BookPageLayout>
  );
};

export default Feelings;
