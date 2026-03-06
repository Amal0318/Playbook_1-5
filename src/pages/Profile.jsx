import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import CharacterPlaceholder from '../components/CharacterPlaceholder';
import { getDialogue } from '../data/dialogues';
import '../styles/profile.css';

/**
 * Profile Settings Page
 * Students can view and update their class, register number,
 * parent name and teacher name.
 */
const Profile = ({ studentData, onUpdateProfile }) => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [photo, setPhoto] = useState(studentData?.photo || null);

  const [form, setForm] = useState({
    className:    studentData?.className    || '',
    registerNo:   studentData?.registerNo   || '',
    parentName:   studentData?.parentName   || '',
    teacherName:  studentData?.teacherName  || '',
  });
  const [saved, setSaved] = useState(false);

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target.result;
      setPhoto(dataUrl);
      setSaved(false);
      // Save photo immediately into parent state
      onUpdateProfile({ photo: dataUrl });
    };
    reader.readAsDataURL(file);
  };

  const handleChange = (e) => {
    setSaved(false);
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    onUpdateProfile({ ...form, photo });
    setSaved(true);
  };

  return (
    <div className="profile-page page-container">
      <CharacterPlaceholder
        variant="overlay"
        character="?"
        side="right"
        tip="You're awesome! Keep your hero info up to date!"
        label="Profile mascot"
      />

      <div className="profile-header">
        <h1 className="profile-title">
          My Profile
        </h1>
        <p className="profile-subtitle">Keep your hero info up to date!</p>
      </div>

      <div className="profile-card">
        {/* Hero summary with photo picker */}
        <div className="profile-hero-row">
          <div className="profile-photo-wrap" onClick={() => fileInputRef.current?.click()} title="Tap to change photo">
            {photo
              ? <img src={photo} alt="Profile" className="profile-photo" />
              : <span className="profile-avatar">?</span>
            }
            <span className="profile-photo-edit">+</span>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="profile-file-input"
              onChange={handlePhotoChange}
            />
          </div>
          <div>
            <p className="profile-hero-name">{studentData?.name || 'Hero'}</p>
            <p className="profile-hero-grade">Grade {studentData?.grade || '—'}</p>
            {studentData?.team_name && (
              <p className="profile-hero-team">Team: {studentData.team_name}</p>
            )}
            <p className="profile-photo-hint">Tap photo to change</p>
          </div>
        </div>

        <form className="profile-form" onSubmit={handleSave}>

          <div className="profile-field">
            <label className="profile-label">
              <span className="field-icon">SCH</span> Class / Section
            </label>
            <input
              className="profile-input"
              type="text"
              name="className"
              placeholder="e.g. 3-B  or  Grade 4 Sunflower"
              value={form.className}
              onChange={handleChange}
              maxLength={40}
            />
          </div>

          <div className="profile-field">
            <label className="profile-label">
              <span className="field-icon">#</span> Register Number
            </label>
            <input
              className="profile-input"
              type="text"
              name="registerNo"
              placeholder="e.g. 2024-0042"
              value={form.registerNo}
              onChange={handleChange}
              maxLength={20}
            />
          </div>

          <div className="profile-field">
            <label className="profile-label">
              <span className="field-icon">FAM</span> Parent / Guardian Name
            </label>
            <input
              className="profile-input"
              type="text"
              name="parentName"
              placeholder="e.g. Mrs. Priya Rajan"
              value={form.parentName}
              onChange={handleChange}
              maxLength={50}
            />
          </div>

          <div className="profile-field">
            <label className="profile-label">
              <span className="field-icon">TCH</span> Teacher Name
            </label>
            <input
              className="profile-input"
              type="text"
              name="teacherName"
              placeholder="e.g. Mr. Arjun Kumar"
              value={form.teacherName}
              onChange={handleChange}
              maxLength={50}
            />
          </div>

          <div className="profile-actions">
            <button type="submit" className="profile-save-btn">
              {saved ? 'Saved!' : 'Save Profile'}
            </button>
            <button
              type="button"
              className="profile-back-btn"
              onClick={() => navigate('/dashboard')}
            >
              ← Back to Dashboard
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

export default Profile;
