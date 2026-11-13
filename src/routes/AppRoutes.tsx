import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { TitleBar } from "../components/TitleBar";
import { Sidebar } from "../components/Sidebar";
import { ChatView } from "./ChatView";
import { CallView } from "./CallView";
import { SettingsView } from "./SettingsView";

export const AppRoutes: React.FC = () => {
  return (
    <BrowserRouter>
      <div className="flex flex-col h-screen w-screen overflow-hidden bg-slate-950">
        <TitleBar />
        <div className="flex-1 flex overflow-hidden">
          <Sidebar />
          <Routes>
            <Route path="/conversations/:id" element={<ChatView />} />
            <Route path="/call/:id" element={<CallView />} />
            <Route path="/settings" element={<SettingsView />} />
            <Route path="*" element={<Navigate to="/conversations/conv_eng" replace />} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  );
};

