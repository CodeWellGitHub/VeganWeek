import { useState, useEffect } from "react";
import { Users, Trophy, TrendingUp, Award, RefreshCw, Lock, Unlock } from "lucide-react";
import { ethers } from "ethers";
import { useLeaderboard } from "@/hooks/useLeaderboard";
import { useMetaMaskEthersSigner } from "@/hooks/metamask/useMetaMaskEthersSigner";
import { FhevmInstance } from "@/fhevm/fhevmTypes";
import { FhevmDecryptionSignature } from "@/fhevm/FhevmDecryptionSignature";
import { GenericStringStorage } from "@/fhevm/GenericStringStorage";
import { VeganChallengeABI } from "@/abi/VeganChallengeABI";
import { VeganChallengeAddresses } from "@/abi/VeganChallengeAddresses";

interface CommunityProps {
  veganChallenge: any;
  fhevmInstance?: FhevmInstance;
  fhevmDecryptionSignatureStorage?: GenericStringStorage;
}

function formatAddress(address: string): string {
  if (!address) return "";
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

function getVeganChallengeByChainId(chainId: number | undefined) {
  if (!chainId) {
    return null;
  }
  const entry = VeganChallengeAddresses[chainId.toString() as keyof typeof VeganChallengeAddresses];
  if (!entry || !("address" in entry) || entry.address === ethers.ZeroAddress) {
    return null;
  }
  return {
    address: entry.address as `0x${string}`,
    abi: VeganChallengeABI.abi,
  };
}

export function Community({ veganChallenge, fhevmInstance, fhevmDecryptionSignatureStorage }: CommunityProps) {
  const { ethersReadonlyProvider, chainId, ethersSigner, accounts } = useMetaMaskEthersSigner();
  const { leaderboard, stats, isLoading, error, refresh } = useLeaderboard(
    chainId,
    ethersReadonlyProvider,
    veganChallenge.challengeConfig
  );

  const [decryptedDays, setDecryptedDays] = useState<Map<string, bigint | string>>(new Map());
  const [decryptingAddress, setDecryptingAddress] = useState<string | null>(null);
  const currentUserAddress = accounts?.[0]?.toLowerCase();

  // 解密指定用户的完成天数
  const decryptUserDays = async (userAddress: string, encDaysHandle: string) => {
    if (!fhevmInstance || !ethersSigner || !fhevmDecryptionSignatureStorage || !chainId) {
      return;
    }

    const contractInfo = getVeganChallengeByChainId(chainId);
    if (!contractInfo?.address) {
      return;
    }

    // 只有当前用户才能解密自己的数据
    if (userAddress.toLowerCase() !== currentUserAddress?.toLowerCase()) {
      return;
    }

    setDecryptingAddress(userAddress);

    try {
      const sig = await FhevmDecryptionSignature.loadOrSign(
        fhevmInstance,
        [contractInfo.address],
        ethersSigner,
        fhevmDecryptionSignatureStorage
      );

      if (!sig) {
        console.error("Unable to build FHEVM decryption signature");
        return;
      }

      const res = await fhevmInstance.userDecrypt(
        [{ handle: encDaysHandle, contractAddress: contractInfo.address }],
        sig.privateKey,
        sig.publicKey,
        sig.signature,
        sig.contractAddresses,
        sig.userAddress,
        sig.startTimestamp,
        sig.durationDays
      );

      const days = (res as Record<string, bigint>)[encDaysHandle];
      setDecryptedDays((prev) => {
        const newMap = new Map(prev);
        newMap.set(userAddress, days);
        return newMap;
      });
    } catch (error: any) {
      console.error("Failed to decrypt user days:", error);
    } finally {
      setDecryptingAddress(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="bg-gradient-to-r from-purple-600 to-purple-700 rounded-2xl shadow-xl p-8 text-white">
        <h1 className="text-4xl font-bold mb-2">Community</h1>
        <p className="text-purple-100">Join the vegan champions</p>
      </div>

      {/* Community Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center space-x-4">
            <div className="bg-vegan-100 w-14 h-14 rounded-full flex items-center justify-center">
              <Users className="w-7 h-7 text-vegan-600" />
            </div>
            <div>
              <div className="text-sm text-gray-600">Total Participants</div>
              <div className="text-3xl font-bold text-gray-800">
                {isLoading ? (
                  <div className="animate-pulse">...</div>
                ) : (
                  stats.totalParticipants
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center space-x-4">
            <div className="bg-yellow-100 w-14 h-14 rounded-full flex items-center justify-center">
              <Trophy className="w-7 h-7 text-yellow-600" />
            </div>
            <div>
              <div className="text-sm text-gray-600">Champions</div>
              <div className="text-3xl font-bold text-gray-800">
                {isLoading ? (
                  <div className="animate-pulse">...</div>
                ) : (
                  stats.champions
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center space-x-4">
            <div className="bg-green-100 w-14 h-14 rounded-full flex items-center justify-center">
              <TrendingUp className="w-7 h-7 text-green-600" />
            </div>
            <div>
              <div className="text-sm text-gray-600">Success Rate</div>
              <div className="text-3xl font-bold text-gray-800">
                {isLoading ? (
                  <div className="animate-pulse">...</div>
                ) : (
                  `${stats.successRate}%`
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Leaderboard */}
      <div className="bg-white rounded-2xl shadow-xl p-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-800 flex items-center space-x-2">
            <Trophy className="w-6 h-6 text-yellow-500" />
            <span>Leaderboard</span>
          </h2>
          <button
            onClick={refresh}
            disabled={isLoading}
            className="flex items-center space-x-2 px-4 py-2 bg-vegan-100 hover:bg-vegan-200 disabled:bg-gray-100 text-vegan-700 disabled:text-gray-400 rounded-lg transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
            <span className="text-sm font-semibold">Refresh</span>
          </button>
        </div>

        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
            Error: {error}
          </div>
        )}

        {isLoading && leaderboard.length === 0 ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-vegan-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading leaderboard...</p>
          </div>
        ) : leaderboard.length === 0 ? (
          <div className="text-center py-12">
            <Trophy className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600">No participants yet. Be the first to join!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {leaderboard.map((entry, index) => {
              const rank = index + 1;
              const isCurrentUser = entry.address.toLowerCase() === currentUserAddress?.toLowerCase();
              const hasEncHandle = entry.encDaysHandle && entry.encDaysHandle !== ethers.ZeroHash;
              const isDecrypted = decryptedDays.has(entry.address);
              const decryptedDaysValue = decryptedDays.get(entry.address);
              const isDecrypting = decryptingAddress === entry.address;

              return (
                <div
                  key={entry.address}
                  className={`flex items-center justify-between p-4 rounded-xl ${
                    rank === 1
                      ? "bg-gradient-to-r from-yellow-50 to-yellow-100 border-2 border-yellow-300"
                      : "bg-gray-50 hover:bg-gray-100"
                  } transition-all`}
                >
                  <div className="flex items-center space-x-4 flex-1">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                        rank === 1
                          ? "bg-yellow-500 text-white"
                          : rank === 2
                          ? "bg-gray-400 text-white"
                          : rank === 3
                          ? "bg-orange-600 text-white"
                          : "bg-gray-300 text-gray-700"
                      }`}
                    >
                      {rank}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <div className="font-mono text-sm text-gray-800">
                          {formatAddress(entry.address)}
                        </div>
                        {isCurrentUser && (
                          <span className="text-xs bg-vegan-100 text-vegan-700 px-2 py-0.5 rounded">
                            You
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-gray-600 mt-1">
                        {entry.recordCount || 0} records
                        {entry.challengeCompleted && " • Challenge Completed"}
                        {isDecrypted && decryptedDaysValue !== undefined && (
                          <span className="ml-2 font-semibold text-vegan-600">
                            • {Number(decryptedDaysValue)} days completed
                          </span>
                        )}
                        {!isDecrypted && hasEncHandle && isCurrentUser && (
                          <span className="ml-2 text-gray-400 flex items-center space-x-1">
                            <Lock className="w-3 h-3" />
                            <span>Encrypted</span>
                          </span>
                        )}
                        {!isDecrypted && !hasEncHandle && (
                          <span className="ml-2 text-gray-400">No progress yet</span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {isCurrentUser && hasEncHandle && !isDecrypted && (
                      <button
                        onClick={() => decryptUserDays(entry.address, entry.encDaysHandle!)}
                        disabled={isDecrypting || !fhevmInstance}
                        className="flex items-center space-x-1 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white text-xs font-semibold rounded-lg transition-colors"
                      >
                        {isDecrypting ? (
                          <>
                            <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div>
                            <span>Decrypting...</span>
                          </>
                        ) : (
                          <>
                            <Unlock className="w-3 h-3" />
                            <span>Decrypt</span>
                          </>
                        )}
                      </button>
                    )}
                    {isDecrypted && (
                      <div className="flex items-center space-x-1 px-3 py-1.5 bg-green-100 text-green-700 text-xs font-semibold rounded-lg">
                        <Unlock className="w-3 h-3" />
                        <span>Decrypted</span>
                      </div>
                    )}
                    {entry.badgeMinted && (
                      <div className="flex items-center space-x-2 bg-yellow-100 px-3 py-1 rounded-full">
                        <Award className="w-4 h-4 text-yellow-600" />
                        <span className="text-sm font-semibold text-yellow-800">
                          Champion
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-6 text-center text-sm text-gray-500">
          Note: Progress data is encrypted. Rankings are based on challenge completion status and record counts.
        </div>
      </div>

      {/* Privacy Notice */}
      <div className="bg-gradient-to-br from-vegan-50 to-vegan-100 rounded-xl p-6 border-2 border-vegan-200">
        <div className="flex items-start space-x-4">
          <div className="bg-vegan-600 rounded-full p-3">
            <Award className="w-6 h-6 text-white" />
          </div>
          <div>
            <h4 className="font-semibold text-vegan-900 mb-2">
              Privacy Protected
            </h4>
            <p className="text-sm text-vegan-700">
              Your daily progress is encrypted using FHEVM technology. Only you can decrypt and view your detailed records. Community stats show aggregated data without revealing individual details.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

