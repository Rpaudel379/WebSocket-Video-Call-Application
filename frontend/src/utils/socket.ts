import type { SocketProps } from "@/common.types";

export const getSocket = (props: SocketProps): Promise<WebSocket> => {
  const key = props.key;
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(`ws://localhost:8080?token=${key}`);
    ws.onopen = () => {
      resolve(ws);
    };

    ws.onerror = () => {
      reject(new Error("Could not connect to the backend socket server"));
    };
  });
};
