import type { SocketProps } from "@/common.types";
import { getSocket } from "@/utils/socket";
import React, { createContext, useEffect, useRef } from "react";

type WebSocketContextProps = {
  socketRef: React.RefObject<WebSocket | null>;
  connectSocket: (props: SocketProps) => Promise<void>;
  sendDataFromSocket: (
    data: string | ArrayBufferLike | Blob | ArrayBufferView<ArrayBufferLike>
  ) => void;
  stopSocket: (c?: number | undefined) => void;
};

// eslint-disable-next-line react-refresh/only-export-components
export const WebSocketContext = createContext<WebSocketContextProps | null>(
  null
);

export const WebSocketProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const socketRef = useRef<WebSocket | null>(null);

  const connectSocket = async (props: SocketProps) => {
    if (!props.key) throw Error("Failed to record, invalid key");

    const ws = await getSocket(props);
    socketRef.current = ws;
  };

  const sendDataFromSocket = (
    data: string | ArrayBufferLike | Blob | ArrayBufferView
  ) => {
    if (!socketRef.current) {
      throw Error("Socket not connected");
    }

    if (socketRef.current.readyState !== WebSocket.OPEN) {
      throw Error("Socket is not open");
    }

    socketRef.current.send(data);
  };

  const stopSocket = (c?: number) => {
    if (socketRef.current) {
      const code = c || 1000;
      socketRef.current.close(code);
      socketRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      if (socketRef.current) {
        socketRef.current.close(1000);
        socketRef.current = null;
      }
    };
  }, []);

  return (
    <WebSocketContext
      value={{ socketRef, connectSocket, sendDataFromSocket, stopSocket }}
    >
      {children}
    </WebSocketContext>
  );
};
