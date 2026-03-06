import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import BookPageLayout from '../components/BookPageLayout';
import DrawingCanvas from '../components/DrawingCanvas';
import '../styles/bookpage.css';
import '../styles/bestidea.css';

/**
 * BestIdea Page Component
 * Students document their winning idea with name and description
 * Final step (Step 7) of the Design Thinking process
 */
const BestIdea = ({ studentData, onSaveData, savedData }) => {
  const navigate = useNavigate();

  // Best idea state
  const [formData, setFormData] = useState({
    ideaDescription: '',
    funName: '',
  });
  const [drawingDataUrl, setDrawingDataUrl] = useState(null);
  
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  // Load saved data on mount
  useEffect(() => {
    if (savedData?.bestIdea) {
      setFormData(savedData.bestIdea);
    }
    if (savedData?.bestIdeaDrawing) {
      setDrawingDataUrl(savedData.bestIdeaDrawing);
    }
  }, [savedData]);

  /**
   * Handle input changes
   */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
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
      // const response = await fetch('/api/best-idea', {
      //   method: 'POST',
      //   headers: { 
      //     'Content-Type': 'application/json',
      //     'Authorization': `Bearer ${studentData.token}`
      //   },
      //   body: JSON.stringify({
      //     studentId: studentData.id,
      //     bestIdea: formData
      //   })
      // });
      // if (!response.ok) throw new Error('Failed to save');

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));

      // Save to parent state
      if (onSaveData) {
        onSaveData('bestIdea', formData);
        if (drawingDataUrl) onSaveData('bestIdeaDrawing', drawingDataUrl);
      }

      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error) {
      console.error('Error saving best idea:', error);
    } finally {
      setIsSaving(false);
    }
  };

  /**
   * Handle completion — save then navigate to the dedicated Completion page
   */
  const handleComplete = async () => {
    await handleSave();
    navigate('/complete');
  };

  return (
    <BookPageLayout
      pageTitle="My Best Idea!"
      pageSubtitle="Congratulations! You've reached the final step! Let's celebrate your amazing winning idea!"
      stripTitle="Best Idea"
      stripColor="linear-gradient(175deg,#44337A 0%,#6B46C1 55%,#44337A 100%)"
      topChars={[]}
      bottomChars={[]}
      stripIcons={[]}
      step={7}
      celebrate={showSuccess}
      heroCharacter={{
        name: 'Black Panther',
        alias: "T'Challa",
        universe: 'Marvel',
        imgSrc: 'https://i.annihil.us/u/prod/marvel/i/mg/6/60/5261a7d7b0da4/portrait_incredible.jpg',
        powerIcons: [
          { src: 'https://cdn.jsdelivr.net/npm/twemoji@14.0.2/assets/72x72/1f451.png', label: 'King' },
          { src: 'https://cdn.jsdelivr.net/npm/twemoji@14.0.2/assets/72x72/1f49c.png', label: 'Vibranium' },
          { src: 'https://cdn.jsdelivr.net/npm/twemoji@14.0.2/assets/72x72/26a1.png',  label: 'Panther Speed' },
        ],
        accentColor: '#B388FF',
        gradBg: 'linear-gradient(135deg,#0d0020 0%,#1a0035 50%,#0d0020 100%)',
        quote: '"Wakanda Forever." — The best idea always wins. Yours will too.',
        tip: "T'Challa combined Wakandan wisdom with modern innovation. This is YOUR best idea — name it, describe it, and make Wakanda proud!",
        stepWord: 'BEST IDEA',
      }}
    >
      <div className="best-idea-form">
              <div className="input-card input-card-gold">
                <label className="input-label">
                  My Best Idea Description
                </label>
                <p className="input-hint">
                  Describe your winning solution in detail. How does it work? How will it help?
                </p>
                <textarea
                  name="ideaDescription"
                  className="input-textarea"
                  placeholder="My best idea is... It works by... It will help people by..."
                  value={formData.ideaDescription}
                  onChange={handleChange}
                  rows={6}
                />
              </div>

              <div className="input-card input-card-rainbow">
                <label className="input-label">
                  Fun Name for My Idea
                </label>
                <p className="input-hint">
                  Give your idea a cool, fun, creative name!
                </p>
                <input
                  type="text"
                  name="funName"
                  className="input-text fun-name-input"
                  placeholder="e.g., Super Reading Rocket, Friend Finder 3000..."
                  value={formData.funName}
                  onChange={handleChange}
                />
              </div>

              {/* Drawing Area */}
              <div className="drawing-section">
                <h3 className="drawing-title">
                  Draw Your Idea
                </h3>
                <DrawingCanvas
                  onSave={(dataUrl) => setDrawingDataUrl(dataUrl)}
                  initialDataUrl={drawingDataUrl}
                />
              </div>
            </div>

            {showSuccess && (
              <div className="success-message">
                Your best idea has been saved!
              </div>
            )}

            <div className="button-group">
              <button 
                className="btn btn-secondary"
                onClick={() => navigate('/validate')}
              >
                Back
              </button>
              
              <button 
                className="btn btn-primary"
                onClick={handleSave}
                disabled={isSaving}
              >
                {isSaving ? (
                  <>Saving...</>
                ) : (
                  <>Save</>
                )}
              </button>
              
              <button 
                className="btn btn-complete"
                onClick={handleComplete}
              >
                Complete Adventure!
              </button>
            </div>
    </BookPageLayout>
  );
};

export default BestIdea;
