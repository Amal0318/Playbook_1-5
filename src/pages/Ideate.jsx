import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import BookPageLayout from '../components/BookPageLayout';
import '../styles/bookpage.css';
import '../styles/ideate.css';

/**
 * Ideate Page Component
 * Students brainstorm and write ideas in 6 idea boxes
 * Step 5 of the Design Thinking process
 */
const Ideate = ({ studentData, onSaveData, savedData }) => {
  const navigate = useNavigate();

  // Ideas state - 6 idea boxes
  const [ideas, setIdeas] = useState([
    { id: 1, content: '', color: 'red' },
    { id: 2, content: '', color: 'orange' },
    { id: 3, content: '', color: 'yellow' },
    { id: 4, content: '', color: 'green' },
    { id: 5, content: '', color: 'blue' },
    { id: 6, content: '', color: 'purple' },
  ]);
  
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  // Load saved data on mount
  useEffect(() => {
    if (savedData?.ideate) {
      setIdeas(savedData.ideate);
    }
  }, [savedData]);

  /**
   * Handle idea change
   */
  const handleIdeaChange = (id, content) => {
    setIdeas(prev => prev.map(idea => 
      idea.id === id ? { ...idea, content } : idea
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
      // const response = await fetch('/api/ideate', {
      //   method: 'POST',
      //   headers: { 
      //     'Content-Type': 'application/json',
      //     'Authorization': `Bearer ${studentData.token}`
      //   },
      //   body: JSON.stringify({
      //     studentId: studentData.id,
      //     ideas: ideas
      //   })
      // });
      // if (!response.ok) throw new Error('Failed to save');

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));

      // Save to parent state
      if (onSaveData) {
        onSaveData('ideate', ideas);
      }

      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error) {
      console.error('Error saving ideas:', error);
    } finally {
      setIsSaving(false);
    }
  };

  /**
   * Navigate to next step
   */
  const handleNext = () => {
    handleSave();
    navigate('/validate');
  };

  // Step numbers for each idea box
  const ideaNumbers = ['01', '02', '03', '04', '05', '06'];

  return (
    <BookPageLayout
      pageTitle="Brainstorm Ideas!"
      pageSubtitle="Time to think of amazing solutions! Write one idea in each box. No idea is too wild or silly!"
      stripTitle="Ideate"
      stripColor="linear-gradient(175deg,#276749 0%,#38A169 55%,#276749 100%)"
      topChars={[]}
      bottomChars={[]}
      stripIcons={[]}
      step={5}
      celebrate={showSuccess}
      heroCharacter={{
        name: 'Thor',
        alias: 'Thor Odinson',
        universe: 'Marvel',
        imgSrc: 'https://i.annihil.us/u/prod/marvel/i/mg/d/d0/5269657a74350/portrait_incredible.jpg',
        powerIcons: [
          { src: 'https://cdn.jsdelivr.net/npm/twemoji@14.0.2/assets/72x72/1f528.png', label: 'Mjolnir' },
          { src: 'https://cdn.jsdelivr.net/npm/twemoji@14.0.2/assets/72x72/26a1.png',  label: 'Thunder' },
          { src: 'https://cdn.jsdelivr.net/npm/twemoji@14.0.2/assets/72x72/1f4a1.png', label: 'Wisdom' },
        ],
        accentColor: '#FFD600',
        gradBg: 'linear-gradient(135deg,#000d1a 0%,#001a33 50%,#000d1a 100%)',
        quote: '"Lightning can strike from anywhere. Let your ideas rain down like thunder!"',
        tip: "Even the God of Thunder learned that great ideas come in storms. No idea is too wild — fill every box like Mjolnir smashing through walls!",
        stepWord: 'IDEATE',
      }}
    >
      <div className="ideas-grid">
            {ideas.map((idea, index) => (
              <div 
                key={idea.id} 
                className={`idea-box idea-box-${idea.color}`}
              >
                <div className="idea-header">
                  <span className="idea-number">Idea {idea.id}</span>
                  <span className="idea-num">{ideaNumbers[index]}</span>
                </div>
                <textarea
                  className="idea-input"
                  placeholder="Write your amazing idea here..."
                  value={idea.content}
                  onChange={(e) => handleIdeaChange(idea.id, e.target.value)}
                  rows={4}
                />
              </div>
            ))}
          </div>

      <div className="brainstorm-tips">
        <strong>Brainstorming Rules: </strong>
        All ideas are welcome!  Think BIG!  Build on other ideas!  Stay positive.
      </div>

      {showSuccess && <div className="book-success">Saved! So many creative ideas.</div>}

      <div className="book-btn-group">
        <button className="btn btn-secondary" onClick={() => navigate('/feelings')}>Back</button>
        <button className="btn btn-primary" onClick={handleSave} disabled={isSaving}>
          {isSaving ? 'Saving...' : 'Save Ideas'}
        </button>
        <button className="btn btn-success" onClick={handleNext}>Next: Validate</button>
      </div>
    </BookPageLayout>
  );
};

export default Ideate;
