/**
 * api.js — All HTTP calls to the Django backend.
 *
 * VITE_API_URL — set in .env.local:
 *   VITE_API_URL=http://localhost:8000
 */

const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:8000';

// ── Token helpers ─────────────────────────────────────────────────────────────
const STUDENT_TOKEN_KEY = 'dt_student_token';
const TEACHER_TOKEN_KEY = 'dt_teacher_token';

export const saveToken         = (t) => localStorage.setItem(STUDENT_TOKEN_KEY, t);
export const getToken          = ()  => localStorage.getItem(STUDENT_TOKEN_KEY);
export const removeToken       = ()  => localStorage.removeItem(STUDENT_TOKEN_KEY);

export const saveTeacherToken  = (t) => localStorage.setItem(TEACHER_TOKEN_KEY, t);
export const getTeacherToken   = ()  => localStorage.getItem(TEACHER_TOKEN_KEY);
export const removeTeacherToken= ()  => localStorage.removeItem(TEACHER_TOKEN_KEY);

// ── Low-level fetch wrapper ───────────────────────────────────────────────────
async function request(path, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  const json = text ? JSON.parse(text) : {};

  if (!res.ok) {
    const message =
      json?.detail ||
      Object.values(json).flat().join(' ') ||
      `HTTP ${res.status}`;
    throw new Error(message);
  }
  return json;
}

// ── Student auth ──────────────────────────────────────────────────────────────

export async function studentLogin(formData) {
  const data = await request('/api/student/login/', {
    method: 'POST',
    body: {
      name:         formData.name,
      class_code:   formData.className,
      grade:        Number(formData.grade),
      register_no:  formData.registerNo   ?? '',
      parent_name:  formData.parentName   ?? '',
      teacher_name: formData.teacherName  ?? '',
      photo:        formData.photo        ?? '',
    },
  });
  saveToken(data.access);
  return data;
}

export async function loadStudentData() {
  return request('/api/student/saved/', { token: getToken() });
}

export async function savePage(pageKey, data) {
  return request(`/api/student/saved/${pageKey}/`, {
    method: 'POST',
    token:  getToken(),
    body:   { data },
  });
}

export async function updateProfile(profileData) {
  return request('/api/student/me/', {
    method: 'PATCH',
    token:  getToken(),
    body:   profileData,
  });
}

// ── Teacher auth ──────────────────────────────────────────────────────────────

export async function teacherRegister(formData) {
  const data = await request('/api/auth/register/', {
    method: 'POST',
    body: {
      email:       formData.email,
      username:    formData.email,          // use email as username
      first_name:  formData.firstName ?? '',
      last_name:   formData.lastName  ?? '',
      school_name: formData.schoolName ?? '',
      password:    formData.password,
      password2:   formData.password2,
    },
  });
  saveTeacherToken(data.access);
  return data;
}

export async function teacherLogin(formData) {
  const data = await request('/api/auth/login/', {
    method: 'POST',
    body: { email: formData.email, password: formData.password },
  });
  saveTeacherToken(data.access);
  return data;
}

// ── Teacher — classroom & team management ─────────────────────────────────────

export const getClassrooms = () =>
  request('/api/classrooms/', { token: getTeacherToken() });

export const createClassroom = (name) =>
  request('/api/classrooms/', { method: 'POST', token: getTeacherToken(), body: { name } });

export const deleteClassroom = (id) =>
  request(`/api/classrooms/${id}/`, { method: 'DELETE', token: getTeacherToken() });

export const getPerformance = (classroomId, teamId) => {
  const qs = teamId ? `?team_id=${teamId}` : '';
  return request(`/api/classrooms/${classroomId}/performance/${qs}`, { token: getTeacherToken() });
};

export const getTeams = (classroomId) =>
  request(`/api/classrooms/${classroomId}/teams/`, { token: getTeacherToken() });

export const createTeam = (classroomId, name) =>
  request(`/api/classrooms/${classroomId}/teams/`, {
    method: 'POST', token: getTeacherToken(), body: { name },
  });

export const deleteTeam = (classroomId, teamId) =>
  request(`/api/classrooms/${classroomId}/teams/${teamId}/`, {
    method: 'DELETE', token: getTeacherToken(),
  });

export const assignStudentsToTeam = (classroomId, teamId, studentIds) =>
  request(`/api/classrooms/${classroomId}/teams/${teamId}/assign/`, {
    method: 'POST', token: getTeacherToken(), body: { student_ids: studentIds },
  });
