type StopCameraProps = {
  stream: MediaStream | null;
};

export class MyCamera {
  constructor() {}

  async startCamera() {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true,
    });
    return stream;
  }

  stopCamera = ({ stream }: StopCameraProps) => {
    if (stream) {
      stream.getTracks().forEach((track) => {
        track.stop();
      });
    }
  };
}
