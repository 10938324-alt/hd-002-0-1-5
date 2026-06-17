import { initialSkills } from '../data/options';

const STORAGE_KEY = 'community-skill-swap-skills';
const USER_KEY = 'community-skill-swap-current-user';
const VIEW_STATE_KEY = 'community-skill-swap-view-state';

export function loadSkills() {
  try {
    const storedSkills = localStorage.getItem(STORAGE_KEY);
    if (!storedSkills) {
      saveSkills(initialSkills);
      return initialSkills;
    }

    const parsed = JSON.parse(storedSkills);
    return Array.isArray(parsed) ? parsed : initialSkills;
  } catch (error) {
    console.warn('Unable to read local skill data.', error);
    return initialSkills;
  }
}

export function saveSkills(skills) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(skills));
}

export function resetSkills() {
  saveSkills(initialSkills);
  return initialSkills;
}

export function loadCurrentUser() {
  try {
    return localStorage.getItem(USER_KEY) || '';
  } catch (error) {
    console.warn('Unable to read current user.', error);
    return '';
  }
}

export function saveCurrentUser(userName) {
  localStorage.setItem(USER_KEY, userName);
}

export function loadViewState() {
  try {
    const stored = localStorage.getItem(VIEW_STATE_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch (error) {
    console.warn('Unable to read view state.', error);
    return null;
  }
}

export function saveViewState(state) {
  localStorage.setItem(VIEW_STATE_KEY, JSON.stringify(state));
}
