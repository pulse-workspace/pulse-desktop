import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Send, Phone, Video, Smile, Paperclip, Hash, ShieldCheck, RefreshCw, AlertCircle, MessageSquare } from "lucide-react";
import { useI18n } from "../i18n/context";
import { fetchMessages, sendChatMessage, ChatMessage } from "../services/api";

export const ChatView: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const activeConvId = id || "conv_general";
  const { t } = useI18n();
  const navigate = useNavigate();

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);

  /**
   * Fetches the message history for the active conversation from the gateway API.
   */
  const loadMessages = async (convId: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const history = await fetchMessages(convId);
      setMessages(history);
    } catch (err: any) {
      setError(err?.message || "Failed to load messages from gateway");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadMessages(activeConvId);
  }, [activeConvId]);

  /**
   * Handles user submission of a new chat message to the gateway.
   */
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = inputText.trim();
    if (!text || isSending) return;

    setIsSending(true);
    try {
      const sent = await sendChatMessage(activeConvId, text);
      setMessages((prev) => [...prev, sent]);
      setInputText("");
    } catch (err: any) {
      setError(err?.message || "Failed to send message");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-white overflow-hidden">
      {/* Conversation Header */}
      <div className="h-14 border-b border-slate-200 px-6 flex items-center justify-between bg-slate-50 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
            <Hash className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 font-mono">{activeConvId}</h3>
            <span className="text-[10px] text-slate-500 flex items-center gap-1 font-medium">
              <ShieldCheck className="w-3 h-3 text-emerald-600" />
              Live Gateway WebSocket Session
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate(`/call/${activeConvId}?type=voice`)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs text-slate-700 hover:text-slate-900 hover:bg-slate-50 shadow-sm transition-all font-medium"
          >
            <Phone className="w-3.5 h-3.5 text-indigo-600" />
            <span>{t("chat.startAudioCall")}</span>
          </button>
          <button
            onClick={() => navigate(`/call/${activeConvId}?type=video`)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-xs text-white font-medium shadow-sm transition-all"
          >
            <Video className="w-3.5 h-3.5" />
            <span>{t("chat.startVideoCall")}</span>
          </button>
        </div>
      </div>

      {/* Message Feed Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/50">
        {/* Loading state */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center h-full text-slate-500 space-y-2">
            <RefreshCw className="w-6 h-6 animate-spin text-indigo-600" />
            <span className="text-xs">Fetching messages from Gateway...</span>
          </div>
        )}

        {/* Error state */}
        {!isLoading && error && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 max-w-md mx-auto text-center space-y-2">
            <AlertCircle className="w-5 h-5 mx-auto text-rose-600" />
            <p className="text-xs font-medium">{error}</p>
            <button
              onClick={() => loadMessages(activeConvId)}
              className="px-3 py-1 bg-rose-100 hover:bg-rose-200 text-rose-800 text-xs rounded-lg transition-colors font-medium"
            >
              Retry
            </button>
          </div>
        )}

        {/* Empty state (No Mock Data) */}
        {!isLoading && !error && messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-slate-400 space-y-3">
            <div className="w-12 h-12 rounded-full bg-white border border-slate-200 shadow-sm flex items-center justify-center text-slate-400">
              <MessageSquare className="w-6 h-6" />
            </div>
            <div className="text-center">
              <h4 className="text-xs font-semibold text-slate-700">No messages in this channel yet</h4>
              <p className="text-[11px] text-slate-500 mt-0.5">Send a message below to start the conversation.</p>
            </div>
          </div>
        )}

        {/* Real Message List */}
        {!isLoading && !error && messages.map((m) => (
          <div key={m.id} className={`flex ${m.isSelf ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-md rounded-2xl p-3.5 text-xs ${
                m.isSystem
                  ? "bg-slate-100 border border-slate-200 text-slate-600 text-center w-full max-w-lg mx-auto"
                  : m.isSelf
                  ? "bg-indigo-600 text-white rounded-br-none shadow-sm"
                  : "bg-white border border-slate-200 text-slate-800 rounded-bl-none shadow-sm"
              }`}
            >
              {!m.isSystem && (
                <div className="flex items-center justify-between gap-4 mb-1 text-[10px] opacity-80">
                  <span className="font-semibold">{m.sender}</span>
                  <span className="font-mono">{m.time}</span>
                </div>
              )}
              <p className="leading-relaxed">{m.body}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Input Composer */}
      <form onSubmit={handleSendMessage} className="p-4 border-t border-slate-200 bg-white flex-shrink-0">
        <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 border border-slate-200 focus-within:border-indigo-500 focus-within:bg-white transition-colors">
          <button type="button" className="p-1.5 text-slate-400 hover:text-slate-600">
            <Paperclip className="w-4 h-4" />
          </button>
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={t("chat.placeholder")}
            className="flex-1 bg-transparent text-xs text-slate-900 placeholder-slate-400 focus:outline-none"
          />
          <button type="button" className="p-1.5 text-slate-400 hover:text-slate-600">
            <Smile className="w-4 h-4" />
          </button>
          <button
            type="submit"
            disabled={!inputText.trim() || isSending}
            className="p-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white transition-colors shadow-sm"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
};
