import { create } from 'zustand';
import { io, Socket } from 'socket.io-client';

interface AdminSocketState {
  socket: Socket | null;
  activeRooms: Set<string>;
  initSocket: () => void;
  joinRoom: (roomId: string) => void;
  leaveRoom: (roomId: string) => void;
  disconnectSocket: () => void;
}

export const useAdminSocketStore = create<AdminSocketState>((set, get) => ({
  socket: null,
  activeRooms: new Set<string>(),

  initSocket: () => {
    const state = get();
    if (state.socket) return; // Already connected

    const newSocket = io(process.env.NEXT_PUBLIC_API_URL as string, {
      withCredentials: true,
    });

    newSocket.on('connect', () => {
      console.log('🟢 Admin Socket connected:', newSocket.id);
      
      // Re-join all active rooms on reconnect
      const { activeRooms } = get();
      activeRooms.forEach((roomId) => {
        newSocket.emit('join-room', roomId);
      });
    });

    newSocket.on('disconnect', () => {
      console.log('🔴 Admin Socket disconnected');
    });

    set({ socket: newSocket });
  },

  joinRoom: (roomId: string) => {
    const state = get();
    
    // Check if we are already in this room to prevent duplicate joins (e.g. from React StrictMode)
    if (state.activeRooms.has(roomId)) return;
    
    // Add to active rooms set
    const newRooms = new Set(state.activeRooms);
    newRooms.add(roomId);
    set({ activeRooms: newRooms });

    // Emit if socket is connected
    if (state.socket && state.socket.connected) {
      state.socket.emit('join-room', roomId);
    }
  },

  leaveRoom: (roomId: string) => {
    const state = get();
    
    if (!state.activeRooms.has(roomId)) return;

    // Remove from active rooms set
    const newRooms = new Set(state.activeRooms);
    newRooms.delete(roomId);
    set({ activeRooms: newRooms });

    // Actually tell the backend to leave the room so we stop receiving messages
    if (state.socket && state.socket.connected) {
      state.socket.emit('leave-room', roomId);
    }
  },

  disconnectSocket: () => {
    const { socket } = get();
    if (socket) {
      socket.disconnect();
      set({ socket: null, activeRooms: new Set() });
    }
  },
}));
