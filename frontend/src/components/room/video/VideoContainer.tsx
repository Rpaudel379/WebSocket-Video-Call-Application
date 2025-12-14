import { VideoStreamPlayer } from "@/components/room/video/VideoStreamPlayer";
import { Card } from "@/components/ui/card";
import { useWebSocket } from "@/hooks/useWebSocket";
import React, { useEffect, useRef, useState } from "react";

const VideoContainer = ({
  defaultVideoBox,
}: {
  defaultVideoBox: React.ReactElement;
}) => {
  const { socketRef } = useWebSocket();

  const [ids, setIds] = useState<string[]>([]);
  const streamsRef = useRef<{
    [id: string]: { chunk: Uint8Array<ArrayBuffer>[] };
  }>({});

  useEffect(() => {
    socketRef.current!.onmessage = async (event) => {
      try {
        if (typeof event.data !== "string") {
          const raw = new Uint8Array(await event.data.arrayBuffer());
          const id = new TextDecoder().decode(raw.slice(0, 32)).trim();
          const chunk = raw.slice(32);

          const streams = streamsRef.current!;

          if (!streams[id]) {
            streams[id] = { chunk: [] };
            setIds((prev) => [...prev, id]);
          }

          // streams[id] = { chunk: [chunk] };
          streams[id].chunk.push(chunk);
        }
      } catch (error) {
        console.log("error container catch", error);
      }
    };
  }, []);

  return (
    <VideoLayout>
      {defaultVideoBox}
      {ids.map((id) => (
        <VideoStreamPlayer
          key={id}
          appendChunk={() => streamsRef.current![id].chunk.shift()}
        />
      ))}
    </VideoLayout>
  );
};

export default VideoContainer;

type Props = {
  children: React.ReactNode;
};

const VideoLayout = ({ children }: Props) => {
  const count = React.Children.count(children);

  const gridClass = (() => {
    if (count === 1) return "grid-cols-1 grid-rows-1";
    if (count === 2) return "grid-cols-2 grid-rows-1";
    if (count <= 4) return "grid-cols-2 grid-rows-2";
    if (count <= 6) return "grid-cols-3 grid-rows-2";
    return "grid-cols-3 grid-rows-3";
  })();

  return (
    <Card className={`grid gap-2 p-4 bg-slate-50 w-full h-[80vh] ${gridClass}`}>
      {children}
    </Card>
  );
};
