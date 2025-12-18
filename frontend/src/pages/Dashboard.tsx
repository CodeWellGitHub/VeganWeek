import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Calendar, TrendingUp, Award, Leaf, Clock } from "lucide-react";
import { CircularProgress } from "@/components/CircularProgress";

interface DashboardProps {
  veganChallenge: any;
  fhevmInstance: any;
  fhevmStatus: string;
}

export function Dashboard({ veganChallenge, fhevmInstance, fhevmStatus }: DashboardProps) {
  const [currentDay, setCurrentDay] = useState(0);
  const [progress, setProgress] = useState(0);
  const [remainingDays, setRemainingDays] = useState(0);

  // If challenge not active, show message
  if (!veganChallenge.challengeConfig?.isActive) {
    return (
      <div className="space-y-8">
        <div className="bg-gradient-to-br from-vegan-500 via-vegan-600 to-vegan-700 rounded-2xl shadow-2xl p-8 text-white text-center">
          <h1 className="text-4xl font-bold mb-4">🌱 No Active Challenge</h1>
          <p className="text-vegan-100 text-lg mb-6">
            Please start a challenge first to view your dashboard
          </p>
          <a
            href="/"
            className="inline-block bg-white text-vegan-600 font-semibold py-3 px-6 rounded-lg hover:bg-vegan-50 transition-colors"
          >
            Go to Start Challenge
          </a>
        </div>
      </div>
    );
  }

  useEffect(() => {
    if (veganChallenge.challengeConfig && veganChallenge.clearDays !== undefined) {
      const completedDays = Number(veganChallenge.clearDays);
      const totalDays = veganChallenge.challengeConfig.duration;
      setProgress((completedDays / totalDays) * 100);
      setRemainingDays(Math.max(0, totalDays - completedDays));

      // Calculate current day
      if (veganChallenge.challengeConfig.startTime) {
        const daysSinceStart = Math.floor(
          (Date.now() / 1000 - veganChallenge.challengeConfig.startTime) / 86400
        );
        setCurrentDay(Math.min(daysSinceStart + 1, totalDays));
      }
    }
  }, [veganChallenge.challengeConfig, veganChallenge.clearDays]);

  const stats = [
    {
      icon: Calendar,
      label: "Completed Days",
      value: veganChallenge.isDecrypted
        ? Number(veganChallenge.clearDays)
        : "---",
      color: "text-vegan-600",
      bgColor: "bg-vegan-50",
    },
    {
      icon: Clock,
      label: "Remaining Days",
      value: remainingDays,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      icon: TrendingUp,
      label: "Current Day",
      value: currentDay,
      color: "text-purple-600",
      bgColor: "bg-purple-50",
    },
    {
      icon: Award,
      label: "Challenge Status",
      value: veganChallenge.challengeStatus?.challengeCompleted ? "✓ Done" : "In Progress",
      color: veganChallenge.challengeStatus?.challengeCompleted
        ? "text-green-600"
        : "text-orange-600",
      bgColor: veganChallenge.challengeStatus?.challengeCompleted
        ? "bg-green-50"
        : "bg-orange-50",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-vegan-500 via-vegan-600 to-vegan-700 rounded-2xl shadow-2xl p-8 text-white">
        <div className="flex flex-col md:flex-row items-center justify-between">
          <div className="mb-6 md:mb-0">
            <h1 className="text-4xl md:text-5xl font-bold mb-2">
              🌱 VeganWeek Challenge
            </h1>
            <p className="text-vegan-100 text-lg">
              Track your vegan journey with encrypted privacy
            </p>
            <div className="mt-4 flex items-center space-x-2">
              <div className="px-3 py-1 bg-white/20 rounded-full text-sm">
                FHEVM: {fhevmStatus}
              </div>
              {fhevmInstance && (
                <div className="px-3 py-1 bg-green-500/30 rounded-full text-sm">
                  ✓ Encrypted
                </div>
              )}
            </div>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6">
            <CircularProgress
              percentage={progress}
              size={180}
              strokeWidth={14}
              label="Complete"
            />
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div
              key={index}
              className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow"
            >
              <div className={`${stat.bgColor} w-12 h-12 rounded-lg flex items-center justify-center mb-4`}>
                <Icon className={`w-6 h-6 ${stat.color}`} />
              </div>
              <div className="text-sm text-gray-600 mb-1">{stat.label}</div>
              <div className={`text-3xl font-bold ${stat.color}`}>
                {stat.value}
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link
          to="/record"
          className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all transform hover:-translate-y-1"
        >
          <div className="flex items-center space-x-4">
            <div className="bg-vegan-100 w-16 h-16 rounded-full flex items-center justify-center">
              <Calendar className="w-8 h-8 text-vegan-600" />
            </div>
            <div>
              <h3 className="font-semibold text-lg text-gray-800">Record Today</h3>
              <p className="text-sm text-gray-600">Log your vegan day</p>
            </div>
          </div>
        </Link>

        <Link
          to="/progress"
          className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all transform hover:-translate-y-1"
        >
          <div className="flex items-center space-x-4">
            <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center">
              <TrendingUp className="w-8 h-8 text-blue-600" />
            </div>
            <div>
              <h3 className="font-semibold text-lg text-gray-800">View Progress</h3>
              <p className="text-sm text-gray-600">See your journey</p>
            </div>
          </div>
        </Link>

        <Link
          to="/rewards"
          className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all transform hover:-translate-y-1"
        >
          <div className="flex items-center space-x-4">
            <div className="bg-yellow-100 w-16 h-16 rounded-full flex items-center justify-center">
              <Award className="w-8 h-8 text-yellow-600" />
            </div>
            <div>
              <h3 className="font-semibold text-lg text-gray-800">Claim Rewards</h3>
              <p className="text-sm text-gray-600">Get your badge</p>
            </div>
          </div>
        </Link>
      </div>

      {/* Challenge Info */}
      {veganChallenge.challengeConfig && (
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            Challenge Information
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <span className="text-sm text-gray-600">Duration:</span>
              <span className="ml-2 font-semibold text-gray-800">
                {veganChallenge.challengeConfig.duration} days
              </span>
            </div>
            <div>
              <span className="text-sm text-gray-600">Started:</span>
              <span className="ml-2 font-semibold text-gray-800">
                {new Date(
                  veganChallenge.challengeConfig.startTime * 1000
                ).toLocaleDateString()}
              </span>
            </div>
            <div>
              <span className="text-sm text-gray-600">Status:</span>
              <span
                className={`ml-2 font-semibold ${
                  veganChallenge.challengeConfig.isActive
                    ? "text-green-600"
                    : "text-gray-600"
                }`}
              >
                {veganChallenge.challengeConfig.isActive ? "Active" : "Inactive"}
              </span>
            </div>
            <div>
              <span className="text-sm text-gray-600">Organizer:</span>
              <span className="ml-2 font-mono text-sm text-gray-800">
                {veganChallenge.challengeConfig.organizer?.slice(0, 10)}...
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Debug Info (可选) */}
      {veganChallenge.message && (
        <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
          <p className="text-sm text-gray-700">
            <span className="font-semibold">Message:</span> {veganChallenge.message}
          </p>
        </div>
      )}
    </div>
  );
}

