import React, { useContext, useEffect } from "react";
import { useParams } from "react-router-dom";
import { SocketContext } from "../context/socketContext";
import UserFeedPlayer from "../components/UserFeedPlayer";

const Room: React.FC = () => {
  const { roomId } = useParams();
  const { socket, user, stream } = useContext(SocketContext);

  useEffect(() => {
    if (user) {
      console.log(`[Socket] Joining room ${roomId} as peer ${user._id}`);
      socket.emit("join-room", { roomId, peerId: user._id });
    }
  }, [roomId, user, socket]);
  return (
    <div>
      Room: {roomId}
      <UserFeedPlayer stream={stream} />
    </div>
  );
};

export default Room;
