import Home from "@/components/home";
import Room from "@/components/room";
import { useFetch } from "@/hooks/useFetch";
import { useWebSocket } from "@/hooks/useWebSocket";
import { useState } from "react";
import { toast } from "sonner";

function App() {
  const { host, join } = useFetch();

  const [token, setToken] = useState("");
  const [code, setCode] = useState("");

  const { connectSocket } = useWebSocket();

  const hostRoom = async () => {
    try {
      const response = await host();
      if (!response) {
        throw Error("could not host a room");
      }
      const { token, code } = response;
      await connectSocket({ key: token });
      setToken(token);
      setCode(code);
    } catch (error) {
      //@ts-expect-error error
      const message = error?.message ?? "Failed to host a room";
      toast.error(message);
    }
  };

  const joinRoom = async () => {
    try {
      const response = await join({ code });
      if (!response) {
        throw Error("could not join a room");
      }

      const { token } = response;
      await connectSocket({ key: token });
      setToken(token);
    } catch (error) {
      //@ts-expect-error error
      const message = error?.message ?? "Failed to host a room";
      toast.error(message);
    }
  };

  return (
    <div>
      {!token && (
        <Home
          hostRoom={hostRoom}
          joinRoom={joinRoom}
          code={code}
          setCode={setCode}
        />
      )}

      {token && <Room code={code} setToken={setToken} setCode={setCode} />}
    </div>
  );
}

export default App;
