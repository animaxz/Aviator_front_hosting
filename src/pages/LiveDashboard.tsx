import React from "react";
import { useAviator } from "../hooks/AviatorProvider";

export default function LiveDashboard() {
  const {
    chains,
    rounds,
    backendUrl,
    setBackendUrl,
    isConnected,
    isLoading,
    lastSync,
    loadDataFromAPI,
  } = useAviator();

  // ✅ Calculate stats - handle both complete and incomplete chains
  const totalRounds = rounds.length;
  const totalChains = chains.length;
  const completedChains = chains.filter((c: any) => c.pinkRound && !c.isIncomplete).length;
  const incompleteChains = chains.filter((c: any) => c.isIncomplete).length;
  const normalPinkCount = chains.filter((c: any) => c.pinkRound?.isNormalPink).length;
  const ultraPinkCount = chains.filter((c: any) => c.pinkRound?.isUltraPink).length;
  const cooldownCount = chains.filter((c: any) => c.isCooldown).length;

  return (
    <div className="min-h-screen bg-black text-white p-6">
      <h1 className="text-4xl font-bold text-center mb-6">📊 Aviator Chains Dashboard</h1>

      {/* Connection Info */}
      <div className="flex flex-col md:flex-row items-center justify-between mb-6 gap-4 bg-gray-900/50 p-4 rounded-lg border border-gray-700">
        <div>
          <span className="font-semibold">Status:</span>{" "}
          {isConnected ? "🟢 Connected" : "🔴 Disconnected"}
        </div>
        <div>
          <span className="font-semibold">Last Sync:</span> {lastSync || "Never"}
        </div>
        <div className="flex gap-2">
          <select
            value={backendUrl}
            onChange={(e) => setBackendUrl(e.target.value)}
            className="bg-gray-800 p-2 rounded border border-gray-600 hover:border-gray-500"
          >
            <option value="http://127.0.0.1:8080">Localhost (8080)</option>
            <option value="https://matterless-kathe-uninclosed.ngrok-free.dev">
              Ngrok
            </option>
          </select>
          <button
            onClick={() => loadDataFromAPI()}
            disabled={isLoading}
            className="bg-indigo-600 px-4 py-2 rounded hover:bg-indigo-700 disabled:opacity-50"
          >
            {isLoading ? "Loading..." : "🔄 Refresh"}
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-4 mb-8">
        <div className="bg-cyan-900/30 border border-cyan-500 rounded p-4 text-center">
          <p className="text-gray-400 text-sm">Total Rounds</p>
          <p className="text-2xl font-bold text-cyan-400">{totalRounds}</p>
        </div>
        <div className="bg-purple-900/30 border border-purple-500 rounded p-4 text-center">
          <p className="text-gray-400 text-sm">Total Chains</p>
          <p className="text-2xl font-bold text-purple-400">{totalChains}</p>
        </div>
        <div className="bg-blue-900/30 border border-blue-500 rounded p-4 text-center">
          <p className="text-gray-400 text-sm">Completed</p>
          <p className="text-2xl font-bold text-blue-400">{completedChains}</p>
        </div>
        <div className="bg-red-900/30 border border-red-500 rounded p-4 text-center">
          <p className="text-gray-400 text-sm">🔴 Building</p>
          <p className="text-2xl font-bold text-red-400">{incompleteChains}</p>
        </div>
        <div className="bg-pink-900/30 border border-pink-500 rounded p-4 text-center">
          <p className="text-gray-400 text-sm">Normal Pink</p>
          <p className="text-2xl font-bold text-pink-400">{normalPinkCount}</p>
        </div>
        <div className="bg-rose-900/30 border border-rose-500 rounded p-4 text-center">
          <p className="text-gray-400 text-sm">Ultra Pink</p>
          <p className="text-2xl font-bold text-rose-400">{ultraPinkCount}</p>
        </div>
      </div>

      {/* Chains Table */}
      {chains.length > 0 ? (
        <div className="overflow-x-auto max-w-full">
          <table className="w-full border border-gray-700">
            <thead className="bg-gray-800">
              <tr>
                <th className="p-3 border border-gray-700 text-left">Chain #</th>
                <th className="p-3 border border-gray-700 text-left">Rounds</th>
                <th className="p-3 border border-gray-700 text-center">Length</th>
                <th className="p-3 border border-gray-700 text-center">Pink Value</th>
                <th className="p-3 border border-gray-700 text-center">Position</th>
                <th className="p-3 border border-gray-700 text-center">Type</th>
                <th className="p-3 border border-gray-700 text-center">Avg Mult</th>
              </tr>
            </thead>
            <tbody>
              {chains.map((chain: any, index: number) => {
                const isIncomplete = chain.isIncomplete;
                const pinkRound = chain.pinkRound;
                const lastRound = chain.rounds[chain.rounds.length - 1];
                
                return (
                  <tr 
                    key={`${chain.startRound}-${index}`} 
                    className={`border-t border-gray-700 ${isIncomplete ? "bg-red-900/20 hover:bg-red-900/30" : "hover:bg-gray-900"}`}
                  >
                    <td className="p-3 border border-gray-700 font-bold">
                      #{index + 1} {isIncomplete && "🔴"}
                    </td>
                    
                    {/* Multipliers Display */}
                    <td className="p-3 border border-gray-700 text-xs">
                      <div className="flex flex-wrap gap-1">
                        {chain.rounds.slice(0, 10).map((r: any, idx: number) => (
                          <span
                            key={`${r.round}-${idx}`}
                            className={`px-2 py-1 rounded ${
                              r.multiplier >= 40
                                ? "bg-rose-600 text-white font-bold"
                                : r.multiplier >= 10
                                ? "bg-pink-600 text-white font-bold"
                                : r.multiplier >= 2
                                ? "bg-purple-600 text-white"
                                : "bg-blue-600 text-white"
                            }`}
                          >
                            {r.multiplier.toFixed(2)}x
                          </span>
                        ))}
                        {chain.rounds.length > 10 && (
                          <span className="px-2 py-1 bg-gray-700 text-gray-300 rounded text-xs">
                            +{chain.rounds.length - 10} more
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Stats */}
                    <td className="p-3 border border-gray-700 text-center font-semibold">
                      {chain.length}
                    </td>
                    <td className="p-3 border border-gray-700 text-center font-bold">
                      {pinkRound ? (
                        pinkRound.multiplier >= 40 ? (
                          <span className="text-rose-400">🩷 {pinkRound.multiplier.toFixed(2)}x</span>
                        ) : (
                          <span className="text-pink-400">💗 {pinkRound.multiplier.toFixed(2)}x</span>
                        )
                      ) : (
                        <span className="text-gray-400">—</span>
                      )}
                    </td>
                    <td className="p-3 border border-gray-700 text-center font-bold">
                      <span className={isIncomplete ? "text-red-400" : "text-cyan-400"}>
                        P{lastRound?.positionInChain ?? '?'}
                      </span>
                    </td>
                    <td className="p-3 border border-gray-700 text-center text-sm">
                      <span className={`px-2 py-1 rounded text-xs font-bold ${
                        isIncomplete ? "bg-red-600 text-white" :
                        chain.isCooldown ? "bg-orange-600 text-white" :
                        pinkRound?.isUltraPink ? "bg-rose-600 text-white" :
                        "bg-pink-600 text-white"
                      }`}>
                        {isIncomplete ? "🔴 Building" : chain.isCooldown ? "🧊 Cooldown" : pinkRound?.isUltraPink ? "🩷 Ultra" : "💗 Normal"}
                      </span>
                    </td>
                    <td className="p-3 border border-gray-700 text-center text-cyan-400 font-bold">
                      {chain.avgMultiplier.toFixed(2)}x
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="text-center mt-20 text-gray-400">
          <p className="text-lg">No chain data yet...</p>
          <p className="text-sm">Waiting for backend connection 🔄</p>
        </div>
      )}
    </div>
  );
}