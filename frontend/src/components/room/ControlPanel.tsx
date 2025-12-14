import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { copyToClipboard } from "@/utils/utils";
import { Video, VideoOff } from "lucide-react";
import { useEffect } from "react";

type Props = {
  code: string;
  isCameraOn: boolean;
  startCamera: () => void;
  stopCamera: () => void;
  exitRoom: () => void;
};

const ControlPanel = ({
  code,
  isCameraOn,
  startCamera,
  stopCamera,
  exitRoom,
}: Props) => {
  useEffect(() => {
    copyToClipboard(code);
  }, [code]);

  return (
    <Card className="w-full md:w-2/3 mx-auto bg-slate-50 px-5">
      <div className="flex flex-col md:flex-row space-y-3 md:space-y-0 justify-between">
        <div className="flex space-x-5">
          <div>
            {!isCameraOn ? (
              <Button onClick={startCamera}>
                <Video />
              </Button>
            ) : (
              <Button onClick={stopCamera}>
                <VideoOff />
              </Button>
            )}
          </div>
        </div>
        <div>
          <Button onClick={exitRoom}>Exit Room</Button>
        </div>
      </div>
      <div>
        <Button onClick={() => copyToClipboard(code)}>
          Invite others: {code}
        </Button>
      </div>
    </Card>
  );
};

export default ControlPanel;
