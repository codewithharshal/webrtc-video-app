import React, { useContext } from "react";
import { useParams } from "react-router-dom";
import { SocketContext } from "../context/socketContext";

const Room: React.FC = () => {
  const { roomId } = useParams();
  const { socket } = useContext(SocketContext);

  console.log("Room ID:", roomId); // Log the roomId to the console for debugging
  return <div>Room: {roomId}</div>;
};

export default Room;
