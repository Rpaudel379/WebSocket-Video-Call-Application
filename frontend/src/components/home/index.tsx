import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Keyboard, Video } from "lucide-react";

type Props = {
  hostRoom: () => void;
  joinRoom: () => void;
  code: string;
  setCode: React.Dispatch<string>;
};

const Home = ({ hostRoom, joinRoom, code, setCode }: Props) => {
  return (
    <div className="w-2/3 mx-auto">
      <div className="mx-auto p-5 flex flex-col space-y-10">
        <div>
          <h1 className="px-10 md:px-20 lg:px-25">
            Video calls and meetings for everyone
          </h1>
          <p className="px-10 md:px-20">
            Connect, collaborate and celebrate from anywhere with this app{" "}
          </p>
        </div>
        <div className="flex space-x-5 items-center mx-auto">
          <Button
            className="gap-2 text-sm md:text-base"
            size={"lg"}
            onClick={hostRoom}
          >
            <Video className="h-4 w-4 md:h-5 md:w-5" />
            New Room
          </Button>

          <div>
            <InputGroup>
              <InputGroupInput
                placeholder="Enter a room code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
              <InputGroupAddon>
                <Keyboard />
              </InputGroupAddon>
              <InputGroupAddon align="inline-end">
                <InputGroupButton onClick={joinRoom}>Join</InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
