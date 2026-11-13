import React, { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import { MessageSquare, Users, Settings, Hash, RefreshCw, AlertCircle } from "lucide-react";
import { useI18n } from "../i18n/context";
import { fetchConversations, ConversationItem } from "../services/api";

export const Sidebar: React.FC = () => {
  const { t } = useI18n();
  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /**
   * Loads the active conversation channel list from the backend API.
   */
  const loadChannels = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const list = await fetchConversations();
      setConversations(list);
    } catch (err: any) {
      setError(err?.message || "Failed to connect to gateway");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadChannels();
  }, []);

  const groups = conversations.filter((c) => c.type === "group");
  const directMessages = conversations.filter((c) => c.type === "direct");

  return (
    <aside className="w-64 border-r border-slate-200 bg-slate-50 flex flex-col justify-between flex-shrink-0">
      <div className="p-4 space-y-6 overflow-y-auto">
        {/* Loading state */}
        {isLoading && (
          <div className="space-y-3 py-4">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-indigo-600" />
              <span>Connecting to gateway...</span>
            </div>
            <div className="space-y-2">
              <div className="h-8 rounded-xl bg-slate-200/60 animate-pulse" />
              <div className="h-8 rounded-xl bg-slate-200/60 animate-pulse" />
            </div>
          </div>
        )}

        {/* Error state */}
        {!isLoading && error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 space-y-2">
            <div className="flex items-center gap-1.5 font-medium">
              <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 text-rose-600" />
              <span>Offline / Gateway Unreachable</span>
            </div>
            <button
              onClick={loadChannels}
              className="w-full py-1 px-2 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-800 text-[11px] font-semibold transition-colors"
            >
              Retry Connection
            </button>
          </div>
        )}

        {/* Group Channels */}
        {!isLoading && !error && (
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2 font-mono flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-indigo-600" />
                <span>{t("sidebar.groupChannels")}</span>
              </div>
              <button onClick={loadChannels} title="Refresh" className="text-slate-400 hover:text-slate-600">
                <RefreshCw className="w-3 h-3" />
              </button>
            </h4>

            {groups.length === 0 ? (
              <p className="text-[11px] text-slate-400 italic px-2 py-1">No group channels found.</p>
            ) : (
              <ul className="space-y-1">
                {groups.map((ch) => (
                  <li key={ch.id}>
                    <NavLink
                      to={`/conversations/${ch.id}`}
                      className={({ isActive }) =>
                        `flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                          isActive
                            ? "bg-white text-indigo-600 border border-slate-200 shadow-sm font-semibold"
                            : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                        }`
                      }
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Hash className="w-3.5 h-3.5 flex-shrink-0 text-slate-400" />
                        <span className="truncate">{ch.name}</span>
                      </div>
                      {ch.unreadCount > 0 && (
                        <span className="px-1.5 py-0.5 rounded-full bg-indigo-600 text-white text-[10px] font-bold font-mono">
                          {ch.unreadCount}
                        </span>
                      )}
                    </NavLink>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Direct Messages */}
        {!isLoading && !error && (
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2 font-mono flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
              <span>{t("sidebar.directMessages")}</span>
            </h4>

            {directMessages.length === 0 ? (
              <p className="text-[11px] text-slate-400 italic px-2 py-1">No direct messages yet.</p>
            ) : (
              <ul className="space-y-1">
                {directMessages.map((dm) => (
                  <li key={dm.id}>
                    <NavLink
                      to={`/conversations/${dm.id}`}
                      className={({ isActive }) =>
                        `flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                          isActive
                            ? "bg-white text-indigo-600 border border-slate-200 shadow-sm font-semibold"
                            : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                        }`
                      }
                    >
                      <div className="flex items-center gap-2 truncate">
                        <div className="w-2 h-2 rounded-full bg-emerald-500 flex-shrink-0" />
                        <span className="truncate">{dm.name}</span>
                      </div>
                      {dm.unreadCount > 0 && (
                        <span className="px-1.5 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-bold font-mono">
                          {dm.unreadCount}
                        </span>
                      )}
                    </NavLink>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      {/* Footer Navigation: Settings */}
      <div className="p-3 border-t border-slate-200 bg-white">
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
              isActive
                ? "bg-indigo-50 text-indigo-600 border border-indigo-200 font-semibold"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`
          }
        >
          <Settings className="w-4 h-4" />
          <span>{t("sidebar.settings")}</span>
        </NavLink>
      </div>
    </aside>
  );
};
