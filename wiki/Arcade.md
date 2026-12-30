[[Home]] · [[Local Development]] · [[Architecture]] · [[Page Editor]] · [[Authentication]] · [[Deployment]] · [[Search and Indexing]]

# Robotics arcade

The [Robotics Arcade](https://www.pcssiirobotics.org/arcade/) is an educational driving game. It has a local mode that works without an online game service and an optional online mode that requires separate infrastructure.

## Local two-player mode

When an online endpoint is not configured, the arcade opens in local two-player mode. Players share the browser and keyboard. It is the default for local development and does not require the separate online service.

Start the application with:

```sh
npm run dev
```

The development command runs `server.ts` alongside the Vite application.

## Online multiplayer

Online rooms require a separately hosted compatible WebSocket service. Configure the Vite build variable with the service's secure WebSocket endpoint:

```text
VITE_ARENA_WS_URL=wss://<game-host>/ws
```

Set it in the build/deployment environment, then rebuild and deploy the frontend. The Vercel static site does not run the local `server.ts` process as a persistent multiplayer server.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| Only local play is available | Confirm `VITE_ARENA_WS_URL` is set at build time and a compatible server is deployed. |
| Online connection does not open | Verify HTTPS/WSS, hostname, `/ws` path, availability, and server origin policy. |
| Local API or socket does not start | Use `npm run dev`, which starts the local server with the application. |
| It works locally but not after deployment | Check the deployed build variable and the independently hosted WebSocket service; changing a build variable requires a new frontend build. |

For general local checks, see [[Local Development]]. For release steps, see [[Deployment]].

---

**Back links:** [[Home]] · [GitHub Pages guide](https://aartisr.github.io/pcss-robotics/) · [Repository README](https://github.com/aartisr/pcss-robotics/blob/main/README.md) · [Primary website](https://www.pcssiirobotics.org/)

**Site author:** [Aarti S Ravikumar](https://ai-aarti.com)
