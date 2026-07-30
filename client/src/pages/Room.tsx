import React, { useContext, useEffect } from "react";
import { useParams } from "react-router-dom";
import { SocketContext } from "../context/socketContext";
import UserFeedPlayer from "../components/UserFeedPlayer";

const Room: React.FC = () => {
  const { roomId } = useParams();
  const { socket, user, stream, peers, isRtcReady } = useContext(SocketContext);

  useEffect(() => {
    if (!roomId || !user?.id || !isRtcReady) {
      return;
    }

    console.log(`[Socket] Joining room ${roomId} as peer ${user.id}`);
    socket.emit("join-room", { roomId, peerId: user.id });
  }, [isRtcReady, roomId, socket, user?.id]);

  return (
    <div>
      Room: {roomId}
      <UserFeedPlayer stream={stream} />
      <div>
        Other Users feed
        {Object.keys(peers).map((peerId) => (
          <>
            <UserFeedPlayer key={peerId} stream={peers[peerId].stream} />
          </>
        ))}
      </div>
    </div>
  );
};

export default Room;
