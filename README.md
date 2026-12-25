# VectorAI: página web

Panel de **VectorAI**, un control de asistencia por reconocimiento facial pensado para gimnasios, oficinas y otros lugares que necesitan saber quién entra y a qué hora.

La API está en [vectorai](https://github.com/cesarveraa/vectorai), donde se explica el proyecto completo.

## Estado

Es un **prototipo de hackathon**, presentado en la [Agentic AI Hackathon with IBM watsonx Orchestrate](https://lablab.ai/ai-hackathons/agentic-ai-hackathon-ibm-watsonx-orchestrate) de lablab.ai en noviembre de 2025. La [demo](https://attendance-ai-kappa.vercel.app/) muestra la interfaz, donde aparece con el nombre FaceAttend. No carga datos, porque la API ya no está en línea.

## Pantallas

| Pantalla | Qué hace |
| --- | --- |
| Inicio | Actividad y asistencia del día |
| Personas | Registrar, listar y borrar, con la foto del rostro |
| Detección | Reconocer a alguien con una foto o con la cámara del equipo |
| Reportes | Llegadas tarde según una hora límite, y resumen del día |
| Cámaras | Maqueta con un video grabado de una oficina; no analiza video en vivo |
| Asistente | Chat de IBM watsonx Orchestrate para consultar los reportes |

## Ejecutarla

Requiere Node.js 18 o posterior y la API de [vectorai](https://github.com/cesarveraa/vectorai) en marcha.

```bash
npm install
cp .env.example .env
npm run dev
```

En `.env`, `VITE_API_BASE_URL` es la dirección de la API, por ejemplo `http://localhost:8000/api/v1`. Todo lo que se pone en variables `VITE_` queda visible en el navegador, así que no debe haber secretos.

Hecha con React, TypeScript, Vite, Tailwind y shadcn/ui. La interfaz inicial se generó con Lovable.

## Contacto

Cesar Vera: [LinkedIn](https://www.linkedin.com/in/cesar-mateo-vera) o [cesar.vera.andrade@gmail.com](mailto:cesar.vera.andrade@gmail.com).
