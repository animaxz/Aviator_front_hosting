import React, { createContext, useContext } from "react";
import { useAviatorData } from "../hooks/useAviatorData";

const AviatorContext = createContext<any>(null);

export const AviatorProvider = ({ children }: { children: React.ReactNode }) => {
  const aviatorData = useAviatorData();
  
  console.log("🔷 AviatorProvider - chains count:", aviatorData.chains.length);
  if (aviatorData.chains.length > 0) {
    const lastChain = aviatorData.chains[aviatorData.chains.length - 1] as any;
    console.log("Last chain:", { 
      isIncomplete: lastChain?.isIncomplete, 
      length: lastChain?.length,
      currentPosition: lastChain?.currentPosition
    });
  }
  
  return (
    <AviatorContext.Provider value={aviatorData}>
      {children}
    </AviatorContext.Provider>
  );
};

export const useAviator = () => {
  const context = useContext(AviatorContext);
  if (!context) throw new Error("useAviator must be used within AviatorProvider");
  return context;
};