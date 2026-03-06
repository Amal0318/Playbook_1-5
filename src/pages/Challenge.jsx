import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import BookPageLayout from '../components/BookPageLayout';
import '../styles/bookpage.css';

/**
 * Challenge Page Component
 * Students define "Our Big Challenge" - the problem they want to solve
 * Step 1 of the Design Thinking process
 */
const Challenge = ({ studentData, onSaveData, savedData }) => {
  const navigate = useNavigate();

  // Form state - initialize from saved data if available
  const [formData, setFormData] = useState({
    userProblem: '',
    whyItHelps: '',
  });
  
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  // Load saved data on mount
  useEffect(() => {
    if (savedData?.challenge) {
      setFormData(savedData.challenge);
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
      // const response = await fetch('/api/challenge', {
      //   method: 'POST',
      //   headers: { 
      //     'Content-Type': 'application/json',
      //     'Authorization': `Bearer ${studentData.token}`
      //   },
      //   body: JSON.stringify({
      //     studentId: studentData.id,
      //     challenge: formData
      //   })
      // });
      // if (!response.ok) throw new Error('Failed to save');

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));

      // Save to parent state
      if (onSaveData) {
        onSaveData('challenge', formData);
      }

      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error) {
      console.error('Error saving challenge:', error);
      // TODO: Show error message to user
    } finally {
      setIsSaving(false);
    }
  };

  /**
   * Navigate to next step
   */
  const handleNext = () => {
    handleSave();
    navigate('/empathize');
  };

  return (
    <BookPageLayout
      pageTitle="Our Big Challenge!"
      pageSubtitle="What problem do you want to solve? Let’s make the world better!"
      stripTitle="Start the Challenge"
      stripColor="linear-gradient(175deg,#B71C1C 0%,#E53E3E 55%,#B71C1C 100%)"
      topChars={[]}
      bottomChars={[]}
      stripIcons={[]}
      step={1}
      celebrate={showSuccess}
      heroCharacter={{
        name: 'Iron Man',
        alias: 'Tony Stark',
        universe: 'Marvel',
        imgSrc: 'https://i.annihil.us/u/prod/marvel/i/mg/9/c0/527bb7b37ff55/portrait_incredible.jpg',
        powerIcons: [
          { src: 'https://cdn.jsdelivr.net/npm/twemoji@14.0.2/assets/72x72/26a1.png',  label: 'Repulsor' },
          { src: 'https://cdn.jsdelivr.net/npm/twemoji@14.0.2/assets/72x72/1f527.png', label: 'Engineering' },
          { src: 'https://cdn.jsdelivr.net/npm/twemoji@14.0.2/assets/72x72/1f916.png', label: 'JARVIS AI' },
        ],
        accentColor: '#FF8C00',
        gradBg: 'linear-gradient(135deg,#1a0500 0%,#3d1000 50%,#1a0500 100%)',
        quote: '"I am Iron Man." — I found a problem and I built the solution.',
        tip: "Stark didn't wait for someone to fix the world. He defined his challenge and got to work. What BIG problem will YOU solve? Write it down — make it real!",
        stepWord: 'CHALLENGE',
      }}
    >
      <div className="book-card book-card-red">
        <div className="book-card-label">
          What is the User Problem?
        </div>
        <p className="book-card-hint">Describe the problem someone is facing. What makes them sad or frustrated?</p>
        <textarea
          name="userProblem"
          placeholder="Example: Kids in my school don’t have enough books to read..."
          value={formData.userProblem}
          onChange={handleChange}
          rows={4}
        />
      </div>

      <div className="book-card book-card-green">
        <div className="book-card-label">
          Why Does Solving This Help?
        </div>
        <p className="book-card-hint">How will solving this problem make things better?</p>
        <textarea
          name="whyItHelps"
          placeholder="Example: If kids have more books, they can learn and have fun reading..."
          value={formData.whyItHelps}
          onChange={handleChange}
          rows={4}
        />
      </div>

      {showSuccess && (
        <div className="book-success">Saved! Your challenge is ready.</div>
      )}

      <div className="book-btn-group">
        <button className="btn btn-secondary" onClick={() => navigate('/dashboard')}>Dashboard</button>
        <button className="btn btn-primary" onClick={handleSave} disabled={isSaving}>
          {isSaving ? 'Saving...' : 'Save'}
        </button>
        <button className="btn btn-success" onClick={handleNext}>Next: Empathize</button>
      </div>
    </BookPageLayout>
  );
};

export default Challenge;

