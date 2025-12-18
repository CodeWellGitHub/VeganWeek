import { useMemo } from "react";
import { TrendingUp, Calendar, Award, Zap, Lock, Unlock } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface ProgressViewProps {
  veganChallenge: any;
}

export function ProgressView({ veganChallenge }: ProgressViewProps) {
  // If challenge not active, show message
  if (!veganChallenge.challengeConfig?.isActive) {
    return (
      <div className="space-y-8">
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl shadow-xl p-8 text-white text-center">
          <h1 className="text-4xl font-bold mb-2">Progress Tracking</h1>
          <p className="text-blue-100 mb-6">Please start a challenge first to track progress</p>
          <a
            href="/"
            className="inline-block bg-white text-blue-600 font-semibold py-3 px-6 rounded-lg hover:bg-blue-50 transition-colors"
          >
            Start Challenge
          </a>
        </div>
      </div>
    );
  }

  const isDecrypted = veganChallenge.isDecrypted;
  const canDecrypt = veganChallenge.canDecrypt;
  const isDecrypting = veganChallenge.isDecrypting;

  const chartData = useMemo(() => {
    if (!veganChallenge.challengeConfig) return [];

    const duration = veganChallenge.challengeConfig.duration;
    const completedDays = veganChallenge.isDecrypted
      ? Number(veganChallenge.clearDays)
      : 0;

    return Array.from({ length: duration }, (_, i) => ({
      day: i + 1,
      completed: i < completedDays ? 1 : 0,
      target: 1,
    }));
  }, [veganChallenge.challengeConfig, veganChallenge.clearDays, veganChallenge.isDecrypted]);

  const progressPercentage = useMemo(() => {
    if (!veganChallenge.challengeConfig || !veganChallenge.isDecrypted) return 0;
    const completedDays = Number(veganChallenge.clearDays);
    const totalDays = veganChallenge.challengeConfig.duration;
    return Math.round((completedDays / totalDays) * 100);
  }, [veganChallenge.challengeConfig, veganChallenge.clearDays, veganChallenge.isDecrypted]);

  return (
    <div className="space-y-8">
      {/* Page Header with Decrypt Button */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl shadow-xl p-8 text-white">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-4xl font-bold mb-2">Progress Tracking</h1>
            <p className="text-blue-100">Visualize your vegan journey</p>
          </div>
          {!isDecrypted && (
            <button
              onClick={veganChallenge.decryptEncDays}
              disabled={!canDecrypt || isDecrypting}
              className="bg-white/20 hover:bg-white/30 disabled:bg-white/10 disabled:cursor-not-allowed text-white font-semibold py-3 px-6 rounded-xl shadow-lg transition-all transform hover:scale-105 disabled:transform-none flex items-center space-x-2 backdrop-blur-sm border border-white/30"
            >
              {isDecrypting ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span>Decrypting...</span>
                </>
              ) : (
                <>
                  <Unlock className="w-5 h-5" />
                  <span>Decrypt Progress</span>
                </>
              )}
            </button>
          )}
          {isDecrypted && (
            <div className="bg-green-500/20 border border-green-300/30 text-white font-semibold py-3 px-6 rounded-xl flex items-center space-x-2 backdrop-blur-sm">
              <Unlock className="w-5 h-5" />
              <span>Decrypted</span>
            </div>
          )}
        </div>
      </div>

      {/* Decrypt Warning Banner */}
      {!isDecrypted && (
        <div className="bg-gradient-to-r from-amber-50 to-yellow-50 border-2 border-amber-200 rounded-2xl shadow-lg p-6">
          <div className="flex items-start space-x-4">
            <div className="bg-amber-100 rounded-full p-3 flex-shrink-0">
              <Lock className="w-6 h-6 text-amber-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-amber-900 mb-2 text-lg">
                🔒 Data is Encrypted
              </h3>
              <p className="text-sm text-amber-700 mb-4">
                Your progress data is protected by FHEVM encryption. Click the "Decrypt Progress" button above to view your detailed statistics and charts.
              </p>
              {!canDecrypt && (
                <p className="text-xs text-amber-600 italic">
                  Waiting for encryption handle...
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Progress Overview */}
      <div className="bg-white rounded-2xl shadow-xl p-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">
          Challenge Overview
        </h2>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-semibold text-gray-700">
              Overall Progress
            </span>
            <span className="text-sm font-semibold text-vegan-600">
              {isDecrypted ? `${progressPercentage}%` : "🔒 Encrypted"}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden relative">
            {isDecrypted ? (
              <div
                className="h-full bg-gradient-to-r from-vegan-500 to-vegan-600 rounded-full transition-all duration-1000 ease-out"
                style={{ width: `${progressPercentage}%` }}
              >
                <div className="w-full h-full bg-white/20 animate-pulse"></div>
              </div>
            ) : (
              <div className="h-full bg-gradient-to-r from-gray-300 to-gray-400 rounded-full flex items-center justify-center">
                <Lock className="w-4 h-4 text-gray-600" />
              </div>
            )}
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className={`bg-gradient-to-br from-vegan-50 to-vegan-100 rounded-xl p-6 ${!isDecrypted ? 'opacity-60' : ''}`}>
            <div className="flex items-center space-x-3 mb-2">
              <div className="bg-vegan-600 w-10 h-10 rounded-lg flex items-center justify-center">
                {isDecrypted ? (
                  <Calendar className="w-5 h-5 text-white" />
                ) : (
                  <Lock className="w-5 h-5 text-white" />
                )}
              </div>
              <span className="text-sm text-gray-600">Completed Days</span>
            </div>
            <div className="text-3xl font-bold text-vegan-700 flex items-center space-x-2">
              {isDecrypted ? (
                <span>{Number(veganChallenge.clearDays)}</span>
              ) : (
                <>
                  <Lock className="w-5 h-5" />
                  <span className="text-gray-400">Encrypted</span>
                </>
              )}
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6">
            <div className="flex items-center space-x-3 mb-2">
              <div className="bg-blue-600 w-10 h-10 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-white" />
              </div>
              <span className="text-sm text-gray-600">Total Days</span>
            </div>
            <div className="text-3xl font-bold text-blue-700">
              {veganChallenge.challengeConfig?.duration || 0}
            </div>
          </div>

          <div className={`bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-xl p-6 ${!isDecrypted ? 'opacity-60' : ''}`}>
            <div className="flex items-center space-x-3 mb-2">
              <div className="bg-yellow-600 w-10 h-10 rounded-lg flex items-center justify-center">
                {isDecrypted ? (
                  <Zap className="w-5 h-5 text-white" />
                ) : (
                  <Lock className="w-5 h-5 text-white" />
                )}
              </div>
              <span className="text-sm text-gray-600">Success Rate</span>
            </div>
            <div className="text-3xl font-bold text-yellow-700 flex items-center space-x-2">
              {isDecrypted ? (
                <span>{progressPercentage}%</span>
              ) : (
                <>
                  <Lock className="w-5 h-5" />
                  <span className="text-gray-400">Encrypted</span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Chart */}
      {isDecrypted && chartData.length > 0 ? (
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <h3 className="text-xl font-bold text-gray-800 mb-6">
            Progress Timeline
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis
                dataKey="day"
                label={{ value: "Day", position: "insideBottom", offset: -5 }}
                stroke="#6b7280"
              />
              <YAxis
                label={{ value: "Status", angle: -90, position: "insideLeft" }}
                stroke="#6b7280"
                domain={[0, 1]}
                ticks={[0, 1]}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#fff",
                  border: "1px solid #e5e7eb",
                  borderRadius: "8px",
                }}
                formatter={(value: number) => [value === 1 ? "Completed" : "Not completed", "Status"]}
              />
              <Line
                type="stepAfter"
                dataKey="completed"
                stroke="#16a34a"
                strokeWidth={3}
                dot={{ fill: "#16a34a", r: 5 }}
                activeDot={{ r: 7 }}
              />
              <Line
                type="monotone"
                dataKey="target"
                stroke="#cbd5e1"
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : !isDecrypted ? (
        <div className="bg-white rounded-2xl shadow-xl p-8 border-2 border-dashed border-gray-300">
          <div className="flex flex-col items-center justify-center py-12">
            <div className="bg-gray-100 rounded-full p-6 mb-4">
              <Lock className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-xl font-bold text-gray-700 mb-2">
              Chart is Encrypted
            </h3>
            <p className="text-sm text-gray-500 mb-4 text-center max-w-md">
              Decrypt your progress data to view the detailed timeline chart
            </p>
            <button
              onClick={veganChallenge.decryptEncDays}
              disabled={!canDecrypt || isDecrypting}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold py-3 px-8 rounded-lg shadow-lg transition-all transform hover:scale-105 disabled:transform-none flex items-center space-x-2"
            >
              {isDecrypting ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span>Decrypting...</span>
                </>
              ) : (
                <>
                  <Unlock className="w-5 h-5" />
                  <span>Decrypt to View Chart</span>
                </>
              )}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

