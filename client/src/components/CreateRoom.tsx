import type React from "react";
import { useContext } from "react";
import { SocketContext } from "../context/socketContext";

const CreateRoom: React.FC = () => {
  const { socket } = useContext(SocketContext);

  const initRoom = () => {
    console.log("Creating a new room");
    socket.emit("room-created");
  };

  return (
    <button className="btn btn-primary" onClick={initRoom}>
      Start a new room
    </button>
  );
};

export default CreateRoom;
