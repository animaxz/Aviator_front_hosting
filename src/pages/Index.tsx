import { useState, useEffect } from "react";
import { AlertCircle } from "lucide-react";
import { Header } from "../components/dashboard/Header";
import { StatsPanel } from "../components/dashboard/StatsPanel";
import { TabNavigation, TabId } from "../components/dashboard/TabNavigation";
import { ActionButtons } from "../components/dashboard/ActionButtons";
import { AllChainsView } from "../components/chains/AllChainsView";
import { NormalPinkView } from "../components/chains/NormalPinkView";
import { UltraPinkView } from "../components/chains/UltraPinkView";
import { CooldownView } from "../components/chains/CooldownView";
import { useAviator } from "../hooks/AviatorProvider"; // ✅ Correct path
import { useMomentumAnalysis } from "../hooks/useMomentumAnalysis";

const Index = () => {
  const [activeTab, setActiveTab] = useState<TabId>("analysis");

  // ✅ Use global context instead of local hook
  const {
    rounds,
    chains,
    isLoading,
    isConnected,
    lastSync,
    backendUrl,
    setBackendUrl,
    loadDataFromAPI,
    clearData,
  } = useAviator();

  // ✅ Debug log
  useEffect(() => {
    console.log("Index.tsx - Chains received:", chains.length);
    if (chains.length > 0) {
      const lastChain = chains[chains.length - 1] as any;
      console.log("Last chain:", { 
        isIncomplete: lastChain?.isIncomplete,
        position: lastChain?.currentPosition
      });
    }
  }, [chains]);

  const stats = useMomentumAnalysis(rounds, chains);

  // ✅ Calculate correct stats from chains
  const normalPinkCount = chains.filter((c: any) => {
    if (c.isIncomplete) return false; // Exclude incomplete
    if (c.pinkRound && c.pinkRound.isNormalPink) return true;
    const pinkValue = c.pinkValue || 0;
    return c.pinkHit && pinkValue >= 10 && pinkValue < 40;
  }).length;

  const ultraPinkCount = chains.filter((c: any) => {
    if (c.isIncomplete) return false; // Exclude incomplete
    if (c.pinkRound && c.pinkRound.isUltraPink) return true;
    const pinkValue = c.pinkValue || 0;
    return c.pinkHit && pinkValue >= 40;
  }).length;

  const spikeCount = chains.reduce((total: number, c: any) => {
    const roundsData = c.rounds || c.data || [];
    return total + roundsData.filter((r: any) => r.state === 'SPIKE').length;
  }, 0);

  const buildingChainCount = chains.filter((c: any) => c.isIncomplete).length;

  const renderContent = () => {
    if (rounds.length === 0) {
      return (
        <div className="text-center py-16 md:py-20 bg-gray-900/30 rounded-2xl border-2 border-dashed border-gray-700">
          <AlertCircle size={48} className="mx-auto text-gray-500 mb-4" />
          <p className="text-xl md:text-2xl text-gray-300 font-bold">
            No data loaded
          </p>
          <p className="text-gray-500 mt-2 text-sm md:text-base">
            Waiting for live data from your backend...
          </p>
        </div>
      );
    }

    switch (activeTab) {
      case "normal-pink":
        return <NormalPinkView chains={chains} />; // ✅ PASS REAL CHAINS
      case "ultra-pink":
        return <UltraPinkView chains={chains} />; // ✅ PASS REAL CHAINS
      case "cooldown":
        return <CooldownView chains={chains} />; // ✅ PASS REAL CHAINS
      default:
        return <AllChainsView chains={chains} />; // ✅ PASS REAL CHAINS
    }
  };

  return (
    <div className="min-h-screen bg-black relative overflow-hidden p-4 md:p-6">
      {/* Background grid */}
      <div
        className="fixed inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(#06b6d4 1px, transparent 1px), linear-gradient(90deg, #06b6d4 1px, transparent 1px)",
          backgroundSize: "50px 50px",
          animation: "grid-flow 20s linear infinite",
        }}
      />

      <div className="max-w-7xl mx-auto relative z-10">
        <Header
          isConnected={isConnected}
          lastSync={lastSync}
          backendUrl={backendUrl}
          setBackendUrl={setBackendUrl}
        />

        <ActionButtons
          onAddRound={() => {}}
          onExport={() => {}}
          onClear={clearData}
          onRefresh={loadDataFromAPI}
          hasData={rounds.length > 0}
          isLoading={isLoading}
        />

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-8 gap-3 mb-6">
          <div className="bg-cyan-900/30 border border-cyan-500 rounded p-3 text-center">
            <p className="text-gray-400 text-xs">Chains</p>
            <p className="text-2xl font-bold text-cyan-400">{chains.length}</p>
          </div>
          <div className="bg-blue-900/30 border border-blue-500 rounded p-3 text-center">
            <p className="text-gray-400 text-xs">🔵 Blue</p>
            <p className="text-2xl font-bold text-blue-400">{stats.blueCount || 0}</p>
          </div>
          <div className="bg-purple-900/30 border border-purple-500 rounded p-3 text-center">
            <p className="text-gray-400 text-xs">🟣 Purple</p>
            <p className="text-2xl font-bold text-purple-400">{stats.purpleCount || 0}</p>
          </div>
          <div className="bg-yellow-900/30 border border-yellow-500 rounded p-3 text-center">
            <p className="text-gray-400 text-xs">⚡ Spikes</p>
            <p className="text-2xl font-bold text-yellow-400">{spikeCount}</p>
          </div>
          <div className="bg-pink-900/30 border border-pink-500 rounded p-3 text-center">
            <p className="text-gray-400 text-xs">💗 Normal</p>
            <p className="text-2xl font-bold text-pink-400">{normalPinkCount}</p>
          </div>
          <div className="bg-rose-900/30 border border-rose-500 rounded p-3 text-center">
            <p className="text-gray-400 text-xs">🩷 Ultra</p>
            <p className="text-2xl font-bold text-rose-400">{ultraPinkCount}</p>
          </div>
          <div className="bg-red-900/30 border border-red-500 rounded p-3 text-center">
            <p className="text-gray-400 text-xs">🔴 Building</p>
            <p className="text-2xl font-bold text-red-400">{buildingChainCount}</p>
          </div>
          <div className="bg-green-900/30 border border-green-500 rounded p-3 text-center">
            <p className="text-gray-400 text-xs">Avg Length</p>
            <p className="text-2xl font-bold text-green-400">15.3P</p>
          </div>
        </div>

        <TabNavigation activeTab={activeTab} onTabChange={setActiveTab} />

        {renderContent()}
      </div>

      <style>{`
        @keyframes grid-flow {
          0% { transform: translate(0, 0); }
          100% { transform: translate(50px, 50px); }
        }
      `}</style>
    </div>
  );
};

export default Index;