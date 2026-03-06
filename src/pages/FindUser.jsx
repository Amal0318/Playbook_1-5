import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import BookPageLayout from '../components/BookPageLayout';
import '../styles/bookpage.css';

/**
 * FindUser Page Component
 * Students create a profile of their target user
 * Step 3 of the Design Thinking process
 */
const FindUser = ({ studentData, onSaveData, savedData }) => {
  const navigate = useNavigate();

  // User profile state
  const [formData, setFormData] = useState({
    userName: '',
    userAge: '',
    problemFaced: '',
    howTheyFeel: '',
    whenProblemHappens: '',
    whatTheyWishFor: '',
  });
  
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  // Load saved data on mount
  useEffect(() => {
    if (savedData?.findUser) {
      setFormData(savedData.findUser);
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
      // const response = await fetch('/api/find-user', {
      //   method: 'POST',
      //   headers: { 
      //     'Content-Type': 'application/json',
      //     'Authorization': `Bearer ${studentData.token}`
      //   },
      //   body: JSON.stringify({
      //     studentId: studentData.id,
      //     userProfile: formData
      //   })
      // });
      // if (!response.ok) throw new Error('Failed to save');

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));

      // Save to parent state
      if (onSaveData) {
        onSaveData('findUser', formData);
      }

      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error) {
      console.error('Error saving user data:', error);
    } finally {
      setIsSaving(false);
    }
  };

  /**
   * Navigate to next step
   */
  const handleNext = () => {
    handleSave();
    navigate('/feelings');
  };

  return (
    <BookPageLayout
      pageTitle="Find a User"
      pageSubtitle="Create a profile of the person you want to help! Who are they?"
      stripTitle="Find a User"
      stripColor="linear-gradient(175deg,#B7791F 0%,#D69E2E 55%,#B7791F 100%)"
      topChars={[]}
      bottomChars={[]}
      stripIcons={[]}
      step={3}
      celebrate={showSuccess}
      heroCharacter={{
        name: 'Batman',
        alias: 'Bruce Wayne',
        universe: 'DC',
        imgSrc: 'https://upload.wikimedia.org/wikipedia/en/1/1b/Batman_%28circa_2016%29.png',
        powerIcons: [
          { src: 'https://cdn.jsdelivr.net/npm/twemoji@14.0.2/assets/72x72/1f526.png', label: 'Bat-Signal' },
          { src: 'https://cdn.jsdelivr.net/npm/twemoji@14.0.2/assets/72x72/1f50d.png', label: 'Detective' },
          { src: 'https://cdn.jsdelivr.net/npm/twemoji@14.0.2/assets/72x72/1f9e9.png', label: 'Strategy' },
        ],
        accentColor: '#F5C518',
        gradBg: 'linear-gradient(135deg,#080808 0%,#1c1c00 50%,#080808 100%)',
        quote: '"I am the world\'s greatest detective." Who needs YOUR protection?',
        tip: "Batman studies every person in Gotham. Your mission: profile your user — who are they, what do they need, and how can you protect them from their problem?",
        stepWord: 'FIND USER',
      }}
    >
      <div className="form-row">
              <div className="input-card input-card-blue">
                <label className="input-label">
                  Name
                  User's Name
                </label>
                <input
                  type="text"
                  name="userName"
                  className="input-text"
                  placeholder="Give them a fun name! (e.g., Super Sam)"
                  value={formData.userName}
                  onChange={handleChange}
                />
              </div>

              <div className="input-card input-card-green">
                <label className="input-label">
                  Age
                  User's Age
                </label>
                <input
                  type="text"
                  name="userAge"
                  className="input-text"
                  placeholder="How old are they? (e.g., 8 years old)"
                  value={formData.userAge}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="input-card input-card-red">
              <label className="input-label">
                  <span className="label-emoji">!</span>
                What problem do they face?
              </label>
              <textarea
                name="problemFaced"
                className="input-textarea"
                placeholder="Describe the main problem they have..."
                value={formData.problemFaced}
                onChange={handleChange}
                rows={3}
              />
            </div>

            <div className="input-card input-card-pink">
              <label className="input-label">
                How do they feel?
              </label>
              <textarea
                name="howTheyFeel"
                className="input-textarea"
                placeholder="Are they sad, frustrated, confused, worried...?"
                value={formData.howTheyFeel}
                onChange={handleChange}
                rows={2}
              />
            </div>

            <div className="input-card input-card-orange">
              <label className="input-label">
                When does the problem happen?
              </label>
              <textarea
                name="whenProblemHappens"
                className="input-textarea"
                placeholder="At school? At home? In the morning? After lunch?"
                value={formData.whenProblemHappens}
                onChange={handleChange}
                rows={2}
              />
            </div>

            <div className="input-card input-card-purple">
              <label className="input-label">
                What do they wish for?
              </label>
              <textarea
                name="whatTheyWishFor"
                className="input-textarea"
                placeholder="What would make them happy? What solution do they dream of?"
                value={formData.whatTheyWishFor}
                onChange={handleChange}
                rows={3}
              />
            </div>

      {showSuccess && <div className="book-success">Saved! You found your user.</div>}

      <div className="book-btn-group">
        <button className="btn btn-secondary" onClick={() => navigate('/empathize')}>Back</button>
        <button className="btn btn-primary" onClick={handleSave} disabled={isSaving}>
          {isSaving ? 'Saving...' : 'Save'}
        </button>
        <button className="btn btn-success" onClick={handleNext}>Next: Feelings</button>
      </div>
    </BookPageLayout>
  );
};

export default FindUser;
