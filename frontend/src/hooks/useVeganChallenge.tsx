import { ethers } from "ethers";
import {
  RefObject,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { FhevmInstance } from "@/fhevm/fhevmTypes";
import { FhevmDecryptionSignature } from "@/fhevm/FhevmDecryptionSignature";
import { GenericStringStorage } from "@/fhevm/GenericStringStorage";
import { VeganChallengeAddresses } from "@/abi/VeganChallengeAddresses";
import { VeganChallengeABI } from "@/abi/VeganChallengeABI";

export type ClearValueType = {
  handle: string;
  clear: string | bigint | boolean;
};

type VeganChallengeInfoType = {
  abi: typeof VeganChallengeABI.abi;
  address?: `0x${string}`;
  chainId?: number;
  chainName?: string;
};

function getVeganChallengeByChainId(
  chainId: number | undefined
): VeganChallengeInfoType {
  if (!chainId) {
    return { abi: VeganChallengeABI.abi };
  }

  const entry =
    VeganChallengeAddresses[chainId.toString() as keyof typeof VeganChallengeAddresses];

  if (!("address" in entry) || entry.address === ethers.ZeroAddress) {
    return { abi: VeganChallengeABI.abi, chainId };
  }

  return {
    address: entry?.address as `0x${string}` | undefined,
    chainId: entry?.chainId ?? chainId,
    chainName: entry?.chainName,
    abi: VeganChallengeABI.abi,
  };
}

export const useVeganChallenge = (parameters: {
  instance: FhevmInstance | undefined;
  fhevmDecryptionSignatureStorage: GenericStringStorage;
  eip1193Provider: ethers.Eip1193Provider | undefined;
  chainId: number | undefined;
  ethersSigner: ethers.JsonRpcSigner | undefined;
  ethersReadonlyProvider: ethers.ContractRunner | undefined;
  sameChain: RefObject<(chainId: number | undefined) => boolean>;
  sameSigner: RefObject<
    (ethersSigner: ethers.JsonRpcSigner | undefined) => boolean
  >;
}) => {
  const {
    instance,
    fhevmDecryptionSignatureStorage,
    chainId,
    ethersSigner,
    ethersReadonlyProvider,
    sameChain,
    sameSigner,
  } = parameters;

  const [encDaysHandle, setEncDaysHandle] = useState<string | undefined>(undefined);
  const [clearDays, setClearDays] = useState<ClearValueType | undefined>(undefined);
  const clearDaysRef = useRef<ClearValueType | undefined>(undefined);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [isDecrypting, setIsDecrypting] = useState<boolean>(false);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [message, setMessage] = useState<string>("");
  const [challengeConfig, setChallengeConfig] = useState<any>(null);
  const [challengeStatus, setChallengeStatus] = useState<any>(null);

  const veganChallengeRef = useRef<VeganChallengeInfoType | undefined>(undefined);
  const isRefreshingRef = useRef<boolean>(isRefreshing);
  const isDecryptingRef = useRef<boolean>(isDecrypting);
  const isRecordingRef = useRef<boolean>(isRecording);

  const isDecrypted = encDaysHandle && encDaysHandle === clearDays?.handle;

  const veganChallenge = useMemo(() => {
    const c = getVeganChallengeByChainId(chainId);
    veganChallengeRef.current = c;

    if (!c.address) {
      setMessage(`VeganChallenge deployment not found for chainId=${chainId}.`);
    }

    return c;
  }, [chainId]);

  const isDeployed = useMemo(() => {
    if (!veganChallenge) {
      return undefined;
    }
    return Boolean(veganChallenge.address) && veganChallenge.address !== ethers.ZeroAddress;
  }, [veganChallenge]);

  const canGetProgress = useMemo(() => {
    return veganChallenge.address && ethersReadonlyProvider && !isRefreshing;
  }, [veganChallenge.address, ethersReadonlyProvider, isRefreshing]);

  // 刷新挑战配置
  const refreshChallengeConfig = useCallback(async () => {
    if (!veganChallenge.address || !ethersReadonlyProvider) {
      return;
    }

    const contract = new ethers.Contract(
      veganChallenge.address,
      veganChallenge.abi,
      ethersReadonlyProvider
    );

    try {
      const config: any = await contract.getChallengeConfig();
      setChallengeConfig({
        duration: Number(config.duration),
        startTime: Number(config.startTime),
        isActive: config.isActive,
        organizer: config.organizer,
      });
      console.log("[useVeganChallenge] Challenge config refreshed:", {
        duration: Number(config.duration),
        startTime: Number(config.startTime),
        isActive: config.isActive,
        organizer: config.organizer,
      });
    } catch (e: any) {
      console.error("Failed to get challenge config:", e);
      setMessage(`Failed to refresh challenge config: ${e.message}`);
    }
  }, [veganChallenge.address, veganChallenge.abi, ethersReadonlyProvider]);

  // 刷新用户挑战状态
  const refreshChallengeStatus = useCallback(() => {
    if (!veganChallenge.address || !ethersReadonlyProvider || !ethersSigner) {
      return;
    }

    const contract = new ethers.Contract(
      veganChallenge.address,
      veganChallenge.abi,
      ethersReadonlyProvider
    );

    ethersSigner.getAddress().then((userAddress) => {
      contract
        .getChallengeStatus(userAddress)
        .then((status: any) => {
          setChallengeStatus({
            challengeCompleted: status.challengeCompleted,
            badgeMinted: status.badgeMinted,
            lastRecordTime: Number(status.lastRecordTime),
            firstCheckInBadgeMinted: status.firstCheckInBadgeMinted || false,
          });
        })
        .catch((e: any) => {
          console.error("Failed to get challenge status:", e);
        });
    });
  }, [veganChallenge.address, ethersReadonlyProvider, ethersSigner]);

  // 刷新加密天数 handle
  const refreshEncDays = useCallback(() => {
    console.log("[useVeganChallenge] call refreshEncDays()");
    if (isRefreshingRef.current) {
      return;
    }

    if (
      !veganChallengeRef.current ||
      !veganChallengeRef.current?.chainId ||
      !veganChallengeRef.current?.address ||
      !ethersReadonlyProvider ||
      !ethersSigner
    ) {
      setEncDaysHandle(undefined);
      return;
    }

    isRefreshingRef.current = true;
    setIsRefreshing(true);

    const thisChainId = veganChallengeRef.current.chainId;
    const thisVeganChallengeAddress = veganChallengeRef.current.address;

    const thisVeganChallengeContract = new ethers.Contract(
      thisVeganChallengeAddress,
      veganChallengeRef.current.abi,
      ethersReadonlyProvider
    );

    ethersSigner
      .getAddress()
      .then((userAddress) => {
        return thisVeganChallengeContract.getProgress(userAddress);
      })
      .then((value: any) => {
        console.log("[useVeganChallenge] getProgress() encDaysHandle=" + value[0]);
        if (
          sameChain.current?.(thisChainId) &&
          thisVeganChallengeAddress === veganChallengeRef.current?.address
        ) {
          setEncDaysHandle(value[0]);
        }

        isRefreshingRef.current = false;
        setIsRefreshing(false);
      })
      .catch((e: any) => {
        setMessage("VeganChallenge.getProgress() call failed! error=" + e);

        isRefreshingRef.current = false;
        setIsRefreshing(false);
      });
  }, [ethersReadonlyProvider, ethersSigner, sameChain]);

  useEffect(() => {
    refreshEncDays();
    refreshChallengeConfig();
    refreshChallengeStatus();
  }, [refreshEncDays, refreshChallengeConfig, refreshChallengeStatus]);

  const canDecrypt = useMemo(() => {
    return (
      veganChallenge.address &&
      instance &&
      ethersSigner &&
      !isRefreshing &&
      !isDecrypting &&
      encDaysHandle &&
      encDaysHandle !== ethers.ZeroHash &&
      encDaysHandle !== clearDays?.handle
    );
  }, [
    veganChallenge.address,
    instance,
    ethersSigner,
    isRefreshing,
    isDecrypting,
    encDaysHandle,
    clearDays,
  ]);

  // 解密加密天数
  const decryptEncDays = useCallback(() => {
    if (isRefreshingRef.current || isDecryptingRef.current) {
      return;
    }

    if (!veganChallenge.address || !instance || !ethersSigner) {
      return;
    }

    if (encDaysHandle === clearDaysRef.current?.handle) {
      return;
    }

    if (!encDaysHandle) {
      setClearDays(undefined);
      clearDaysRef.current = undefined;
      return;
    }

    if (encDaysHandle === ethers.ZeroHash) {
      setClearDays({ handle: encDaysHandle, clear: BigInt(0) });
      clearDaysRef.current = { handle: encDaysHandle, clear: BigInt(0) };
      return;
    }

    const thisChainId = chainId;
    const thisVeganChallengeAddress = veganChallenge.address;
    const thisEncDaysHandle = encDaysHandle;
    const thisEthersSigner = ethersSigner;

    isDecryptingRef.current = true;
    setIsDecrypting(true);
    setMessage("Start decrypt");

    const run = async () => {
      const isStale = () =>
        thisVeganChallengeAddress !== veganChallengeRef.current?.address ||
        !sameChain.current?.(thisChainId) ||
        !sameSigner.current?.(thisEthersSigner);

      try {
        const sig: FhevmDecryptionSignature | null =
          await FhevmDecryptionSignature.loadOrSign(
            instance,
            [veganChallenge.address as `0x${string}`],
            ethersSigner,
            fhevmDecryptionSignatureStorage
          );

        if (!sig) {
          setMessage("Unable to build FHEVM decryption signature");
          return;
        }

        if (isStale()) {
          setMessage("Ignore FHEVM decryption");
          return;
        }

        setMessage("Call FHEVM userDecrypt...");

        const res = await instance.userDecrypt(
          [{ handle: thisEncDaysHandle, contractAddress: thisVeganChallengeAddress }],
          sig.privateKey,
          sig.publicKey,
          sig.signature,
          sig.contractAddresses,
          sig.userAddress,
          sig.startTimestamp,
          sig.durationDays
        );

        setMessage("FHEVM userDecrypt completed!");

        if (isStale()) {
          setMessage("Ignore FHEVM decryption");
          return;
        }

        const clearValue = (res as Record<string, bigint>)[thisEncDaysHandle];
        setClearDays({ handle: thisEncDaysHandle, clear: clearValue });
        clearDaysRef.current = {
          handle: thisEncDaysHandle,
          clear: clearValue,
        };

        setMessage("Encrypted days clear value is " + clearDaysRef.current.clear);
      } finally {
        isDecryptingRef.current = false;
        setIsDecrypting(false);
      }
    };

    run();
  }, [
    fhevmDecryptionSignatureStorage,
    ethersSigner,
    veganChallenge.address,
    instance,
    encDaysHandle,
    chainId,
    sameChain,
    sameSigner,
  ]);

  const canRecord = useMemo(() => {
    return (
      veganChallenge.address &&
      instance &&
      ethersSigner &&
      !isRefreshing &&
      !isRecording &&
      challengeConfig?.isActive
    );
  }, [
    veganChallenge.address,
    instance,
    ethersSigner,
    isRefreshing,
    isRecording,
    challengeConfig,
  ]);

  // 记录每日进度
  const recordProgress = useCallback(
    (completed: boolean) => {
      if (isRefreshingRef.current || isRecordingRef.current) {
        return;
      }

      if (!veganChallenge.address || !instance || !ethersSigner) {
        return;
      }

      const thisChainId = chainId;
      const thisVeganChallengeAddress = veganChallenge.address;
      const thisEthersSigner = ethersSigner;
      const thisVeganChallengeContract = new ethers.Contract(
        thisVeganChallengeAddress,
        veganChallenge.abi,
        thisEthersSigner
      );

      isRecordingRef.current = true;
      setIsRecording(true);
      setMessage(`Recording progress (completed: ${completed})...`);

      const run = async () => {
        const isStale = () =>
          thisVeganChallengeAddress !== veganChallengeRef.current?.address ||
          !sameChain.current?.(thisChainId) ||
          !sameSigner.current?.(thisEthersSigner);

        try {
          setMessage(`Call recordProgress(${completed})...`);

          const tx: ethers.TransactionResponse =
            await thisVeganChallengeContract.recordProgress(completed);

          setMessage(`Wait for tx:${tx.hash}...`);

          const receipt = await tx.wait();

          setMessage(`Record progress completed status=${receipt?.status}`);

          if (isStale()) {
            setMessage(`Ignore record progress`);
            return;
          }

          refreshEncDays();
          refreshChallengeStatus();
        } catch (error: any) {
          setMessage(`Record progress failed: ${error.message}`);
        } finally {
          isRecordingRef.current = false;
          setIsRecording(false);
        }
      };

      run();
    },
    [
      ethersSigner,
      veganChallenge.address,
      veganChallenge.abi,
      instance,
      chainId,
      refreshEncDays,
      refreshChallengeStatus,
      sameChain,
      sameSigner,
    ]
  );

  // 启动挑战
  const startChallenge = useCallback(
    (duration: number) => {
      if (isRefreshingRef.current || isRecordingRef.current) {
        return;
      }

      if (!veganChallenge.address || !ethersSigner) {
        return;
      }

      const thisVeganChallengeContract = new ethers.Contract(
        veganChallenge.address,
        veganChallenge.abi,
        ethersSigner
      );

      setIsRecording(true);
      setMessage(`Starting challenge (duration: ${duration} days)...`);

      const run = async () => {
        try {
          const tx: ethers.TransactionResponse =
            await thisVeganChallengeContract.startChallenge(duration);

          setMessage(`Wait for tx:${tx.hash}...`);
          const receipt = await tx.wait();
          setMessage(`Challenge started! status=${receipt?.status}`);

          refreshChallengeConfig();
        } catch (error: any) {
          setMessage(`Start challenge failed: ${error.message}`);
        } finally {
          setIsRecording(false);
        }
      };

      run();
    },
    [ethersSigner, veganChallenge.address, veganChallenge.abi, refreshChallengeConfig]
  );

  // 领取首次打卡徽章
  const claimFirstCheckInBadge = useCallback(async () => {
    if (!veganChallenge.address || !ethersSigner) {
      setMessage("Please connect your wallet first");
      console.error("[useVeganChallenge] Missing address or signer");
      return;
    }

    console.log("[useVeganChallenge] claimFirstCheckInBadge called", {
      address: veganChallenge.address,
      hasSigner: !!ethersSigner,
    });

    const thisVeganChallengeContract = new ethers.Contract(
      veganChallenge.address,
      veganChallenge.abi,
      ethersSigner
    );

    // 检查合约是否有这个函数
    if (!thisVeganChallengeContract.claimFirstCheckInBadge) {
      const errorMsg = "Contract does not have claimFirstCheckInBadge function. Please redeploy the contract.";
      setMessage(errorMsg);
      console.error("[useVeganChallenge]", errorMsg);
      throw new Error(errorMsg);
    }

    setIsRecording(true);
    setMessage("Claiming first check-in badge...");

    const run = async () => {
      try {
        console.log("[useVeganChallenge] Calling claimFirstCheckInBadge()...");
        const tx: ethers.TransactionResponse =
          await thisVeganChallengeContract.claimFirstCheckInBadge();

        console.log("[useVeganChallenge] Transaction sent:", tx.hash);
        setMessage(`Transaction sent! Hash: ${tx.hash}. Waiting for confirmation...`);
        
        const receipt = await tx.wait();
        console.log("[useVeganChallenge] Transaction confirmed:", receipt);
        setMessage(`First check-in badge claimed successfully! Status: ${receipt?.status === 1 ? "Success" : "Failed"}`);

        // 刷新状态
        await refreshChallengeStatus();
      } catch (error: any) {
        const errorMsg = error.message || "Unknown error";
        console.error("[useVeganChallenge] Claim failed:", error);
        setMessage(`Claim failed: ${errorMsg}`);
        throw error; // 重新抛出错误以便 UI 处理
      } finally {
        setIsRecording(false);
      }
    };

    await run();
  }, [ethersSigner, veganChallenge.address, veganChallenge.abi, refreshChallengeStatus]);

  return {
    contractAddress: veganChallenge.address,
    canDecrypt,
    canGetProgress: canGetProgress,
    canRecord,
    recordProgress,
    startChallenge,
    decryptEncDays,
    refreshEncDays,
    refreshChallengeConfig,
    refreshChallengeStatus,
    claimFirstCheckInBadge,
    isDecrypted,
    message,
    clearDays: clearDays?.clear,
    encDaysHandle: encDaysHandle,
    isDecrypting,
    isRefreshing,
    isRecording,
    isDeployed,
    challengeConfig,
    challengeStatus,
  };
};

