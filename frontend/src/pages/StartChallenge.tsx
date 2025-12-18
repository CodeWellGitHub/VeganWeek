import { useState } from "react";
import { Rocket, Calendar, Info } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface StartChallengeProps {
  veganChallenge: any;
  onChallengeStarted: () => void;
}

export function StartChallenge({ veganChallenge, onChallengeStarted }: StartChallengeProps) {
  const [duration, setDuration] = useState(7);
  const navigate = useNavigate();

  const handleStart = async () => {
    try {
      await veganChallenge.startChallenge(duration);
      // Wait a bit for the transaction to be mined and state to update
      setTimeout(async () => {
        await veganChallenge.refreshChallengeConfig();
        onChallengeStarted();
        // Force navigation to dashboard after state update
        setTimeout(() => {
          navigate("/");
        }, 500);
      }, 3000);
    } catch (error) {
      console.error("Failed to start challenge:", error);
    }
  };

  const durationOptions = [
    { days: 3, label: "3 Days", description: "Weekend Challenge" },
    { days: 7, label: "7 Days", description: "One Week Challenge" },
    { days: 14, label: "14 Days", description: "Two Weeks Challenge" },
    { days: 30, label: "30 Days", description: "Monthly Challenge" },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center p-8">
      <div className="max-w-2xl w-full">
        <div className="bg-white rounded-3xl shadow-2xl p-10">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-vegan-500 to-vegan-600 rounded-full mb-6">
              <Rocket className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-gray-800 mb-3">
              Start Your Challenge
            </h1>
            <p className="text-lg text-gray-600">
              Choose your challenge duration and begin your vegan journey
            </p>
          </div>

          {/* Duration Selection */}
          <div className="mb-8">
            <label className="block text-sm font-semibold text-gray-700 mb-4">
              Select Challenge Duration
            </label>
            <div className="grid grid-cols-2 gap-4">
              {durationOptions.map((option) => (
                <button
                  key={option.days}
                  onClick={() => setDuration(option.days)}
                  className={`p-6 rounded-xl border-2 transition-all ${
                    duration === option.days
                      ? "border-vegan-600 bg-vegan-50 shadow-lg"
                      : "border-gray-200 hover:border-vegan-300 hover:bg-gray-50"
                  }`}
                >
                  <div className="flex items-center space-x-3 mb-2">
                    <Calendar
                      className={`w-5 h-5 ${
                        duration === option.days ? "text-vegan-600" : "text-gray-400"
                      }`}
                    />
                    <span
                      className={`text-2xl font-bold ${
                        duration === option.days ? "text-vegan-700" : "text-gray-700"
                      }`}
                    >
                      {option.label}
                    </span>
                  </div>
                  <div className="text-sm text-gray-600">{option.description}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Info Box */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-8">
            <div className="flex items-start space-x-3">
              <Info className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
              <div className="text-sm text-blue-900">
                <p className="mb-2">
                  <strong>How it works:</strong>
                </p>
                <ul className="space-y-1 ml-4 list-disc">
                  <li>Record your progress daily</li>
                  <li>All data is encrypted using FHEVM technology</li>
                  <li>Complete the challenge to earn an NFT badge</li>
                  <li>Your privacy is protected on-chain</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Start Button */}
          <button
            onClick={handleStart}
            disabled={veganChallenge.isRecording}
            className="w-full bg-gradient-to-r from-vegan-600 via-vegan-700 to-green-600 hover:from-vegan-700 hover:via-vegan-800 hover:to-green-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-bold py-5 px-8 rounded-xl shadow-2xl transition-all transform hover:scale-105 disabled:transform-none disabled:cursor-not-allowed"
          >
            {veganChallenge.isRecording ? (
              <span className="flex items-center justify-center space-x-2">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                <span>Starting Challenge...</span>
              </span>
            ) : (
              <span className="flex items-center justify-center space-x-2">
                <Rocket className="w-5 h-5" />
                <span>Start {duration}-Day Challenge</span>
              </span>
            )}
          </button>

          {veganChallenge.message && (
            <div className="mt-4 text-center text-sm text-gray-600">
              {veganChallenge.message}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

