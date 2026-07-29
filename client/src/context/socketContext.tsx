import { createContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import SocketIoClient from "socket.io-client";

const ws_server_url = import.meta.env.VITE_WS_SERVER_URL as string;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const SocketContext = createContext<any | null>(null);

const socket = SocketIoClient(ws_server_url, {
  withCredentials: false,
  transports: ["websocket", "polling"],
});

interface Props {
  children: React.ReactNode;
}

export const SocketProvider: React.FC<Props> = ({ children }) => {
  const navigate = useNavigate();
  useEffect(() => {
    const enterRoom = (roomId: string) => {
      console.log("Navigating to room:", roomId); // Log the roomId to the console for debugging
      navigate(`room/${roomId}`);
    };

    // we will listen to the "room-created" event emitted by the server and navigate to the room page with the roomId
    socket.on("room-created", enterRoom);
  }, []);

  return (
    <SocketContext.Provider value={{ socket }}>
      {children}
    </SocketContext.Provider>
  );
};
