import ControlPanel from "@/components/room/ControlPanel";
import VideoBox from "@/components/room/video/VideoBox";
import VideoContainer from "@/components/room/video/VideoContainer";
import { useWebSocket } from "@/hooks/useWebSocket";
import { MyCamera } from "@/lib/my-camera";
import { mimeEncoding } from "@/utils/variables";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

type Props = {
  code: string;
  setToken: React.Dispatch<string>;
  setCode: React.Dispatch<string>;
};

const Room = ({ code, setToken, setCode }: Props) => {
  const { stopSocket, sendDataFromSocket, socketRef } = useWebSocket();
  const [isCameraOn, setIsCameraOn] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const recorderRef = useRef<MediaRecorder>(null);

  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);

  const camera = new MyCamera();

  const startCamera = async () => {
    try {
      const stream = await camera.startCamera();
      if (!stream) throw Error("Failed to start camera");
      setIsCameraOn(true);
      setCameraStream(stream); // after setting videostream, useeffect is ran
    } catch (error) {
      setIsCameraOn(false);
      setCameraStream(null);
      //@ts-expect-error error
      const message = error?.message ?? "Failed to start camera!";
      toast.error(message);
      console.log(error);
    }
  };

  const stopCamera = () => {
    try {
      camera.stopCamera({ stream: cameraStream });
    } catch (error) {
      const message = "Failed to stop camera, Refresh the page";
      toast.error(message);
      console.log(error);
    } finally {
      setCameraStream(null);
      setIsCameraOn(false);
    }
  };

  const startMediaRecorder = useCallback(
    (stream: MediaStream) => {
      if (cameraStream || stream) {
        const recorder = new MediaRecorder(cameraStream || stream, {
          mimeType: mimeEncoding,
        });
        recorderRef.current = recorder;
      } else {
        throw Error("Could not start the recorder");
      }
    },
    [cameraStream]
  );

  const handleStreaming = useCallback(() => {
    if (recorderRef.current) {
      recorderRef.current.start(1000);
      recorderRef.current.ondataavailable = (e: BlobEvent) => {
        sendDataFromSocket(e.data);
      };
    }
  }, [sendDataFromSocket]);

  const exitRoom = () => {
    stopSocket();
    stopCamera();
    setToken("");
    setCode("");
  };

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.srcObject = cameraStream || null;

      if (cameraStream) {
        startMediaRecorder(cameraStream);
      }
    }
  }, [cameraStream, startMediaRecorder]);

  useEffect(() => {
    // in future dont stream video if no end user is present
    if (isCameraOn && socketRef.current?.readyState === 1) {
      handleStreaming();
    }
  }, [isCameraOn, handleStreaming, socketRef]);

  return (
    <div className="p-5 space-y-5">
      <VideoContainer
        defaultVideoBox={<VideoBox isCameraOn={isCameraOn} ref={videoRef} />}
      />

      <ControlPanel
        code={code}
        isCameraOn={isCameraOn}
        startCamera={startCamera}
        stopCamera={stopCamera}
        exitRoom={exitRoom}
      />
    </div>
  );
};

export default Room;
