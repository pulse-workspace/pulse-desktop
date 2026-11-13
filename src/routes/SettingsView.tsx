import React, { useState, useEffect } from "react";
import { Settings, Cpu, Check } from "lucide-react";
import { useI18n } from "../i18n/context";
import { getDesktopInfo, setUnreadBadge, DesktopInfo } from "../tauri/bridge";

export const SettingsView: React.FC = () => {
  const { t } = useI18n();
  const [gatewayUrl, setGatewayUrl] = useState("ws://localhost:32001/ws");
  const [saved, setSaved] = useState(false);
  const [info, setInfo] = useState<DesktopInfo | null>(null);

  useEffect(() => {
    getDesktopInfo().then(setInfo);
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleTestBadge = async (count: number) => {
    await setUnreadBadge(count);
  };

  return (
    <div className="flex-1 overflow-y-auto p-8 bg-slate-50 space-y-8">
      <div>
        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <Settings className="w-5 h-5 text-indigo-600" />
          <span>{t("settings.title")}</span>
        </h2>
        <p className="text-xs text-slate-500 mt-1">Configure client networking and local desktop integration.</p>
      </div>

      {/* Network Configuration Form */}
      <form onSubmit={handleSave} className="p-6 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-4 max-w-xl">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            {t("settings.gatewayUrl")}
          </label>
          <input
            type="text"
            value={gatewayUrl}
            onChange={(e) => setGatewayUrl(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 font-mono focus:outline-none focus:border-indigo-500 focus:bg-white"
          />
        </div>

        <button
          type="submit"
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium shadow-sm transition-colors"
        >
          {saved ? <Check className="w-4 h-4 text-emerald-300" /> : null}
          <span>{saved ? "Saved!" : t("settings.save")}</span>
        </button>
      </form>

      {/* Desktop Info & Badge Test */}
      <div className="p-6 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-4 max-w-xl">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 font-mono flex items-center gap-2">
          <Cpu className="w-4 h-4 text-emerald-600" />
          <span>{t("settings.desktopInfo")}</span>
        </h3>

        {info && (
          <div className="grid grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-slate-500 block text-[10px]">OS</span>
              <span className="font-mono text-slate-900 font-bold">{info.os}</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-slate-500 block text-[10px]">Architecture</span>
              <span className="font-mono text-indigo-600 font-bold">{info.arch}</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-slate-500 block text-[10px]">App Version</span>
              <span className="font-mono text-emerald-600 font-bold">v{info.version}</span>
            </div>
          </div>
        )}

        <div className="pt-2">
          <span className="text-xs text-slate-600 block mb-2 font-medium">Test Native Dock Badge:</span>
          <div className="flex gap-2">
            <button
              onClick={() => handleTestBadge(1)}
              className="px-3 py-1.5 rounded-lg bg-slate-100 border border-slate-200 text-xs text-slate-700 hover:bg-slate-200 font-medium"
            >
              Badge 1
            </button>
            <button
              onClick={() => handleTestBadge(5)}
              className="px-3 py-1.5 rounded-lg bg-slate-100 border border-slate-200 text-xs text-slate-700 hover:bg-slate-200 font-medium"
            >
              Badge 5
            </button>
            <button
              onClick={() => handleTestBadge(0)}
              className="px-3 py-1.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-600 hover:bg-rose-100 font-medium"
            >
              Clear
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
