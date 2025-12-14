import { toast } from "sonner";

export const copyToClipboard = async (text: string = "[text]") => {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(`${text.slice(20)} copied to clipboard!`, {
      position: "bottom-left",
    });
  } catch {
    toast.error("Failed to copy to clipboard");
  }
};
