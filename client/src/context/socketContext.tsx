import { createContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import SocketIoClient from "socket.io-client";
import { Peer } from "peerjs";
import { v4 as UUIDv4 } from "uuid";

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

  const [user, setUser] = useState<Peer>();
  const [stream, setStream] = useState<MediaStream>();

  const fetchParticipants = (data: {
    roomId: string;
    participants: string[];
  }) => {
    console.log(
      `[Socket] Participants for room ${data.roomId}:`,
      data.participants,
    );
  };

  const fetchUserStream = async () => {
    const userStream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true,
    });
    setStream(userStream);
  };

  useEffect(() => {
    const userId = UUIDv4();
    fetchUserStream().catch((error) =>
      console.error("[Socket] Failed to fetch user stream", error),
    );
    const newPeer = new Peer(userId, {
      host: "localhost",
      port: 9000,
      path: "/mypeer",
    });

    setUser(newPeer);

    const enterRoom = (roomId: string) => {
      console.log(
        `[Socket] Client ${userId} received room-created event for room ${roomId}`,
      );
      navigate(`room/${roomId}`);
    };

    const handleConnect = () => {
      console.log(`[Socket] Client ${userId} connected with id ${socket.id}`);
    };

    const handleDisconnect = () => {
      console.log(`[Socket] Client ${userId} disconnected`);
    };

    // we will listen to the "room-created" event emitted by the server and navigate to the room page with the roomId
    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("room-created", enterRoom);
    socket.on("get-participants", fetchParticipants);

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("room-created", enterRoom);
      socket.off("get-participants", fetchParticipants);
    };
  }, [navigate]);

  return (
    <SocketContext.Provider value={{ socket, user, stream }}>
      {children}
    </SocketContext.Provider>
  );
};
