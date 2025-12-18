import { useState, useEffect } from "react";
import { CheckCircle2, XCircle, Calendar, Clock } from "lucide-react";

interface ChallengeRecordProps {
  veganChallenge: any;
  ethersSigner: any;
}

export function ChallengeRecord({ veganChallenge, ethersSigner }: ChallengeRecordProps) {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [currentDayIndex, setCurrentDayIndex] = useState(0);
  const [canRecordToday, setCanRecordToday] = useState(false);

  // If challenge not active, show message
  if (!veganChallenge.challengeConfig?.isActive) {
    return (
      <div className="space-y-8">
        <div className="bg-gradient-to-r from-vegan-600 to-vegan-700 rounded-2xl shadow-xl p-8 text-white text-center">
          <h1 className="text-4xl font-bold mb-2">Daily Record</h1>
          <p className="text-vegan-100 mb-6">Please start a challenge first</p>
          <a
            href="/"
            className="inline-block bg-white text-vegan-600 font-semibold py-3 px-6 rounded-lg hover:bg-vegan-50 transition-colors"
          >
            Start Challenge
          </a>
        </div>
      </div>
    );
  }

  useEffect(() => {
    if (veganChallenge.challengeConfig && veganChallenge.challengeConfig.startTime) {
      const dayIndex = Math.floor(
        (Date.now() / 1000 - veganChallenge.challengeConfig.startTime) / 86400
      );
      setCurrentDayIndex(dayIndex);
    }
  }, [veganChallenge.challengeConfig]);

  const handleRecord = (completed: boolean) => {
    veganChallenge.recordProgress(completed);
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="bg-gradient-to-r from-vegan-600 to-vegan-700 rounded-2xl shadow-xl p-8 text-white">
        <h1 className="text-4xl font-bold mb-2">Daily Record</h1>
        <p className="text-vegan-100">Track your vegan journey every day</p>
      </div>

      {/* Today's Record Card */}
      <div className="bg-white rounded-2xl shadow-xl p-8">
        <div className="flex items-center space-x-3 mb-6">
          <Calendar className="w-8 h-8 text-vegan-600" />
          <h2 className="text-2xl font-bold text-gray-800">Today's Record</h2>
        </div>

        <div className="bg-gradient-to-br from-vegan-50 to-vegan-100 rounded-xl p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="text-sm text-gray-600">Current Day</div>
              <div className="text-3xl font-bold text-vegan-700">
                Day {currentDayIndex + 1}
              </div>
            </div>
            <Clock className="w-12 h-12 text-vegan-600 opacity-50" />
          </div>
          <div className="text-sm text-gray-600">
            {new Date().toLocaleDateString("en-US", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </div>
        </div>

        <div className="space-y-4">
          <p className="text-gray-700 mb-4">
            Did you complete a full vegan day today?
          </p>

          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => handleRecord(true)}
              disabled={!veganChallenge.canRecord || veganChallenge.isRecording}
              className="group relative bg-gradient-to-br from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 disabled:from-gray-300 disabled:to-gray-400 text-white font-semibold py-6 px-8 rounded-xl shadow-lg transition-all transform hover:scale-105 disabled:transform-none disabled:cursor-not-allowed"
            >
              <div className="flex flex-col items-center space-y-2">
                <CheckCircle2 className="w-12 h-12" />
                <span className="text-lg">Yes, I Did! 🌱</span>
              </div>
            </button>

            <button
              onClick={() => handleRecord(false)}
              disabled={!veganChallenge.canRecord || veganChallenge.isRecording}
              className="group relative bg-gradient-to-br from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 disabled:from-gray-300 disabled:to-gray-400 text-white font-semibold py-6 px-8 rounded-xl shadow-lg transition-all transform hover:scale-105 disabled:transform-none disabled:cursor-not-allowed"
            >
              <div className="flex flex-col items-center space-y-2">
                <XCircle className="w-12 h-12" />
                <span className="text-lg">Not Today</span>
              </div>
            </button>
          </div>

          {veganChallenge.isRecording && (
            <div className="text-center py-4">
              <div className="inline-flex items-center space-x-2 text-vegan-600">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-vegan-600"></div>
                <span>Recording...</span>
              </div>
            </div>
          )}

          {!veganChallenge.canRecord && !veganChallenge.isRecording && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-yellow-800 text-sm text-center">
                {!veganChallenge.challengeConfig?.isActive
                  ? "⚠️ Challenge not active. Please start a challenge first."
                  : "⚠️ You have already recorded for today or challenge has ended."}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Decrypt Section */}
      <div className="bg-white rounded-2xl shadow-xl p-8">
        <h3 className="text-xl font-bold text-gray-800 mb-4">
          View Your Encrypted Progress
        </h3>
        <p className="text-gray-600 mb-4">
          Your completed days are encrypted on-chain. Click below to decrypt and view.
        </p>

        <div className="flex flex-col space-y-4">
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="text-sm text-gray-600 mb-1">Encrypted Handle:</div>
            <div className="font-mono text-xs text-gray-800 break-all">
              {veganChallenge.encDaysHandle || "No data yet"}
            </div>
          </div>

          {veganChallenge.isDecrypted ? (
            <div className="bg-green-50 border-2 border-green-200 rounded-xl p-6">
              <div className="flex items-center space-x-3 mb-2">
                <CheckCircle2 className="w-6 h-6 text-green-600" />
                <span className="text-lg font-semibold text-green-800">
                  Decrypted Successfully
                </span>
              </div>
              <div className="text-4xl font-bold text-green-700">
                {Number(veganChallenge.clearDays)} days completed
              </div>
            </div>
          ) : (
            <button
              onClick={veganChallenge.decryptEncDays}
              disabled={!veganChallenge.canDecrypt || veganChallenge.isDecrypting}
              className="bg-gradient-to-r from-vegan-600 to-vegan-700 hover:from-vegan-700 hover:to-vegan-800 disabled:from-gray-400 disabled:to-gray-500 text-white font-semibold py-4 px-8 rounded-xl shadow-lg transition-all transform hover:scale-105 disabled:transform-none disabled:cursor-not-allowed"
            >
              {veganChallenge.isDecrypting
                ? "Decrypting..."
                : veganChallenge.canDecrypt
                ? "🔓 Decrypt My Progress"
                : "Nothing to decrypt yet"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

