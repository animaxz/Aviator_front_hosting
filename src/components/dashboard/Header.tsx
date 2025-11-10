import React from "react";

export const Header = ({
  isConnected,
  lastSync,
  backendUrl,
  setBackendUrl,
}: {
  isConnected: boolean;
  lastSync: string | null;
  backendUrl: string;
  setBackendUrl: (url: string) => void;
}) => {
  const handleBackendChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const url = e.target.value;
    setBackendUrl(url);
    localStorage.setItem("aviator_backend", url);
  };

  return (
    <div className="text-center mb-6">
      <h1
        className="text-4xl md:text-5xl font-black mb-2"
        style={{
          background:
            "linear-gradient(135deg, #ec4899 0%, #a855f7 50%, #ec4899 100%)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
        }}
      >
        🚀 MOMENTUM INDEX
      </h1>
      <p className="text-cyan-400 mb-3 font-semibold">
        Advanced Chain & Position Analytics
      </p>

      {/* Connection indicator */}
      <div
        className={`inline-flex items-center gap-3 px-4 py-2 rounded-full border-2 ${
          isConnected ? "border-green-500" : "border-red-500"
        }`}
        style={{
          backgroundColor: isConnected
            ? "rgba(34,197,94,0.1)"
            : "rgba(239,68,68,0.1)",
        }}
      >
        <div
          className={`w-2.5 h-2.5 rounded-full ${
            isConnected ? "bg-green-500 animate-pulse" : "bg-red-500"
          }`}
        ></div>
        <span className="text-white text-sm font-bold">
          {isConnected
            ? `Connected ✅ (Last Sync: ${lastSync || "now"})`
            : "Disconnected ❌"}
        </span>
      </div>

      


      {/* Backend Switcher */}
      <div className="mt-4 flex justify-center">
        <select
          value={backendUrl}
          onChange={handleBackendChange}
          className="bg-gray-900 border border-cyan-500 text-white rounded-lg px-3 py-2 text-sm focus:outline-none"
        >
          <option value="http://localhost:8080">🌐 Localhost (8080)</option>
          <option value="https://matterless-kathe-uninclosed.ngrok-free.dev">
            🔗 Ngrok Server
          </option>
        </select>
      </div>
    </div>
  );
};
