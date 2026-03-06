'use client';

import { useState } from 'react';

export default function Home() {
  const [notation, setNotation] = useState('');
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleRoll = async () => {
    if (!notation.trim()) {
      setError('Please enter a dice notation (e.g., 2d6).');
      return;
    }

    setIsLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await fetch('http://localhost:8000/roll', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ notation }),
      });

      const data = await response.json();

      if (!response.ok) {
        // Handle HTTP errors (e.g., 400 Bad Request)
        setError(data.detail || 'An error occurred while rolling the dice.');
      } else {
        setResult(data);
      }
    } catch (err) {
      setError('Failed to connect to the server. Is the backend running?');
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleRoll();
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 text-white p-4">
      <div className="w-full max-w-md bg-gray-800 rounded-lg shadow-xl p-8 border border-gray-700">
        <h1 className="text-4xl font-bold text-center mb-2 text-blue-400">Dice Roller</h1>
        <p className="text-center text-gray-400 mb-8 text-sm">High-precision rolling engine</p>

        <div className="mb-6">
          <label htmlFor="notation" className="block text-sm font-medium text-gray-300 mb-2">
            Dice Notation (e.g., 2d6+3, 1d20)
          </label>
          <input
            type="text"
            id="notation"
            value={notation}
            onChange={(e) => setNotation(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder="Enter notation..."
            className="w-full px-4 py-3 bg-gray-900 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-white placeholder-gray-500 text-lg"
          />
        </div>

        <button
          onClick={handleRoll}
          disabled={isLoading}
          className={`w-full py-3 px-4 rounded-md font-bold text-white transition-colors duration-200 ${
            isLoading
              ? 'bg-gray-600 cursor-not-allowed'
              : 'bg-blue-600 hover:bg-blue-500'
          }`}
        >
          {isLoading ? 'Rolling...' : 'Roll Dice'}
        </button>

        {error && (
          <div className="mt-6 p-4 bg-red-900/50 border border-red-700 rounded-md text-red-200 text-center">
            <strong>Error:</strong> {error}
          </div>
        )}

        {result && (
          <div className="mt-6 p-6 bg-gray-700/50 border border-gray-600 rounded-md animate-in fade-in duration-300">
            <div className="text-center mb-4">
              <span className="text-gray-400 text-sm uppercase tracking-wider">Total Result</span>
              <div className="text-6xl font-bold text-yellow-400 mt-2">{result.total}</div>
            </div>

            <div className="border-t border-gray-600 pt-4 mt-4">
              <h3 className="text-sm font-semibold text-gray-300 mb-2">Details</h3>
              <div className="bg-gray-900 p-3 rounded border border-gray-700 font-mono text-sm text-green-400">
                {result.details}
              </div>
              <div className="mt-3 text-xs text-gray-500 flex justify-between">
                <span>Rolls: [{result.rolls.join(', ')}]</span>
                <span>Modifier: {result.modifier > 0 ? `+${result.modifier}` : result.modifier}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
