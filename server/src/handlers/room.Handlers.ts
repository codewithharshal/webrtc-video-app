import type { Socket } from "socket.io";
import { v4 as UUIDv4 } from "uuid";

const roomHandler = (socket: Socket) => {
  const createRoom = () => {
    const roomId = UUIDv4();

    socket.join(roomId);
    socket.emit("room-created", roomId);
  };

  const joinRoom = (roomId: string) => {
    console.log("join-room event received", roomId);
  };

  socket.on("room-created", createRoom);
  socket.on("join-room", joinRoom);
};

export default roomHandler;
