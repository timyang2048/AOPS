import React, { useEffect, useState } from 'react';
import { User, QuizRecord } from '../types';
import { getAllUsers, getUserLevel, getUserScores } from '../services/authService';

interface AdminDashboardProps {
  onLogout: () => void;
}

interface UserData extends User {
  level: number;
  lastScore?: QuizRecord;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ onLogout }) => {
  const [usersData, setUsersData] = useState<UserData[]>([]);

  useEffect(() => {
    const users = getAllUsers();
    const detailedUsers = users.map(user => {
      const scores = getUserScores(user.email);
      const lastScore = scores.length > 0 ? scores[scores.length - 1] : undefined;
      const level = getUserLevel(user.email);
      return { ...user, level, lastScore };
    });
    setUsersData(detailedUsers);
  }, []);

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-gray-900 text-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🛡️</span>
            <h1 className="text-xl font-bold">Admin Dashboard</h1>
          </div>
          <button 
            onClick={onLogout}
            className="bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded-lg text-sm transition"
          >
            Logout
          </button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-200">
          <div className="p-6 border-b border-gray-100 bg-gray-50">
            <h2 className="text-lg font-bold text-gray-800">Student Progress Report</h2>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-600">
              <thead className="bg-gray-100 text-gray-700 uppercase text-xs font-bold">
                <tr>
                  <th className="px-6 py-4">User / Email</th>
                  <th className="px-6 py-4">Current Level</th>
                  <th className="px-6 py-4">Joined Date</th>
                  <th className="px-6 py-4">Latest Quiz Activity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {usersData.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-8 text-center text-gray-400">
                      No registered users yet.
                    </td>
                  </tr>
                ) : (
                  usersData.map((user) => (
                    <tr key={user.email} className="hover:bg-gray-50 transition">
                      <td className="px-6 py-4 font-medium text-gray-900">
                        {user.email}
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          Level {user.level}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4">
                        {user.lastScore ? (
                          <div>
                            <div className="font-medium text-gray-800">{user.lastScore.chapterTitle}</div>
                            <div className="text-xs mt-1">
                              Score: <span className={user.lastScore.passed ? "text-green-600 font-bold" : "text-red-500"}>
                                {user.lastScore.score}/{user.lastScore.totalQuestions}
                              </span>
                              <span className="text-gray-400 mx-2">•</span>
                              {new Date(user.lastScore.timestamp).toLocaleDateString()}
                            </div>
                          </div>
                        ) : (
                          <span className="text-gray-400 italic">No quizzes taken</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
