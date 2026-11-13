import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Mic, MicOff, Video, VideoOff, PhoneOff, Radio, Users, Loader2 } from "lucide-react";
import { toggleMicMute } from "../tauri/bridge";
import { fetchCallStatus, CallParticipant } from "../services/api";

export const CallView: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const roomId = id || "room_general";
  const navigate = useNavigate();

  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [participants, setParticipants] = useState<CallParticipant[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  /**
   * Loads the current WebRTC call room participants from the gateway.
   */
  const loadRoomState = async () => {
    setIsLoading(true);
    try {
      const state = await fetchCallStatus(roomId);
      setParticipants(state.participants);
    } catch {
      setParticipants([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadRoomState();
  }, [roomId]);

  /**
   * Toggles native microphone mute via Tauri OS bridge.
   */
  const handleToggleMic = async () => {
    const state = await toggleMicMute();
    setIsMuted(state);
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-50 p-6">
      {/* Call Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
          <h2 className="text-sm font-bold text-slate-900 font-mono">LiveKit WebRTC: {roomId}</h2>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-600 font-mono bg-white px-3 py-1 rounded-lg border border-slate-200 shadow-sm">
          <Radio className="w-3.5 h-3.5 text-indigo-600" />
          <span>Opus Audio @ 48kHz • VP9 Video</span>
        </div>
      </div>

      {/* Video Streams Grid */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4 my-6">
        {/* Remote participant or Waiting State */}
        {isLoading ? (
          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm flex flex-col items-center justify-center text-slate-500 gap-2">
            <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
            <span className="text-xs font-medium">Connecting to WebRTC media router...</span>
          </div>
        ) : participants.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-white/70 shadow-sm flex flex-col items-center justify-center text-slate-500 gap-2 p-6 text-center">
            <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
              <Users className="w-6 h-6" />
            </div>
            <span className="text-xs font-semibold text-slate-800">Waiting for participants</span>
            <span className="text-[11px] text-slate-500 max-w-xs">
              No one else has joined this call room yet. Share room ID with team members to connect.
            </span>
          </div>
        ) : (
          participants.map((p) => (
            <div
              key={p.id}
              className="rounded-2xl border border-slate-200 bg-white shadow-sm relative flex flex-col items-center justify-center overflow-hidden"
            >
              <div className="w-20 h-20 rounded-full bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600 text-xl font-bold">
                {p.name.slice(0, 2).toUpperCase()}
              </div>
              <span className="text-xs font-semibold text-slate-900 mt-3">{p.name}</span>
              <span className="absolute bottom-3 left-3 px-2 py-0.5 rounded bg-slate-900/80 text-[10px] text-white font-mono">
                Remote Participant
              </span>
            </div>
          ))
        )}

        {/* Self stream */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm relative flex flex-col items-center justify-center overflow-hidden">
          <div className="w-20 h-20 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 text-xl font-bold">
            ME
          </div>
          <span className="text-xs font-semibold text-slate-900 mt-3">You</span>
          <span className="absolute bottom-3 left-3 px-2 py-0.5 rounded bg-slate-900/80 text-[10px] text-white font-mono">
            Local Camera {isVideoOff ? "(Off)" : "(Active)"}
          </span>
        </div>
      </div>

      {/* Floating Call Action Controls */}
      <div className="flex items-center justify-center gap-4 py-4 border-t border-slate-200 bg-white rounded-2xl shadow-sm">
        <button
          onClick={handleToggleMic}
          className={`p-3 rounded-full border transition-all ${
            isMuted
              ? "bg-rose-50 border-rose-200 text-rose-600"
              : "bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200"
          }`}
          title="Toggle Mic"
        >
          {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
        </button>

        <button
          onClick={() => setIsVideoOff(!isVideoOff)}
          className={`p-3 rounded-full border transition-all ${
            isVideoOff
              ? "bg-rose-50 border-rose-200 text-rose-600"
              : "bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200"
          }`}
          title="Toggle Video"
        >
          {isVideoOff ? <VideoOff className="w-5 h-5" /> : <Video className="w-5 h-5" />}
        </button>

        <button
          onClick={() => navigate(`/conversations/${roomId}`)}
          className="p-3 rounded-full bg-rose-600 hover:bg-rose-700 text-white shadow-md shadow-rose-600/30 transition-all"
          title="Hang up"
        >
          <PhoneOff className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
