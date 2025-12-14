import { createRoot } from "react-dom/client";
import "./global.css";
import App from "./App.tsx";
import { Toaster } from "sonner";
import { WebSocketProvider } from "@/contexts/WebSocketContext.tsx";

createRoot(document.getElementById("root")!).render(
  <WebSocketProvider>
    <App />
    <Toaster richColors position="top-right" />
  </WebSocketProvider>
);
