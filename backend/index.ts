import http from "http";
import { app } from "./express";
import { startWebSocket } from "./websocket";

// http server for both express and ws
const server = http.createServer(app);

const PORT = 8080;
server.listen(PORT, () => {
  console.log(`server is listening on port: ${PORT}`);
});

// starts 'ws' server
startWebSocket(server);

process.on("exit", (code) => {
  console.log(`process.exit() method is fired with code: ${code}`);
});

process.on("uncaughtException", (error) => {
  console.log({ msg: `Uncaught Exception: ${error.message}`, err: error });
  console.log(error);
  process.exit(1);
});
