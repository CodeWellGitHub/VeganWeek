import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { MetaMaskProvider } from "./hooks/metamask/useMetaMaskProvider";
import { MetaMaskEthersSignerProvider } from "./hooks/metamask/useMetaMaskEthersSigner";
import { InMemoryStorageProvider } from "./hooks/useInMemoryStorage";
import { useMetaMaskEthersSigner } from "./hooks/metamask/useMetaMaskEthersSigner";
import { useFhevm } from "./fhevm/useFhevm";
import { useInMemoryStorage } from "./hooks/useInMemoryStorage";
import { useVeganChallenge } from "./hooks/useVeganChallenge";
import { Navbar } from "./components/Navbar";
import { Dashboard } from "./pages/Dashboard";
import { ChallengeRecord } from "./pages/ChallengeRecord";
import { ProgressView } from "./pages/ProgressView";
import { Rewards } from "./pages/Rewards";
import { Community } from "./pages/Community";
import { StartChallenge } from "./pages/StartChallenge";
import { Leaf } from "lucide-react";

const initialMockChains: Record<number, string> = {
  31337: "http://localhost:8545",
};

function AppContent() {
  const {
    provider,
    chainId,
    accounts,
    isConnected,
    connect,
    ethersSigner,
    ethersReadonlyProvider,
    sameChain,
    sameSigner,
  } = useMetaMaskEthersSigner();

  const { storage: fhevmDecryptionSignatureStorage } = useInMemoryStorage();

  const {
    instance: fhevmInstance,
    status: fhevmStatus,
  } = useFhevm({
    provider,
    chainId,
    initialMockChains,
    enabled: true,
  });

  const veganChallenge = useVeganChallenge({
    instance: fhevmInstance,
    fhevmDecryptionSignatureStorage,
    eip1193Provider: provider,
    chainId,
    ethersSigner,
    ethersReadonlyProvider,
    sameChain,
    sameSigner,
  });

  // Check if challenge is active
  const isChallengeActive = veganChallenge.challengeConfig?.isActive;

  if (!isConnected) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-vegan-50 via-vegan-100 to-green-100">
        <div className="text-center max-w-md">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-vegan-500 to-vegan-600 rounded-full mb-6 shadow-2xl">
            <Leaf className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-5xl font-bold bg-gradient-to-r from-vegan-600 to-vegan-800 bg-clip-text text-transparent mb-4">
            VeganWeek
          </h1>
          <p className="text-xl text-gray-700 mb-8">
            素食挑战加密记录 DApp
          </p>
          <button
            onClick={connect}
            className="bg-gradient-to-r from-vegan-600 to-vegan-700 hover:from-vegan-700 hover:to-vegan-800 text-white font-bold py-4 px-8 rounded-xl shadow-2xl transition-all transform hover:scale-105"
          >
            Connect to MetaMask
          </button>
          <p className="mt-6 text-sm text-gray-600">
            Powered by FHEVM - Your data is encrypted on-chain
          </p>
        </div>
      </div>
    );
  }

  if (!veganChallenge.isDeployed) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-red-100">
        <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md">
          <h2 className="text-2xl font-bold text-red-600 mb-4">
            Contract Not Deployed
          </h2>
          <p className="text-gray-700 mb-4">
            VeganChallenge contract is not deployed on chainId={chainId}
          </p>
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-sm text-gray-600">
              Please deploy the contract first:
            </p>
            <code className="text-xs block mt-2 bg-gray-800 text-white p-2 rounded">
              cd contracts && npx hardhat run scripts/deploy-simple.ts --network localhost
            </code>
          </div>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen bg-gradient-to-br from-vegan-50 via-green-50 to-emerald-50">
        <Navbar
          account={accounts?.[0]}
          chainId={chainId}
          isConnected={isConnected}
          onConnect={connect}
        />

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Routes>
            <Route
              path="/"
              element={
                isChallengeActive ? (
                  <Dashboard
                    veganChallenge={veganChallenge}
                    fhevmInstance={fhevmInstance}
                    fhevmStatus={fhevmStatus}
                  />
                ) : (
                  <StartChallenge
                    veganChallenge={veganChallenge}
                    onChallengeStarted={async () => {
                      // Refresh config and wait a bit for state to update
                      await veganChallenge.refreshChallengeConfig();
                      // Force a small delay to ensure state propagation
                      await new Promise(resolve => setTimeout(resolve, 500));
                    }}
                  />
                )
              }
            />
            <Route
              path="/record"
              element={
                <ChallengeRecord
                  veganChallenge={veganChallenge}
                  ethersSigner={ethersSigner}
                />
              }
            />
            <Route
              path="/progress"
              element={<ProgressView veganChallenge={veganChallenge} />}
            />
            <Route
              path="/rewards"
              element={<Rewards veganChallenge={veganChallenge} />}
            />
            <Route
              path="/community"
              element={
                <Community
                  veganChallenge={veganChallenge}
                  fhevmInstance={fhevmInstance}
                  fhevmDecryptionSignatureStorage={fhevmDecryptionSignatureStorage}
                />
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

function App() {
  return (
    <MetaMaskProvider>
      <MetaMaskEthersSignerProvider initialMockChains={initialMockChains}>
        <InMemoryStorageProvider>
          <AppContent />
        </InMemoryStorageProvider>
      </MetaMaskEthersSignerProvider>
    </MetaMaskProvider>
  );
}

export default App;
