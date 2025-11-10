import { useEffect, useState, useRef } from "react";
import axios from "axios";
import { processRoundsWithChains, Chain, ProcessedRound, isResetPosition } from "../types/aviator";

export function useAviatorData() {
  const [rounds, setRounds] = useState<any[]>([]);
  const [chains, setChains] = useState<Chain[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [lastSync, setLastSync] = useState<string | null>(null);

  const [backendUrl, setBackendUrl] = useState("http://127.0.0.1:8080");
  const ngrokUrl = "https://matterless-kathe-uninclosed.ngrok-free.dev";
  
  const lastRoundId = useRef<string | null>(null);

  // 🛰 Fetch function
  const fetchData = async (url: string) => {
    try {
      console.log("📡 Fetching data from:", `${url}/data`);
      const res = await axios.get(`${url}/data`);
      const data = res.data;

      let fetchedRounds: any[] = [];

      // Handle all JSON structures from backend
      if (Array.isArray(data.rounds)) {
        fetchedRounds = data.rounds;
      } else if (Array.isArray(data)) {
        fetchedRounds = data;
      } else if (data.round) {
        fetchedRounds = [data];
      }

      console.log("🟢 Received rounds:", fetchedRounds.length);

      if (fetchedRounds.length > 0) {
        setRounds(fetchedRounds);
        
        // ✅ Check if backend is sending complete chain objects
        const isChainData = fetchedRounds.length > 0 && 
                           (fetchedRounds[0].rounds !== undefined || fetchedRounds[0].pinkRound !== undefined);
        
        let allChains: any[] = [];
        
        if (isChainData) {
          // ✅ Backend sending complete chains
          console.log("✅ Receiving complete chains from backend");
          allChains = [...fetchedRounds];
          
          // ✅ Check if there's an incomplete chain (last chain without pinkRound or next rounds)
          const lastChain = allChains[allChains.length - 1];
          if (lastChain && !lastChain.pinkRound) {
            console.log(`🔴 BUILDING CHAIN #${allChains.length} - ${lastChain.length} rounds`);
          }
          
          console.log(`📊 Received ${allChains.length} complete chains`);
        } else {
          // ✅ Backend sending raw rounds - find new ones
          const newRoundsData = lastRoundId.current 
            ? fetchedRounds.filter(r => {
                const roundNum = parseInt(r.round);
                const lastNum = parseInt(lastRoundId.current || "0");
                return roundNum > lastNum;
              })
            : fetchedRounds;

          if (newRoundsData.length > 0) {
            console.log(`🆕 NEW ROUNDS DETECTED: +${newRoundsData.length}`);
            
            // ✅ Process new rounds to build chains
            const { processed, chainGroups, incompleteChain } = processRoundsWithChains(newRoundsData);
            
            console.log(`✅ Processed NEW rounds: ${processed.length}`);
            console.log(`✅ New completed chains: ${chainGroups.length}`);
            
            // ✅ Add new chains to existing ones
            allChains = [...allChains, ...chainGroups];
            
            if (incompleteChain && incompleteChain.length > 0) {
              allChains.push(incompleteChain);
              const lastMult = incompleteChain.rounds[incompleteChain.rounds.length - 1].multiplier.toFixed(2);
              console.log(`🔴 BUILDING CHAIN #${allChains.length} - Position: P${incompleteChain.currentPosition}, Rounds: ${incompleteChain.length}, Last Mult: ${lastMult}x`);
            }
          } else {
            console.log("⏸️ No new rounds");
            allChains = chains; // Keep existing chains
          }
          
          // Update last round ID
          if (fetchedRounds.length > 0) {
            lastRoundId.current = fetchedRounds[fetchedRounds.length - 1].round;
          }
        }
        
        // ✅ Calculate stats
        const completedChains = allChains.filter((c: any) => c.pinkRound);
        const incompleteChains = allChains.filter((c: any) => !c.pinkRound);
        const normalPinks = completedChains.filter((c: any) => c.pinkRound?.isNormalPink).length;
        const ultraPinks = completedChains.filter((c: any) => c.pinkRound?.isUltraPink).length;
        const cooldowns = completedChains.filter((c: any) => c.isCooldown).length;
        
        console.log(`📊 Completed: ${completedChains.length}, Building: ${incompleteChains.length}, Normal Pink: ${normalPinks}, Ultra Pink: ${ultraPinks}, Cooldowns: ${cooldowns}`);
        
        setChains(allChains);
        setIsConnected(true);
        setLastSync(new Date().toLocaleTimeString());
        return true;
      } else {
        console.warn("⚠️ No valid rounds found in API response");
        return false;
      }
    } catch (err: any) {
      console.warn("❌ Fetch error:", err.message);
      setIsConnected(false);
      return false;
    }
  };

  // 🔄 Load data from API with local → ngrok fallback
  const loadDataFromAPI = async () => {
    setIsLoading(true);
    let ok = await fetchData(backendUrl);
    if (!ok && backendUrl !== ngrokUrl) {
      console.log("🌐 Retrying Ngrok fallback...");
      await fetchData(ngrokUrl);
    }
    setIsLoading(false);
  };

  // 🚀 Auto-refresh every 2 seconds for LIVE updates
  useEffect(() => {
    loadDataFromAPI();
    const interval = setInterval(loadDataFromAPI, 2000);
    return () => clearInterval(interval);
  }, [backendUrl]);

  const clearData = () => {
    setRounds([]);
    setChains([]);
    lastRoundId.current = null;
  };

  return {
    rounds,
    chains,
    backendUrl,
    setBackendUrl,
    isConnected,
    isLoading,
    lastSync,
    loadDataFromAPI,
    clearData,
  };
}