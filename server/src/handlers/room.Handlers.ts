import type { Socket } from "socket.io";
import { v4 as UUIDv4 } from "uuid";
import type IRoomParams from "../Interfaces/IRoomParams.js";

const rooms: Record<string, string[]> = {};

const roomHandler = (socket: Socket) => {
  // Store rooms and their participants

  const createRoom = () => {
    const roomId = UUIDv4();

    console.log(`[Socket] Creating room ${roomId} for client ${socket.id}`);
    socket.join(roomId);

    rooms[roomId] = []; // Initialize the room with an empty array of participants
    socket.emit("room-created", roomId);
  };

  const joinRoom = ({ roomId, peerId }: IRoomParams) => {
    console.log(
      `[Socket] Client ${socket.id} is attempting to join room ${roomId} as peer ${peerId}`,
    );

    if (rooms[roomId]) {
      // If the room exists, add the peerId to it
      rooms[roomId].push(peerId);
      socket.join(roomId);
      console.log(`[Socket] Client ${socket.id} joined room ${roomId}`);
    } else {
      console.log(
        `[Socket] Room ${roomId} does not exist for client ${socket.id}`,
      );
    }

    socket.emit("ready");
    socket.to(roomId).emit("user-joined", { peerId });

    socket.emit("get-participants", {
      roomId,
      participants: rooms[roomId] || [],
    });
  };

  socket.on("room-created", createRoom);
  socket.on("join-room", joinRoom);
};

export default roomHandler;
