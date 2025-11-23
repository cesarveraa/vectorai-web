import { useEffect } from "react";

declare global {
  interface Window {
    wxOConfiguration?: {
      orchestrationID: string;
      hostURL: string;
      rootElementID: string;
      chatOptions: {
        agentId: string;
        agentEnvironmentId: string;
      };
    };
    wxoLoader?: {
      init: () => void;
    };
  }
}

export function WatsonxChat() {
  useEffect(() => {
    // Set configuration
    window.wxOConfiguration = {
      orchestrationID: "20251123-0518-4603-90d8-e7592694a72e_20251123-0518-5496-60fd-46ced65ad11e",
      hostURL: "https://dl.watson-orchestrate.ibm.com",
      rootElementID: "wxo-chat-root",
      chatOptions: {
        agentId: "100389ff-8347-4b61-8d41-1100a6b6fefc",
        agentEnvironmentId: "e36436ab-3070-4291-9c30-81a765b25381",
      },
    };

    // Load script
    setTimeout(() => {
      const script = document.createElement("script");
      script.src = `${window.wxOConfiguration!.hostURL}/wxochat/wxoLoader.js?embed=true`;
      script.addEventListener("load", () => {
        if (window.wxoLoader) {
          window.wxoLoader.init();
        }
      });
      document.head.appendChild(script);
    }, 0);

    // Cleanup
    return () => {
      const existingScript = document.querySelector(
        'script[src*="wxoLoader.js"]'
      );
      if (existingScript) {
        existingScript.remove();
      }
    };
  }, []);

  return (
    <div
      id="wxo-chat-root"
      className="fixed bottom-4 right-4 z-50"
      style={{ pointerEvents: "auto" }}
    />
  );
}
