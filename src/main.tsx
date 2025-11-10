import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";
// ⬇️ Change path based on where AviatorProvider.tsx is located
import { AviatorProvider } from "./hooks/AviatorProvider"; // if in src/context/
// import { AviatorProvider } from "./hooks/AviatorProvider"; // if in src/hooks/

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <AviatorProvider>
      <App />
    </AviatorProvider>
  </React.StrictMode>
);