# AgroCare Solutions · AgroCare AI

A farmer can ask about crop prices, check local weather or share a photo of a damaged leaf. The React app brings these tasks together. An Express server routes chat and voice requests to tools and records how each request was handled.

One design question drives the agent workflow. **What should the app do when it has too little information to give an answer?** For example, the diagnosis tool can flag a low-confidence result for review. The weather tool can return a valid forecast and still recommend waiting before spraying.

## Try the agent without API keys

Use Node.js 22.12+ and npm. The tests supply local inputs for diagnosis, weather and chat.

```sh
git clone https://github.com/sujanpatel-ks/AgroCare-solutions.git
cd AgroCare-solutions
npm ci
npx tsx --test tests/agent-harness.test.ts
```

Start with the tomato case in [the agent tests](tests/agent-harness.test.ts). A supplied diagnosis with confidence `40` should produce `status: "escalation"` and `safety.action: "ESCALATE"`. The test exercises the decision after diagnosis. It does not measure image classification accuracy.

The [testing guide](TESTING.md) covers the complete suite, type check and production build.

## Follow a request through the code

| Step | What to look for |
| --- | --- |
| [Chat](src/components/Chat.tsx) and [voice](src/components/OpenAIRealtimeVoice.tsx) | The browser captures a question or a voice interaction. |
| [HTTP routes](server.ts) | `/api/chat` and `/api/voice/tool` pass requests to the agent. |
| [Agent](src/server/agentHarness.ts) and [tools](src/server/tools.ts) | The agent classifies chat intent, selects a tool and enforces its timeout. An unknown tool returns a fallback. |
| [Decision rules](src/server/safety.ts) and [tracing](src/server/trace.ts) | The response records the action, tools used and trace ID. A successful tool call can still require a safety adjustment. |

For a second path through the app, see the [camera interface](src/components/CameraDiagnosis.tsx), [diagnosis display](src/utils/diagnosisDisplay.ts) and [offline storage](src/utils/offlineStorage.ts). The [offline chat fallback](src/services/gemma.ts) uses local rules and prepared responses. The [interface translations](src/i18n.ts) are configured separately.

## Run the web app

After installing dependencies, run `npm run dev` and open [localhost:3000](http://localhost:3000). Development defaults to demo authentication. Live features depend on the services you configure.

| Feature | Configuration |
| --- | --- |
| Gemini requests and OpenAI Realtime voice | Set the appropriate server key, `GEMINI_API_KEY` or `OPENAI_API_KEY`. |
| Market data and places | See `DATA_GOV_IN_API_KEY` and `GOOGLE_MAPS_PLATFORM_KEY` in the [configuration example](.env.example). |
| Firebase authentication | See [authentication setup](src/AuthProvider.tsx) and the Firebase Admin notes in the configuration example. The production client uses Firebase. |

Keep provider credentials on the server. Never put secret values in a `VITE_` variable or commit local configuration.

For a production build, run `npm run build` followed by `npm start`. The web commands cover the Vite client and Node server. The [Android project](android/) has a separate build.

## Project notes

- [Architecture notes](SYSTEM_ARCHITECTURE.md) and [project report](PROJECT_REPORT.md)
- [Earlier design, demo and roadmap notes](https://github.com/sujanpatel-ks/AgroCare-solutions/blob/ddc0b19b1abdc2a5ac01ae7a8223ba2657e91b9d/README.md)
- Original project credits · Sujan Technologies / Team AgroCare ([@spacecraftech1](https://github.com/spacecraftech1))
- The original project notes specify the MIT License. This checkout does not include a standalone license file.

For contributions, describe the behavior you changed and include the commands and results from the [testing guide](TESTING.md) in your pull request.
