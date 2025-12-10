import { ethers } from "ethers";
import { useCallback, useEffect, useState, useMemo } from "react";
import { VeganChallengeABI } from "@/abi/VeganChallengeABI";
import { VeganChallengeAddresses } from "@/abi/VeganChallengeAddresses";

export interface LeaderboardEntry {
  address: string;
  challengeCompleted: boolean;
  badgeMinted: boolean;
  lastRecordTime: number;
  recordCount?: number; // 通过事件统计的记录次数
  encDaysHandle?: string; // 加密天数的 handle，用于解密
}

export interface LeaderboardStats {
  totalParticipants: number;
  champions: number; // 完成挑战的人数
  successRate: number; // 成功率（完成挑战的人数 / 总参与人数）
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
    chainId: entry.chainId ?? chainId,
    chainName: entry.chainName,
    abi: VeganChallengeABI.abi,
  };
}

export function useLeaderboard(
  chainId: number | undefined,
  ethersReadonlyProvider: ethers.ContractRunner | undefined,
  challengeConfig: any
) {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const contractInfo = useMemo(() => {
    return getVeganChallengeByChainId(chainId);
  }, [chainId]);

  // 从事件中获取所有参与者
  const fetchLeaderboardFromEvents = useCallback(async () => {
    if (!contractInfo?.address || !ethersReadonlyProvider || !challengeConfig?.isActive) {
      setLeaderboard([]);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const contract = new ethers.Contract(
        contractInfo.address,
        contractInfo.abi,
        ethersReadonlyProvider
      );

      // 获取挑战开始时间
      const startTime = challengeConfig.startTime;
      const endTime = startTime + challengeConfig.duration * 24 * 60 * 60;

      // 查询 ProgressRecorded 事件
      const filter = contract.filters.ProgressRecorded();
      const events = await contract.queryFilter(filter, 0, "latest");

      // 提取所有唯一的参与者地址
      const participantAddresses = new Set<string>();
      const recordCounts = new Map<string, number>();

      events.forEach((event: any) => {
        if (event.args) {
          const userAddress = event.args.user?.toLowerCase();
          const timestamp = Number(event.args.timestamp || 0);
          
          // 只统计当前挑战期间的事件
          if (timestamp >= startTime && timestamp <= endTime) {
            participantAddresses.add(userAddress);
            recordCounts.set(
              userAddress,
              (recordCounts.get(userAddress) || 0) + 1
            );
          }
        }
      });

      // 查询 ChallengeCompleted 事件获取完成者
      const completedFilter = contract.filters.ChallengeCompleted();
      const completedEvents = await contract.queryFilter(completedFilter, 0, "latest");
      const completedAddresses = new Set<string>();
      
      completedEvents.forEach((event: any) => {
        if (event.args) {
          const userAddress = event.args.user?.toLowerCase();
          const completedTime = Number(event.args.completedTime || 0);
          if (completedTime >= startTime && completedTime <= endTime) {
            completedAddresses.add(userAddress);
          }
        }
      });

      // 查询 BadgeMinted 事件获取徽章持有者
      const badgeFilter = contract.filters.BadgeMinted();
      const badgeEvents = await contract.queryFilter(badgeFilter, 0, "latest");
      const badgeAddresses = new Set<string>();
      
      badgeEvents.forEach((event: any) => {
        if (event.args) {
          const userAddress = event.args.user?.toLowerCase();
          badgeAddresses.add(userAddress);
        }
      });

      // 获取每个参与者的详细信息
      const entries: LeaderboardEntry[] = [];
      const addressArray = Array.from(participantAddresses);

      for (const address of addressArray) {
        try {
          const [status, progress] = await Promise.all([
            contract.getChallengeStatus(address),
            contract.getProgress(address).catch(() => [null, null]),
          ]);
          
          entries.push({
            address,
            challengeCompleted: status.challengeCompleted || completedAddresses.has(address),
            badgeMinted: status.badgeMinted || badgeAddresses.has(address),
            lastRecordTime: Number(status.lastRecordTime || 0),
            recordCount: recordCounts.get(address) || 0,
            encDaysHandle: progress[0] && progress[0] !== ethers.ZeroHash ? progress[0] : undefined,
          });
        } catch (e) {
          // 如果查询失败，使用事件数据
          entries.push({
            address,
            challengeCompleted: completedAddresses.has(address),
            badgeMinted: badgeAddresses.has(address),
            lastRecordTime: 0,
            recordCount: recordCounts.get(address) || 0,
            encDaysHandle: undefined,
          });
        }
      }

      // 排序：先按完成状态，再按记录次数，最后按最后记录时间
      entries.sort((a, b) => {
        // 完成挑战的优先
        if (a.challengeCompleted !== b.challengeCompleted) {
          return a.challengeCompleted ? -1 : 1;
        }
        // 然后按记录次数
        if ((a.recordCount || 0) !== (b.recordCount || 0)) {
          return (b.recordCount || 0) - (a.recordCount || 0);
        }
        // 最后按最后记录时间
        return (b.lastRecordTime || 0) - (a.lastRecordTime || 0);
      });

      setLeaderboard(entries);
    } catch (err: any) {
      console.error("Failed to fetch leaderboard:", err);
      setError(err.message || "Failed to fetch leaderboard");
      setLeaderboard([]);
    } finally {
      setIsLoading(false);
    }
  }, [contractInfo, ethersReadonlyProvider, challengeConfig]);

  // 计算统计数据
  const stats = useMemo<LeaderboardStats>(() => {
    const total = leaderboard.length;
    const champions = leaderboard.filter((entry) => entry.challengeCompleted).length;
    const successRate = total > 0 ? Math.round((champions / total) * 100) : 0;

    return {
      totalParticipants: total,
      champions,
      successRate,
    };
  }, [leaderboard]);

  // 自动刷新
  useEffect(() => {
    fetchLeaderboardFromEvents();
    
    // 设置定时刷新（每30秒）
    const interval = setInterval(() => {
      fetchLeaderboardFromEvents();
    }, 30000);

    return () => clearInterval(interval);
  }, [fetchLeaderboardFromEvents]);

  return {
    leaderboard,
    stats,
    isLoading,
    error,
    refresh: fetchLeaderboardFromEvents,
  };
}

