import { createContext, useEffect, useReducer, useState } from "react";
import { useNavigate } from "react-router-dom";
import SocketIoClient from "socket.io-client";
import { Peer, type MediaConnection } from "peerjs";
import { v4 as UUIDv4 } from "uuid";
import { addPeerAction } from "../Actions/peerAction";
import { peerReducer } from "../Reducers/peerReducer";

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
  const [peers, dispatch] = useReducer(peerReducer, {});
  const [isPeerOpen, setIsPeerOpen] = useState(false);
  const [isRtcReady, setIsRtcReady] = useState(false);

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

    const handlePeerOpen = (peerId: string) => {
      console.log(`[Peer] Client ${peerId} connected to PeerJS`);
      setIsPeerOpen(true);
    };

    const handlePeerClose = () => {
      setIsPeerOpen(false);
    };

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
    newPeer.on("open", handlePeerOpen);
    newPeer.on("close", handlePeerClose);
    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("room-created", enterRoom);
    socket.on("get-participants", fetchParticipants);

    return () => {
      newPeer.off("open", handlePeerOpen);
      newPeer.off("close", handlePeerClose);
      newPeer.destroy();
      setIsPeerOpen(false);
      setIsRtcReady(false);
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("room-created", enterRoom);
      socket.off("get-participants", fetchParticipants);
    };
  }, [navigate]);

  useEffect(() => {
    if (!user || !stream || !isPeerOpen) {
      setIsRtcReady(false);
      return;
    }

    const handleUserJoined = ({ peerId }: { peerId: string }) => {
      const call = user.call(peerId, stream);
      console.log("Calling the new peer", peerId);
      call.on("stream", (stream) => {
        dispatch(addPeerAction(peerId, stream));
      });
    };

    const handleIncomingCall = (call: MediaConnection) => {
      console.log("receving a call");
      call.answer(stream);
      call.on("stream", (stream) => {
        dispatch(addPeerAction(call.peer, stream));
      });
    };

    socket.on("user-joined", handleUserJoined);
    user.on("call", handleIncomingCall);
    setIsRtcReady(true);

    return () => {
      setIsRtcReady(false);
      socket.off("user-joined", handleUserJoined);
      user.off("call", handleIncomingCall);
    };
  }, [isPeerOpen, stream, user]);

  return (
    <SocketContext.Provider
      value={{ socket, user, stream, peers, isRtcReady }}
    >
      {children}
    </SocketContext.Provider>
  );
};
