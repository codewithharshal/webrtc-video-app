import React, { useContext, useEffect } from "react";
import { useParams } from "react-router-dom";
import { SocketContext } from "../context/socketContext";

const Room: React.FC = () => {
  const { roomId } = useParams();
  const { socket, user } = useContext(SocketContext);

  useEffect(() => {
    if (user) {
      console.log(`[Socket] Joining room ${roomId} as peer ${user._id}`);
      socket.emit("join-room", { roomId, peerId: user._id });
    }
  }, [roomId, user, socket]);
  return <div>Room: {roomId}</div>;
};

export default Room;
