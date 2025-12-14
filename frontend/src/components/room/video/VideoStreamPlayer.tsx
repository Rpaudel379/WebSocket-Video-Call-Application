import { mimeEncoding } from "@/utils/variables";
import { useEffect, useRef } from "react";

type Props = {
  appendChunk: () => Uint8Array<ArrayBuffer> | undefined;
};

export const VideoStreamPlayer = ({ appendChunk }: Props) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  useEffect(() => {
    const mediaSource = new MediaSource();
    videoRef.current!.src = URL.createObjectURL(mediaSource);

    mediaSource.addEventListener("sourceopen", () => {
      if (!MediaSource.isTypeSupported(mimeEncoding)) {
        console.log("mimeEncoding not supported");
        return;
      }
      const sourceBuffer = mediaSource.addSourceBuffer(mimeEncoding);
      sourceBuffer.mode = "sequence";
      sourceBuffer.appendBuffer(appendChunk());

      setInterval(() => {
        const chunk = appendChunk();
        if (!sourceBuffer.updating && chunk) {
          sourceBuffer.appendBuffer(chunk);
        }
      }, 900);
    });
  }, []);

  return (
    <div>
      <video
        ref={videoRef}
        className="h-full w-full object-cover rounded-lg"
        autoPlay
        playsInline
      />
    </div>
  );
};
