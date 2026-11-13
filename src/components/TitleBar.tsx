import React, { useState } from "react";
import { Mic, MicOff, Globe, Layers, Wifi } from "lucide-react";
import { useI18n } from "../i18n/context";
import { toggleMicMute } from "../tauri/bridge";

export const TitleBar: React.FC = () => {
  const { language, setLanguage, t } = useI18n();
  const [isMuted, setIsMuted] = useState(false);

  const handleToggleMic = async () => {
    const nextState = await toggleMicMute();
    setIsMuted(nextState);
  };

  return (
    <header className="h-10 w-full bg-white border-b border-slate-200 flex items-center justify-between px-4 select-none flex-shrink-0">
      {/* Left: Window title & branding */}
      <div className="flex items-center gap-2">
        <div className="w-5 h-5 rounded-md bg-indigo-600 flex items-center justify-center">
          <Layers className="w-3 h-3 text-white" />
        </div>
        <span className="font-bold text-xs text-slate-800 tracking-wide">{t("app.title")}</span>
      </div>

      {/* Center: Connection status */}
      <div className="flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] text-emerald-700 font-medium">
        <Wifi className="w-3 h-3" />
        <span>{t("app.statusConnected")}</span>
      </div>

      {/* Right: Quick desktop controls */}
      <div className="flex items-center gap-2">
        <button
          onClick={handleToggleMic}
          className={`p-1.5 rounded-lg border text-xs transition-colors ${
            isMuted
              ? "bg-rose-50 border-rose-200 text-rose-600"
              : "bg-slate-100 border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-200"
          }`}
          title="Toggle Microphone"
        >
          {isMuted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
        </button>

        <button
          onClick={() => setLanguage(language === "en" ? "vi" : "en")}
          className="flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100 border border-slate-200 text-xs text-slate-600 hover:text-slate-900 hover:bg-slate-200"
          title="Toggle Language"
        >
          <Globe className="w-3 h-3 text-indigo-600" />
          <span className="uppercase text-[10px] font-semibold">{language}</span>
        </button>
      </div>
    </header>
  );
};
