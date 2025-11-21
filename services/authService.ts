import { User, QuizRecord, Chapter, INITIAL_CHAPTERS } from '../types';

const USERS_KEY = 'aops_users';
const PROGRESS_PREFIX = 'aops_progress_';
const SCORES_PREFIX = 'aops_scores_';

// Helper to get all users
export const getAllUsers = (): User[] => {
  const usersStr = localStorage.getItem(USERS_KEY);
  return usersStr ? JSON.parse(usersStr) : [];
};

// Validate password: >6 chars, has number and letter
export const validatePassword = (password: string): boolean => {
  const hasLetter = /[a-zA-Z]/.test(password);
  const hasNumber = /\d/.test(password);
  return password.length >= 6 && hasLetter && hasNumber;
};

export const registerUser = (email: string, password: string): { success: boolean; message?: string } => {
  if (!validatePassword(password)) {
    return { success: false, message: 'Password must be at least 6 characters and include both letters and numbers.' };
  }

  const users = getAllUsers();
  if (users.find(u => u.email === email)) {
    return { success: false, message: 'User already exists.' };
  }

  // Save user credentials (in a real app, never save plain text passwords)
  // We are mocking this, so we'll just store the user metadata in the public list
  // and handle password checking via a separate mapping or just simplified here for the prototype.
  // For this prototype, we will store a simple auth object in LS.
  const authDB = JSON.parse(localStorage.getItem('aops_auth_db') || '{}');
  authDB[email] = password;
  localStorage.setItem('aops_auth_db', JSON.stringify(authDB));

  const newUser: User = {
    email,
    isAdmin: false,
    createdAt: Date.now(),
  };

  users.push(newUser);
  localStorage.setItem(USERS_KEY, JSON.stringify(users));

  // Initialize progress
  localStorage.setItem(PROGRESS_PREFIX + email, JSON.stringify(INITIAL_CHAPTERS));
  localStorage.setItem(SCORES_PREFIX + email, JSON.stringify([]));

  return { success: true };
};

export const loginUser = (email: string, password: string): { success: boolean; user?: User; message?: string } => {
  // Check Admin
  if (email === 'admin' && password === 'user7101') {
    return {
      success: true,
      user: { email: 'admin', isAdmin: true, createdAt: 0 }
    };
  }

  const authDB = JSON.parse(localStorage.getItem('aops_auth_db') || '{}');
  if (authDB[email] === password) {
    const users = getAllUsers();
    const user = users.find(u => u.email === email);
    return { success: true, user: user || { email, isAdmin: false, createdAt: Date.now() } };
  }

  return { success: false, message: 'Invalid email or password.' };
};

export const getUserProgress = (email: string): Chapter[] => {
  const data = localStorage.getItem(PROGRESS_PREFIX + email);
  return data ? JSON.parse(data) : INITIAL_CHAPTERS;
};

export const saveUserProgress = (email: string, chapters: Chapter[]) => {
  localStorage.setItem(PROGRESS_PREFIX + email, JSON.stringify(chapters));
};

export const getUserScores = (email: string): QuizRecord[] => {
  const data = localStorage.getItem(SCORES_PREFIX + email);
  return data ? JSON.parse(data) : [];
};

export const addUserScore = (email: string, record: QuizRecord) => {
  const scores = getUserScores(email);
  scores.push(record);
  localStorage.setItem(SCORES_PREFIX + email, JSON.stringify(scores));
};

export const getUserLevel = (email: string): number => {
  const progress = getUserProgress(email);
  // Level is the count of completed chapters + 1, or just the index of the first locked one + 1.
  const completedCount = progress.filter(c => c.isCompleted).length;
  return completedCount + 1;
}
