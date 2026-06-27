import { create } from 'zustand';
import { io, Socket } from 'socket.io-client';

export type Message = {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  isHuman?: boolean;
};

export type QuickAction = {
  label: string;
  message: string;
  icon: string;
};

export type ApprovalRequest = {
  message: string;
  action: string;
  [key: string]: any;
};

// Pre-defined quick actions shown when chat opens fresh
export const QUICK_ACTIONS: QuickAction[] = [
  { label: 'Browse Products', message: 'Show me your best products', icon: '🛍️' },
  { label: 'Track My Order', message: 'I want to track my order', icon: '📦' },
  { label: 'Return & Refund', message: 'What is your return and refund policy?', icon: '🔄' },
  { label: 'Shipping Info', message: 'What are your shipping options?', icon: '🚚' },
];

interface ChatState {
  isOpen: boolean;
  messages: Message[];
  isTyping: boolean;
  checkPointId: string;
  socket: Socket | null;
  isLoadingHistory: boolean;
  hasLoadedHistory: boolean;
  isResolved: boolean;
  pendingApproval: ApprovalRequest | null;
  currentBotAction: string | null;
  setIsOpen: (isOpen: boolean) => void;
  openChat: () => void;
  initSocket: () => void;
  sendMessage: (content: string) => Promise<void>;
  sendApprovalResponse: (approved: boolean) => void;
  disconnectSocket: () => void;
  clearHistory: () => void;
  endChat: () => void;
  loadPreviousMessages: () => Promise<void>;
  resetState: () => void;
}

const generateId = () => Math.random().toString(36).substring(2, 15);

export const useChatStore = create<ChatState>((set, get) => ({
  isOpen: false,
  messages: [],
  isTyping: false,
  checkPointId: '',
  socket: null,
  isLoadingHistory: false,
  hasLoadedHistory: false,
  isInitializing: false,
  isAssignedToHuman: false,
  isResolved: false,
  pendingApproval: null,
  currentBotAction: null,

  resetState: () => {
    const { socket } = get();
    if (socket) {
      socket.disconnect();
    }
    set({
      isOpen: false,
      messages: [],
      isTyping: false,
      checkPointId: '',
      socket: null,
      isLoadingHistory: false,
      hasLoadedHistory: false,
      isInitializing: false,
      isAssignedToHuman: false,
      isResolved: false,
      pendingApproval: null,
      currentBotAction: null,
    });
  },

  setIsOpen: (isOpen) => set({ isOpen }),

  // Open chat = fetch thread from server → connect socket → load history
  openChat: async () => {
    const state = get();
    set({ isOpen: true });

    // If already initialized (has threadId + socket), just show
    if (state.checkPointId && state.socket) return;

    // Prevent double init
    if (state.isInitializing) return;
    set({ isInitializing: true });

    try {
      // Fetch thread ID from the server (backed by user's chatCheckPoint in DB)
      const res = await fetch('/api/chat/thread', { credentials: 'include' });
      const data = await res.json();

      // Always init socket (it will connect, but won't join a room until we have a threadId)
      get().initSocket();

      if (data.success && data.threadId) {
        set({ 
          checkPointId: data.threadId, 
          isAssignedToHuman: !!data.isAssignedToHuman,
          isResolved: !!data.isResolved
        });

        // If socket already connected, explicitly join the room
        const socket = get().socket;
        if (socket && socket.connected) {
          socket.emit('join-room', data.threadId);
        }

        // Load previous messages for this thread
        get().loadPreviousMessages();
      }
    } catch (err) {
      console.error('Failed to fetch chat thread:', err);
    } finally {
      set({ isInitializing: false });
    }
  },

  initSocket: () => {
    const state = get();
    if (state.socket) return; // Already connected

    const newSocket = io(process.env.NEXT_PUBLIC_API_URL as string, {
      withCredentials: true
    });

    // Join room AFTER connection is established if we already have a threadId
    newSocket.on('connect', () => {
      console.log('🟢 Socket connected:', newSocket.id);
      const activeThreadId = get().checkPointId;
      if (activeThreadId) {
        newSocket.emit('join-room', activeThreadId);
      }
    });

    // Handlers
    newSocket.on('bot-typing', (data: { status: boolean, checkPointId?: string }) => {
      const activeThreadId = get().checkPointId;
      if (data.checkPointId && data.checkPointId !== activeThreadId) return;
      set({ isTyping: data.status });
    });

    newSocket.on('bot-response', (data: { content: string, checkPointId?: string, isHuman?: boolean }) => {
      const activeThreadId = get().checkPointId;
      if (data.checkPointId && data.checkPointId !== activeThreadId) return;
      set((prev) => ({
        messages: [...prev.messages, { 
          id: generateId(), 
          role: 'assistant', 
          content: data.content,
          isHuman: data.isHuman 
        }],
        isTyping: false,
        currentBotAction: null
      }));
    });

    newSocket.on('bot-error', (data: { error: string, checkPointId?: string }) => {
      const activeThreadId = get().checkPointId;
      if (data.checkPointId && data.checkPointId !== activeThreadId) return;
      set((prev) => ({
        messages: [...prev.messages, { id: generateId(), role: 'assistant', content: `❌ Error: ${data.error}` }],
        isTyping: false,
        currentBotAction: null
      }));
    });
    
    newSocket.on('ticket-resolved', (data: { message: string, checkPointId?: string }) => {
      const activeThreadId = get().checkPointId;
      if (data.checkPointId && data.checkPointId !== activeThreadId) return;
      
      set((prev) => ({
        messages: [...prev.messages, { 
          id: generateId(), 
          role: 'system', 
          content: data.message,
        }],
        isTyping: false,
        isAssignedToHuman: false,
        isResolved: true
      }));
    });

    newSocket.on('action-approval-needed', (data: { payload: ApprovalRequest, checkPointId?: string }) => {
      const activeThreadId = get().checkPointId;
      if (data.checkPointId && data.checkPointId !== activeThreadId) return;
      set({ pendingApproval: data.payload, isTyping: false });
    });

    newSocket.on('bot-action', (data: { action: string, checkPointId?: string }) => {
      const activeThreadId = get().checkPointId;
      if (data.checkPointId && data.checkPointId !== activeThreadId) return;
      set({ currentBotAction: data.action });
    });

    // Seamless transition: admin joined the chat
    newSocket.on('ticket-assigned', (data: { message: string, checkPointId?: string }) => {
      const activeThreadId = get().checkPointId;
      if (data.checkPointId && data.checkPointId !== activeThreadId) return;
      
      set((prev) => ({
        messages: [...prev.messages, {
          id: generateId(),
          role: 'system',
          content: data.message
        }],
        isTyping: false,
        isAssignedToHuman: true
      }));
    });

    set({ socket: newSocket });
  },

  // Load previous messages from the backend (MongoDB checkpoint)
  loadPreviousMessages: async () => {
    const state = get();

    if (!state.checkPointId || state.hasLoadedHistory) return;

    set({ isLoadingHistory: true });
    try {
      const res = await fetch(`/api/threads/${state.checkPointId}/messages`, { credentials: 'include' });
      const data = await res.json();
      if (data.success && data.messages.length > 0) {
        const previousMessages: Message[] = data.messages.map((msg: any) => ({
          id: generateId(),
          role: msg.role as 'user' | 'assistant' | 'system',
          content: msg.content,
          isHuman: msg.isHuman
        }));
        set({ messages: previousMessages });
      }
    } catch (err) {
      console.error('Failed to load previous messages:', err);
    } finally {
      set({ isLoadingHistory: false, hasLoadedHistory: true });
    }
  },

  sendMessage: async (content) => {
    const state = get();
    if (!content.trim()) return;

    let currentThreadId = state.checkPointId;

    // If no thread exists yet, CREATE it on the first message
    if (!currentThreadId) {
      try {
        const res = await fetch('/api/chat/thread', { method: 'POST', credentials: 'include' });
        const data = await res.json();

        if (data.success && data.threadId) {
          currentThreadId = data.threadId;
          set({ checkPointId: currentThreadId });

          // Join the room for this newly created thread
          const socket = get().socket;
          if (socket && socket.connected) {
            socket.emit('join-room', currentThreadId);
          }
        }
      } catch (err) {
        console.error('Failed to create new chat thread:', err);
        return; // Stop execution if we can't create a thread
      }
    }

    const userMsg: Message = {
      id: generateId(),
      role: 'user',
      content: content.trim()
    };

    // Append user message
    set((prev) => ({
      messages: [...prev.messages, userMsg],
      isTyping: !prev.isAssignedToHuman // Only anticipate typing if AI is handling it
    }));

    // Send via socket
    const socket = get().socket;
    if (socket) {
      socket.emit('message-receive', {
        userMessage: content.trim(),
        checkPointId: currentThreadId
      });
    }
  },

  sendApprovalResponse: (approved) => {
    const state = get();
    if (!state.socket || !state.checkPointId || !state.pendingApproval) return;
    
    const actionText = state.pendingApproval.action ? `'${state.pendingApproval.action}'` : "this action";
    const content = approved ? `User clicked Approve for ${actionText}` : `User clicked Deny for ${actionText}`;

    state.socket.emit('action-approval-response', {
      checkPointId: state.checkPointId,
      approved,
      content
    });

    set((prev) => ({
      pendingApproval: null,
      messages: [...prev.messages, { id: generateId(), role: 'system', content }],
      isTyping: true
    }));
  },

  // End Chat — clears thread from user profile in DB
  endChat: async () => {
    const state = get();

    // Notify backend to leave room
    if (state.socket && state.checkPointId) {
      state.socket.emit('end-chat', state.checkPointId);
    }

    // Call API to clear chatCheckPoint from user's DB record
    try {
      await fetch('/api/chat/thread', { method: 'DELETE', credentials: 'include' });
    } catch (err) {
      console.error('Failed to end chat on server:', err);
    }

    set({
      messages: [],
      isTyping: false,
      checkPointId: '',
      hasLoadedHistory: false,
      isLoadingHistory: false,
      isResolved: false,
      isAssignedToHuman: false,
      isOpen: false,
      currentBotAction: null,
    });
  },

  disconnectSocket: () => {
    const { socket } = get();
    if (socket) {
      socket.disconnect();
      set({ socket: null });
    }
  },

  clearHistory: () => {
    set({ messages: [] });
  }
}));




