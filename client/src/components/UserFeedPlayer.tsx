import React, { useEffect } from "react";

const UserFeedPlayer: React.FC<{ stream: MediaStream }> = ({ stream }) => {
  const videoRef = React.useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <>
      <video
        ref={videoRef}
        autoPlay
        muted={true}
        style={{ width: "100%", height: "100%" }}
      />
    </>
  );
};

export default UserFeedPlayer;
