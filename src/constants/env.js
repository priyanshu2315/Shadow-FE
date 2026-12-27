// The only file that reads import.meta.env.
export const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:4000/api").replace(/\/+$/, "");

// Socket.IO runs on the server address without /api.
export const SOCKET_URL = API_URL.replace(/\/api$/, "");
