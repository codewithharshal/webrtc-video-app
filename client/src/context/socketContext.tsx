import { createContext } from "react";
import SocketIoClient from "socket.io-client";

const ws_server_url = import.meta.env.VITE_WS_SERVER_URL as string;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const SocketContext = createContext<any | null>(null);

const socket = SocketIoClient(ws_server_url);

interface Props {
  children: React.ReactNode;
}

export const SocketProvider: React.FC<Props> = ({ children }) => {
  return (
    <SocketContext.Provider value={{ socket }}>
      {children}
    </SocketContext.Provider>
  );
};
