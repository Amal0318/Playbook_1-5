import { useState, useEffect } from 'react';
import {
  getClassrooms, createClassroom, deleteClassroom,
  getTeams, createTeam, deleteTeam, assignStudentsToTeam,
  getPerformance, removeTeacherToken,
} from '../utils/api';
import '../styles/teacherdashboard.css';

const TABS = ['Classrooms', 'Performance', 'Teams'];

export default function TeacherDashboard({ teacherData, onTeacherLogout }) {
  /* ── top-level state ── */
  const [tab, setTab]                   = useState('Classrooms');
  const [classrooms, setClassrooms]     = useState([]);
  const [activeRoom, setActiveRoom]     = useState(null);

  /* classrooms view */
  const [newRoomName, setNewRoomName]   = useState('');
  const [newRoomCode, setNewRoomCode]   = useState('');
  const [roomError, setRoomError]       = useState('');
  const [roomLoading, setRoomLoading]   = useState(false);

  /* teams view */
  const [teams, setTeams]               = useState([]);
  const [perfStudents, setPerfStudents] = useState([]);
  const [newTeamName, setNewTeamName]   = useState('');
  const [teamError, setTeamError]       = useState('');
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [assignMap, setAssignMap]       = useState({});   // studentId -> checked
  const [assigning, setAssigning]       = useState(false);

  /* performance view */
  const [perfFilter, setPerfFilter]     = useState('');   // team_id filter
  const [perfData, setPerfData]         = useState([]);
  const [perfLoading, setPerfLoading]   = useState(false);

  /* ── load classrooms once ── */
  useEffect(() => {
    loadClassrooms();
  }, []);

  /* when activeRoom changes, load teams + performance */
  useEffect(() => {
    if (!activeRoom) return;
    loadTeams();
    loadPerformance();
  }, [activeRoom]);

  /* reload performance when filter changes */
  useEffect(() => {
    if (activeRoom && tab === 'Performance') loadPerformance();
  }, [perfFilter, tab]);

  async function loadClassrooms() {
    try {
      const data = await getClassrooms();
      setClassrooms(data);
      if (data.length > 0 && !activeRoom) setActiveRoom(data[0]);
    } catch { /* no-op */ }
  }

  async function loadTeams() {
    try {
      const data = await getTeams(activeRoom.id);
      setTeams(data);
    } catch { setTeams([]); }
  }

  async function loadPerformance(teamId) {
    setPerfLoading(true);
    try {
      const tid = teamId !== undefined ? teamId : (perfFilter || undefined);
      const data = await getPerformance(activeRoom.id, tid || undefined);
      setPerfData(data.students || []);
      setPerfStudents(data.students || []);
    } catch { setPerfData([]); setPerfStudents([]); }
    finally { setPerfLoading(false); }
  }

  /* ──────────────────────────────────────────────────
     CLASSROOM ACTIONS
  ────────────────────────────────────────────────── */
  async function handleCreateRoom(e) {
    e.preventDefault();
    if (!newRoomName.trim() || !newRoomCode.trim()) {
      setRoomError('Both fields are required.'); return;
    }
    setRoomLoading(true); setRoomError('');
    try {
      const room = await createClassroom({ name: newRoomName.trim(), class_code: newRoomCode.trim() });
      setClassrooms(prev => [...prev, room]);
      setActiveRoom(room);
      setNewRoomName(''); setNewRoomCode('');
    } catch (err) {
      setRoomError(err.message || 'Could not create classroom.');
    } finally { setRoomLoading(false); }
  }

  async function handleDeleteRoom(id) {
    if (!window.confirm('Delete this classroom and all its data?')) return;
    await deleteClassroom(id);
    const next = classrooms.filter(r => r.id !== id);
    setClassrooms(next);
    setActiveRoom(next[0] || null);
  }

  /* ──────────────────────────────────────────────────
     TEAM ACTIONS
  ────────────────────────────────────────────────── */
  async function handleCreateTeam(e) {
    e.preventDefault();
    if (!newTeamName.trim()) { setTeamError('Team name required.'); return; }
    setTeamError('');
    try {
      const t = await createTeam(activeRoom.id, { name: newTeamName.trim() });
      setTeams(prev => [...prev, t]);
      setNewTeamName('');
    } catch (err) { setTeamError(err.message || 'Could not create team.'); }
  }

  async function handleDeleteTeam(teamId) {
    if (!window.confirm('Delete this team? Students will be unassigned.')) return;
    await deleteTeam(activeRoom.id, teamId);
    setTeams(prev => prev.filter(t => t.id !== teamId));
    if (selectedTeam?.id === teamId) setSelectedTeam(null);
  }

  function openAssign(team) {
    setSelectedTeam(team);
    const map = {};
    perfStudents.forEach(s => { map[s.id] = s.team === team.name; });
    setAssignMap(map);
  }

  async function handleAssign() {
    setAssigning(true);
    const ids = Object.entries(assignMap).filter(([,v]) => v).map(([k]) => parseInt(k));
    try {
      await assignStudentsToTeam(activeRoom.id, selectedTeam.id, ids);
      setSelectedTeam(null);
      await loadPerformance();
      await loadTeams();
    } catch (err) { alert(err.message || 'Assignment failed.'); }
    finally { setAssigning(false); }
  }

  /* ── logout ── */
  function handleLogout() {
    removeTeacherToken();
    onTeacherLogout();
  }

  /* ──────────────────────────────────────────────────
     RENDER HELPERS
  ────────────────────────────────────────────────── */
  function renderClassrooms() {
    return (
      <div className="td-section">
        <h2 className="td-section-title">My Classrooms</h2>

        <form className="td-room-form" onSubmit={handleCreateRoom}>
          <input
            className="td-input"
            placeholder="Classroom name (e.g. Grade 3 – Sunshine)"
            value={newRoomName}
            onChange={e => setNewRoomName(e.target.value)}
          />
          <input
            className="td-input"
            placeholder="Class code (e.g. SUN2025)"
            value={newRoomCode}
            onChange={e => setNewRoomCode(e.target.value)}
          />
          <button className="td-btn td-btn--primary" disabled={roomLoading}>
            {roomLoading ? 'Creating…' : '+ New Classroom'}
          </button>
        </form>
        {roomError && <p className="td-error">{roomError}</p>}

        {classrooms.length === 0 && (
          <p className="td-empty">No classrooms yet — create one above!</p>
        )}
        <div className="td-room-grid">
          {classrooms.map(room => (
            <div
              key={room.id}
              className={`td-room-card${activeRoom?.id === room.id ? ' td-room-card--active' : ''}`}
              onClick={() => setActiveRoom(room)}
            >
              <span className="td-room-icon">SCH</span>
              <div className="td-room-info">
                <strong>{room.name}</strong>
                <small>Code: {room.class_code} · {room.student_count ?? 0} students</small>
              </div>
              <button
                className="td-btn-icon td-btn-icon--danger"
                onClick={e => { e.stopPropagation(); handleDeleteRoom(room.id); }}
                title="Delete classroom"
              >X</button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  function renderPerformance() {
    if (!activeRoom) return <p className="td-empty">Select a classroom first.</p>;
    return (
      <div className="td-section">
        <h2 className="td-section-title">Performance — {activeRoom.name}</h2>

        {/* Team filter */}
        <div className="td-perf-filters">
          <label className="td-label">Filter by team</label>
          <select
            className="td-select"
            value={perfFilter}
            onChange={e => setPerfFilter(e.target.value)}
          >
            <option value="">All teams</option>
            {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </div>

        {perfLoading ? (
          <p className="td-empty">Loading…</p>
        ) : perfData.length === 0 ? (
          <p className="td-empty">No students yet.</p>
        ) : (
          <div className="td-table-wrap">
            <table className="td-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Grade</th>
                  <th>Team</th>
                  <th>Pages Saved</th>
                  <th>Stars</th>
                  <th>Completion</th>
                </tr>
              </thead>
              <tbody>
                {perfData.map(s => (
                  <tr key={s.id}>
                    <td>{s.name}</td>
                    <td>{s.grade}</td>
                    <td>
                      <span className="td-team-badge">
                        {s.team || <em className="td-muted">—</em>}
                      </span>
                    </td>
                    <td>{s.pages_saved}</td>
                    <td>{s.star_count}</td>
                    <td>
                      <div className="td-prog-wrap">
                        <div
                          className="td-prog-fill"
                          style={{ width: `${s.completion_pct}%` }}
                        />
                        <span className="td-prog-label">{s.completion_pct}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  }

  function renderTeams() {
    if (!activeRoom) return <p className="td-empty">Select a classroom first.</p>;
    return (
      <div className="td-section">
        <h2 className="td-section-title">Teams — {activeRoom.name}</h2>

        <form className="td-team-form" onSubmit={handleCreateTeam}>
          <input
            className="td-input"
            placeholder="New team name (e.g. Team Alpha)"
            value={newTeamName}
            onChange={e => setNewTeamName(e.target.value)}
          />
          <button className="td-btn td-btn--primary">+ Add Team</button>
        </form>
        {teamError && <p className="td-error">{teamError}</p>}

        {teams.length === 0 && <p className="td-empty">No teams yet.</p>}
        <div className="td-team-list">
          {teams.map(team => (
            <div key={team.id} className="td-team-card">
              <span className="td-team-name">{team.name}</span>
              <span className="td-team-count">{team.student_count} students</span>
              <div className="td-team-actions">
                <button className="td-btn td-btn--secondary" onClick={() => openAssign(team)}>
                  Assign Students
                </button>
                <button className="td-btn-icon td-btn-icon--danger" onClick={() => handleDeleteTeam(team.id)}>
                  X
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Assign modal */}
        {selectedTeam && (
          <div className="td-modal-overlay" onClick={() => setSelectedTeam(null)}>
            <div className="td-modal" onClick={e => e.stopPropagation()}>
              <h3 className="td-modal-title">Assign students to "{selectedTeam.name}"</h3>
              <div className="td-assign-list">
                {perfStudents.length === 0
                  ? <p className="td-empty">No students in this classroom yet.</p>
                  : perfStudents.map(s => (
                    <label key={s.id} className="td-assign-row">
                      <input
                        type="checkbox"
                        checked={!!assignMap[s.id]}
                        onChange={e => setAssignMap(prev => ({ ...prev, [s.id]: e.target.checked }))}
                      />
                      <span>{s.name}</span>
                      {s.team && s.team !== selectedTeam.name && (
                        <small className="td-muted">(currently in {s.team})</small>
                      )}
                    </label>
                  ))
                }
              </div>
              <div className="td-modal-footer">
                <button className="td-btn td-btn--secondary" onClick={() => setSelectedTeam(null)}>
                  Cancel
                </button>
                <button className="td-btn td-btn--primary" onClick={handleAssign} disabled={assigning}>
                  {assigning ? 'Saving…' : 'Save Assignment'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  /* ── MAIN RENDER ── */
  return (
    <div className="td-page">
      {/* Sidebar */}
      <aside className="td-sidebar">
        <div className="td-sidebar-top">
          <span className="td-logo">DT</span>
          <span className="td-logo-text">Teacher Hub</span>
        </div>

        <nav className="td-nav">
          {TABS.map(t => (
            <button
              key={t}
              className={`td-nav-item${tab === t ? ' td-nav-item--active' : ''}`}
              onClick={() => setTab(t)}
            >
              {t === 'Classrooms' && 'CL '}
              {t === 'Performance' && 'PF '}
              {t === 'Teams' && 'TM '}
              {t}
            </button>
          ))}
        </nav>

        {/* Classroom quick-switch */}
        {classrooms.length > 1 && (
          <div className="td-room-switch">
            <p className="td-label">Active Classroom</p>
            <select
              className="td-select"
              value={activeRoom?.id || ''}
              onChange={e => {
                const room = classrooms.find(r => r.id === parseInt(e.target.value));
                setActiveRoom(room);
              }}
            >
              {classrooms.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          </div>
        )}

        <div className="td-sidebar-bottom">
          <div className="td-teacher-info">
            <span className="td-teacher-avatar">T</span>
            <div>
              <strong>{teacherData?.name || teacherData?.email || 'Teacher'}</strong>
              <small>{teacherData?.school || ''}</small>
            </div>
          </div>
          <button className="td-logout" onClick={handleLogout}>Logout</button>
        </div>
      </aside>

      {/* Main content */}
      <main className="td-main">
        {tab === 'Classrooms'  && renderClassrooms()}
        {tab === 'Performance' && renderPerformance()}
        {tab === 'Teams'       && renderTeams()}
      </main>
    </div>
  );
}
