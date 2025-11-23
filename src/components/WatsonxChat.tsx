import { useEffect } from "react";

declare global {
  interface Window {
    wxOConfiguration?: {
      orchestrationID: string;
      hostURL: string;
      rootElementID: string; // Ahora es obligatorio
      chatOptions: {
        agentId: string;
        agentEnvironmentId: string;
      };
      layout?: {
        form?: "float" | "fullscreen-overlay" | "custom";
        width?: string;
        height?: string;
        showOrchestrateHeader?: boolean;
      };
      // Campos opcionales para IBM Cloud
      crn?: string;
      deploymentPlatform?: "ibmcloud";
      // Campo para autenticación JWT
      token?: string;
    };
    wxoLoader?: {
      init: () => void;
    };
  }
}

export function WatsonxChat() {
  useEffect(() => {
    // Solo en cliente
    if (typeof window === "undefined") return;

    // 1) Configurar ANTES de cargar el script
    window.wxOConfiguration = {
      orchestrationID: "20251123-0518-4603-90d8-e7592694a72e_20251123-0518-5496-60fd-46ced65ad11e",
      hostURL: "https://dl.watson-orchestrate.ibm.com",
      rootElementID: "wxo-chat-root", // Ahora es obligatorio según la documentación
      chatOptions: {
        agentId: "100389ff-8347-4b61-8d41-1100a6b6fefc",
        agentEnvironmentId: "e36436ab-3070-4291-9c30-81a765b25381",
      },
      layout: {
        form: "float",
        width: "350px",
        height: "500px",
        showOrchestrateHeader: true,
      },
      // Si tu instancia está en IBM Cloud, descomenta y agrega:
      // crn: "tu-crn-completo-aqui",
      // deploymentPlatform: "ibmcloud"
      
      // Si necesitas autenticación JWT, agrega:
      // token: "tu-jwt-token-aqui"
    };

    const SCRIPT_ID = "wxo-chat-loader-script";
    const existingScript = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;

    // 2) Si ya existe el script, solo reinicializar
    if (existingScript) {
      if (window.wxoLoader) {
        window.wxoLoader.init();
      }
      return;
    }

    // 3) Crear script por primera vez
    const script = document.createElement("script");
    script.id = SCRIPT_ID;
    script.src = `${window.wxOConfiguration.hostURL}/wxochat/wxoLoader.js?embed=true`;
    script.async = true;

    script.addEventListener("load", () => {
      if (window.wxoLoader) {
        window.wxoLoader.init();
      } else {
        console.error("[WatsonxChat] wxoLoader no disponible después de cargar.");
      }
    });

    script.addEventListener("error", (e) => {
      console.error("[WatsonxChat] Error cargando wxoLoader", e);
    });

    // CORRECCIÓN: Insertar en el body, no en el head
    document.body.appendChild(script);

    // 4) No limpiar el script para evitar problemas con remounts
  }, []);

  // Div donde se monta el widget
  return (
    <div
      id="wxo-chat-root"
      className="fixed bottom-4 right-4 z-50"
      style={{ pointerEvents: "auto" }}
    />
  );
}