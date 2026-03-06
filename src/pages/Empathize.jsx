import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import BookPageLayout from '../components/BookPageLayout';
import '../styles/bookpage.css';

/**
 * Empathize Page Component
 * Students explore and understand the problem deeply using 5W1H
 * Step 2 of the Design Thinking process
 */
const Empathize = ({ studentData, onSaveData, savedData }) => {
  const navigate = useNavigate();

  // Form state with 5W1H questions
  const [formData, setFormData] = useState({
    who: '',      // Who is facing the problem?
    what: '',     // What happens?
    when: '',     // When does it happen?
    where: '',    // Where does it happen?
    how: '',      // How does it affect them?
    why: '',      // Why is it a problem?
  });
  
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  // Load saved data on mount
  useEffect(() => {
    if (savedData?.empathize) {
      setFormData(savedData.empathize);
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
      // const response = await fetch('/api/empathize', {
      //   method: 'POST',
      //   headers: { 
      //     'Content-Type': 'application/json',
      //     'Authorization': `Bearer ${studentData.token}`
      //   },
      //   body: JSON.stringify({
      //     studentId: studentData.id,
      //     empathize: formData
      //   })
      // });
      // if (!response.ok) throw new Error('Failed to save');

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));

      // Save to parent state
      if (onSaveData) {
        onSaveData('empathize', formData);
      }

      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error) {
      console.error('Error saving empathize data:', error);
    } finally {
      setIsSaving(false);
    }
  };

  /**
   * Navigate to next step
   */
  const handleNext = () => {
    handleSave();
    navigate('/find-user');
  };

  const circles = [
    { name: 'who',   label: 'Explain who is facing the problem',  placeholder: 'Who has this problem...' },
    { name: 'what',  label: 'What is happening to them?',           placeholder: 'What happens to them...' },
    { name: 'when',  label: 'When it happens?',                     placeholder: 'Morning? After school?' },
    { name: 'where', label: 'Where it happens?',                    placeholder: 'At school? At home?' },
    { name: 'how',   label: 'How it affects?',                      placeholder: 'Sad? Frustrated? Bored?' },
    { name: 'why',   label: 'Why was it a problem?',                placeholder: 'Why does this matter?' },
  ];

  return (
    <BookPageLayout
      pageTitle="What is it?"
      pageSubtitle="We are like detectives! We watch and listen to understand how people feel and what they need. Define the problem in a story."
      stripTitle="Empathize & Define"
      stripColor="linear-gradient(175deg,#C0392B 0%,#E74C3C 55%,#C0392B 100%)"
      topChars={[]}
      bottomChars={[]}
      stripIcons={[]}
      step={2}
      celebrate={showSuccess}
      heroCharacter={{
        name: 'Spider-Man',
        alias: 'Peter Parker',
        universe: 'Marvel',
        imgSrc: 'https://i.annihil.us/u/prod/marvel/i/mg/3/50/526548a343e4b/portrait_incredible.jpg',
        powerIcons: [
          { src: 'https://cdn.jsdelivr.net/npm/twemoji@14.0.2/assets/72x72/1f578.png', label: 'Web Shooter' },
          { src: 'https://cdn.jsdelivr.net/npm/twemoji@14.0.2/assets/72x72/1f52c.png', label: 'Spider-Sense' },
          { src: 'https://cdn.jsdelivr.net/npm/twemoji@14.0.2/assets/72x72/1f499.png', label: 'Neighborhood' },
        ],
        accentColor: '#CC1117',
        gradBg: 'linear-gradient(135deg,#090014 0%,#1a0030 50%,#090014 100%)',
        quote: '"With great power comes great responsibility" — including the power to listen.',
        tip: "Peter uses his spider-sense to feel what others cannot. Empathy is YOUR superpower — tune in, watch, and listen deeply to understand the real problem!",
        stepWord: 'EMPATHIZE',
      }}
    >
      <div className="circles-grid">
        {circles.map((c) => (
          <div key={c.name} className="circle-item">
            <span className="circle-label">{c.label}</span>
            <div className="circle-input-wrap">
              <textarea
                name={c.name}
                placeholder={c.placeholder}
                value={formData[c.name]}
                onChange={handleChange}
              />
            </div>
          </div>
        ))}
      </div>

      {showSuccess && (
        <div className="book-success">Saved! You are becoming an empathy expert.</div>
      )}

      <div className="book-btn-group">
        <button className="btn btn-secondary" onClick={() => navigate('/challenge')}>Back</button>
        <button className="btn btn-primary" onClick={handleSave} disabled={isSaving}>
          {isSaving ? 'Saving...' : 'Save'}
        </button>
        <button className="btn btn-success" onClick={handleNext}>Next: Find User</button>
      </div>
    </BookPageLayout>
  );
};

export default Empathize;
