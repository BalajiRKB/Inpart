import { useState } from 'react';

interface Props {
  onStart: (role: string) => void;
}

export const RoleSelector = ({ onStart }: Props) => {
  const [role, setRole] = useState('nodejs');

  return (
    <div className="max-w-md mx-auto mt-20 p-6 bg-white rounded-xl shadow-lg border border-gray-100">
      <h1 className="text-2xl font-bold mb-4 text-center text-gray-800">Start Interview</h1>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Select Role</label>
          <select 
            value={role} 
            onChange={(e) => setRole(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 outline-none"
          >
            <option value="nodejs">Node.js Senior Engineer</option>
            <option value="react">React Senior Engineer</option>
            <option value="system_design">System Design</option>
          </select>
        </div>
        <button 
          onClick={() => onStart(role)}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-md transition duration-200"
        >
          Start Session
        </button>
      </div>
    </div>
  );
};