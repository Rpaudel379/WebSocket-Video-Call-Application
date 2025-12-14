import { Card } from "@/components/ui/card";
import { VideoOff } from "lucide-react";
import { forwardRef } from "react";

type Props = {
  isCameraOn: boolean;
};

const VideoBox = forwardRef<HTMLVideoElement, Props>(({ isCameraOn }, ref) => {
  if (isCameraOn) {
    return (
      <video
        ref={ref}
        className="h-full w-full object-cover rounded-lg"
        autoPlay
      />
    );
  }

  return (
    <Card className="flex flex-col items-center justify-center w-full h-full text-muted-foreground">
      <VideoOff className="h-16 w-16 md:h-24 md:w-24" />
      <p className="text-base md:text-lg">Camera is off</p>
    </Card>
  );
});

export default VideoBox;
