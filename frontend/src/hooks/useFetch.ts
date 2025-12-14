export const useFetch = () => {
  const host = async () => {
    try {
      const response = await fetch("http://localhost:8080/host", {
        method: "GET",
      });
      if (response.status != 200) {
        return null;
      }
      const data = await response.json();
      return data;
    } catch {
      console.error("failed to host the room, /host");
      return null;
    }
  };

  const join = async ({ code }: { code: string }) => {
    try {
      const response = await fetch(`http://localhost:8080/join?code=${code}`, {
        method: "GET",
      });

      if (response.status != 200) {
        return null;
      }
      const data = await response.json();
      return data;
    } catch {
      console.error("failed to join the room, /join");
      return null;
    }
  };

  return { host, join };
};
