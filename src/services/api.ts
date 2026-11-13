/**
 * HTTP API client for Pulse Desktop interfacing with the Pulse Gateway REST endpoints.
 * Strictly adheres to Rule 8: Zero mock data; fetches live data with robust loading and error states.
 */

export interface ConversationItem {
  id: string;
  name: string;
  type: "direct" | "group";
  unreadCount: number;
}

export interface ChatMessage {
  id: string;
  sender: string;
  body: string;
  time: string;
  isSelf: boolean;
  isSystem?: boolean;
}

export interface CallParticipant {
  id: string;
  name: string;
  isAudioMuted: boolean;
  isVideoMuted: boolean;
}

export interface CallRoomState {
  roomId: string;
  participants: CallParticipant[];
}

/**
 * Retrieves the gateway base URL configured by the user or runtime environment.
 */
export function getGatewayUrl(): string {
  const custom = localStorage.getItem("pulse_gateway_url");
  if (custom && custom.trim().length > 0) {
    return custom.trim().replace(/\/+$/, "");
  }
  const envUrl = import.meta.env.VITE_PULSE_API_URL;
  if (envUrl && typeof envUrl === "string" && envUrl.trim().length > 0) {
    return envUrl.trim().replace(/\/+$/, "");
  }
  return "http://localhost:32001";
}

/**
 * Retrieves the authorization token for API requests.
 */
export function getAuthToken(): string {
  return localStorage.getItem("pulse_auth_token") || "";
}

/**
 * Fetches all joined conversations for the current user from the Gateway.
 */
export async function fetchConversations(): Promise<ConversationItem[]> {
  const url = `${getGatewayUrl()}/api/v1/conversation/list`;
  const token = getAuthToken();

  const res = await fetch(url, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch conversations: ${res.status} ${res.statusText}`);
  }

  const json = await res.json();
  const rawList: any[] = json.data || json || [];

  return rawList.map((item: any) => ({
    id: item.convID || item.id,
    name: item.name || item.title || item.convID || "Channel",
    type: item.type === 2 || item.type === "group" ? "group" : "direct",
    unreadCount: item.unreadCount || 0,
  }));
}

/**
 * Fetches recent message history for a specific conversation.
 */
export async function fetchMessages(convId: string): Promise<ChatMessage[]> {
  const url = `${getGatewayUrl()}/api/v1/message/history?convID=${encodeURIComponent(convId)}&limit=50`;
  const token = getAuthToken();

  const res = await fetch(url, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch messages: ${res.status} ${res.statusText}`);
  }

  const json = await res.json();
  const rawList: any[] = json.data || json || [];

  return rawList.map((msg: any) => ({
    id: msg.msgID || msg.id,
    sender: msg.senderID || msg.sender || "User",
    body: typeof msg.content === "string" ? msg.content : msg.content?.text || msg.body || "",
    time: msg.createdAt ? new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "Just now",
    isSelf: msg.senderID === "me" || msg.isSelf === true,
    isSystem: msg.isSystem || false,
  }));
}

/**
 * Transmits a new chat message to a conversation.
 */
export async function sendChatMessage(convId: string, text: string): Promise<ChatMessage> {
  const url = `${getGatewayUrl()}/api/v1/message/send`;
  const token = getAuthToken();

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({
      convID: convId,
      content: { text },
    }),
  });

  if (!res.ok) {
    throw new Error(`Failed to send message: ${res.status} ${res.statusText}`);
  }

  const json = await res.json();
  const created = json.data || json;

  return {
    id: created.msgID || created.id || `msg_${Date.now()}`,
    sender: "Me",
    body: text,
    time: "Just now",
    isSelf: true,
  };
}

/**
 * Retrieves the live WebRTC call room state and participant list.
 */
export async function fetchCallStatus(roomId: string): Promise<CallRoomState> {
  const url = `${getGatewayUrl()}/api/v1/call/status?roomID=${encodeURIComponent(roomId)}`;
  const token = getAuthToken();

  const res = await fetch(url, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  if (!res.ok) {
    // When room does not exist yet or no remote peers, return initial empty room state
    return { roomId, participants: [] };
  }

  const json = await res.json();
  return {
    roomId,
    participants: json.participants || [],
  };
}

