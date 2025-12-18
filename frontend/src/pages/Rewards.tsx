import { Award, Gift, Sparkles, Trophy, CheckCircle } from "lucide-react";

interface RewardsProps {
  veganChallenge: any;
}

export function Rewards({ veganChallenge }: RewardsProps) {
  // If challenge not active, show message
  if (!veganChallenge.challengeConfig?.isActive) {
    return (
      <div className="space-y-8">
        <div className="bg-gradient-to-r from-yellow-500 via-yellow-600 to-orange-600 rounded-2xl shadow-xl p-8 text-white text-center">
          <h1 className="text-4xl font-bold mb-2">Rewards & Achievements</h1>
          <p className="text-yellow-100 mb-6">Please start a challenge first to earn rewards</p>
          <a
            href="/"
            className="inline-block bg-white text-yellow-600 font-semibold py-3 px-6 rounded-lg hover:bg-yellow-50 transition-colors"
          >
            Start Challenge
          </a>
        </div>
      </div>
    );
  }

  const isCompleted = veganChallenge.challengeStatus?.challengeCompleted;
  const isBadgeMinted = veganChallenge.challengeStatus?.badgeMinted;
  const isFirstCheckInBadgeMinted = veganChallenge.challengeStatus?.firstCheckInBadgeMinted;
  const hasRecorded = veganChallenge.challengeStatus?.lastRecordTime > 0;

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="bg-gradient-to-r from-yellow-500 via-yellow-600 to-orange-600 rounded-2xl shadow-xl p-8 text-white">
        <h1 className="text-4xl font-bold mb-2">Rewards & Achievements</h1>
        <p className="text-yellow-100">Claim your vegan champion badge</p>
      </div>

      {/* Completion Status */}
      <div className="bg-white rounded-2xl shadow-xl p-8">
        {isCompleted ? (
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-green-400 to-green-600 rounded-full mb-6 animate-bounce">
              <Trophy className="w-12 h-12 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-gray-800 mb-2">
              🎉 Congratulations!
            </h2>
            <p className="text-lg text-gray-600 mb-6">
              You've successfully completed the VeganWeek Challenge!
            </p>
            <div className="inline-flex items-center space-x-2 bg-green-100 text-green-800 px-6 py-3 rounded-full">
              <CheckCircle className="w-5 h-5" />
              <span className="font-semibold">Challenge Completed</span>
            </div>
          </div>
        ) : (
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-24 h-24 bg-gray-100 rounded-full mb-6">
              <Award className="w-12 h-12 text-gray-400" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              Keep Going!
            </h2>
            <p className="text-gray-600 mb-4">
              Complete the challenge to unlock your rewards
            </p>
            {veganChallenge.isDecrypted && (
              <div className="text-lg text-vegan-700">
                Progress: {Number(veganChallenge.clearDays)} /{" "}
                {veganChallenge.challengeConfig?.duration || 0} days
              </div>
            )}
          </div>
        )}
      </div>

      {/* First Check-In Badge */}
      <div className="bg-white rounded-2xl shadow-xl p-8">
        <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center space-x-2">
          <Award className="w-6 h-6 text-blue-500" />
          <span>First Check-In Badge</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Badge Card */}
          <div className="relative">
            <div
              className={`relative aspect-square rounded-2xl shadow-2xl overflow-hidden ${
                isFirstCheckInBadgeMinted
                  ? "bg-gradient-to-br from-blue-400 via-blue-500 to-blue-600"
                  : hasRecorded
                  ? "bg-gradient-to-br from-blue-300 via-blue-400 to-blue-500 opacity-75"
                  : "bg-gradient-to-br from-gray-300 via-gray-400 to-gray-500 opacity-50"
              }`}
            >
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center text-white">
                  <Award className="w-24 h-24 mx-auto mb-4" />
                  <div className="text-2xl font-bold">First Check-In</div>
                  <div className="text-lg">Participation Badge</div>
                  {isFirstCheckInBadgeMinted && (
                    <div className="mt-4 text-sm opacity-80">
                      Claimed:{" "}
                      {new Date().toLocaleDateString("en-US", {
                        month: "short",
                        year: "numeric",
                      })}
                    </div>
                  )}
                </div>
              </div>
              {!hasRecorded && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                  <div className="text-white text-center">
                    <Award className="w-16 h-16 mx-auto mb-2" />
                    <div className="text-lg font-semibold">Locked</div>
                    <div className="text-sm">Record your first check-in</div>
                  </div>
                </div>
              )}
            </div>
            {isFirstCheckInBadgeMinted && (
              <div className="absolute -top-2 -right-2 bg-blue-500 text-white px-3 py-1 rounded-full text-sm font-semibold shadow-lg">
                ✓ Claimed
              </div>
            )}
          </div>

          {/* Badge Info */}
          <div className="space-y-6">
            <div>
              <h4 className="font-semibold text-gray-800 mb-3 text-lg">
                Badge Description
              </h4>
              <p className="text-gray-700 mb-4">
                Claim this special badge after your first check-in! This badge celebrates your commitment to starting your vegan journey.
              </p>
              <ul className="space-y-3">
                <li className="flex items-start space-x-3">
                  <CheckCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">
                    Available after your first check-in
                  </span>
                </li>
                <li className="flex items-start space-x-3">
                  <CheckCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">
                    On-chain proof of participation
                  </span>
                </li>
                <li className="flex items-start space-x-3">
                  <CheckCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">
                    Transferable NFT on Ethereum
                  </span>
                </li>
              </ul>
            </div>

            {hasRecorded && !isFirstCheckInBadgeMinted && (
              <div className="space-y-3">
                <button
                  className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-bold py-4 px-8 rounded-xl shadow-lg transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                  onClick={async () => {
                    try {
                      console.log("[Rewards] Claiming first check-in badge...");
                      if (!veganChallenge.claimFirstCheckInBadge) {
                        console.error("[Rewards] claimFirstCheckInBadge function not found");
                        alert("Function not available. Please refresh the page.");
                        return;
                      }
                      await veganChallenge.claimFirstCheckInBadge();
                      // Wait for transaction to be mined
                      setTimeout(() => {
                        veganChallenge.refreshChallengeStatus();
                      }, 3000);
                    } catch (error: any) {
                      console.error("[Rewards] Failed to claim badge:", error);
                      alert(`Failed to claim badge: ${error.message || error}`);
                    }
                  }}
                  disabled={veganChallenge.isRecording}
                >
                  <div className="flex items-center justify-center space-x-2">
                    {veganChallenge.isRecording ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        <span>Claiming...</span>
                      </>
                    ) : (
                      <>
                        <Gift className="w-5 h-5" />
                        <span>Claim First Check-In Badge</span>
                      </>
                    )}
                  </div>
                </button>
                {veganChallenge.message && (
                  <div className="text-sm text-gray-600 text-center">
                    {veganChallenge.message}
                  </div>
                )}
              </div>
            )}

            {isFirstCheckInBadgeMinted && (
              <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-4">
                <div className="flex items-center space-x-2 text-blue-700">
                  <Trophy className="w-5 h-5" />
                  <span className="font-semibold">First Check-In Badge Claimed!</span>
                </div>
              </div>
            )}

            {!hasRecorded && (
              <div className="bg-gray-50 border-2 border-gray-200 rounded-xl p-4">
                <div className="flex items-center space-x-2 text-gray-600">
                  <Award className="w-5 h-5" />
                  <span className="text-sm">
                    Record your first check-in to unlock this badge
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Completion Badge */}
      <div className="bg-white rounded-2xl shadow-xl p-8">
        <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center space-x-2">
          <Sparkles className="w-6 h-6 text-yellow-500" />
          <span>VeganWeek Champion Badge</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* NFT Card */}
          <div className="relative">
            <div
              className={`relative aspect-square rounded-2xl shadow-2xl overflow-hidden ${
                isCompleted
                  ? "bg-gradient-to-br from-green-400 via-green-500 to-green-600"
                  : "bg-gradient-to-br from-gray-300 via-gray-400 to-gray-500 opacity-50"
              }`}
            >
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center text-white">
                  <Leaf className="w-24 h-24 mx-auto mb-4" />
                  <div className="text-2xl font-bold">VeganWeek</div>
                  <div className="text-lg">Champion Badge</div>
                  {isCompleted && (
                    <div className="mt-4 text-sm opacity-80">
                      Completed:{" "}
                      {new Date().toLocaleDateString("en-US", {
                        month: "short",
                        year: "numeric",
                      })}
                    </div>
                  )}
                </div>
              </div>
              {!isCompleted && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                  <div className="text-white text-center">
                    <Award className="w-16 h-16 mx-auto mb-2" />
                    <div className="text-lg font-semibold">Locked</div>
                    <div className="text-sm">Complete challenge to unlock</div>
                  </div>
                </div>
              )}
            </div>
            {isBadgeMinted && (
              <div className="absolute -top-2 -right-2 bg-yellow-500 text-white px-3 py-1 rounded-full text-sm font-semibold shadow-lg">
                ✓ Minted
              </div>
            )}
          </div>

          {/* Badge Info */}
          <div className="space-y-6">
            <div>
              <h4 className="font-semibold text-gray-800 mb-3 text-lg">
                Badge Features
              </h4>
              <ul className="space-y-3">
                <li className="flex items-start space-x-3">
                  <CheckCircle className="w-5 h-5 text-vegan-600 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">
                    On-chain proof of your vegan commitment
                  </span>
                </li>
                <li className="flex items-start space-x-3">
                  <CheckCircle className="w-5 h-5 text-vegan-600 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">
                    Transferable NFT on Ethereum
                  </span>
                </li>
                <li className="flex items-start space-x-3">
                  <CheckCircle className="w-5 h-5 text-vegan-600 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">
                    Showcase in your digital wallet
                  </span>
                </li>
                <li className="flex items-start space-x-3">
                  <CheckCircle className="w-5 h-5 text-vegan-600 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">
                    Join the VeganWeek Champions community
                  </span>
                </li>
              </ul>
            </div>

            {isCompleted && !isBadgeMinted && (
              <button
                className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white font-bold py-4 px-8 rounded-xl shadow-lg transition-all transform hover:scale-105"
                onClick={() => {
                  alert("Badge minting feature coming soon!");
                }}
              >
                <div className="flex items-center justify-center space-x-2">
                  <Gift className="w-5 h-5" />
                  <span>Claim Your Badge NFT</span>
                </div>
              </button>
            )}

            {isBadgeMinted && (
              <div className="bg-green-50 border-2 border-green-200 rounded-xl p-4">
                <div className="flex items-center space-x-2 text-green-700">
                  <Trophy className="w-5 h-5" />
                  <span className="font-semibold">Badge Successfully Minted!</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Achievement Timeline */}
      {veganChallenge.isDecrypted && (
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <h3 className="text-2xl font-bold text-gray-800 mb-6">
            Your Journey
          </h3>
          <div className="space-y-4">
            <div className="flex items-center space-x-4">
              <div className="bg-vegan-100 w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0">
                <Award className="w-6 h-6 text-vegan-600" />
              </div>
              <div>
                <div className="font-semibold text-gray-800">
                  Completed {Number(veganChallenge.clearDays)} vegan days
                </div>
                <div className="text-sm text-gray-600">
                  Keep up the great work!
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Leaf({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="currentColor"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M17 8C8 10 5.9 16.17 3.82 21.34l1.89.66.67-2.1C8.15 20.67 10 20 11 20s2.85.67 4.62 1.9l.67 2.1 1.89-.66C16.1 16.17 14 10 5 8c0-4 3-7 8-7s8 3 8 7z" />
    </svg>
  );
}

