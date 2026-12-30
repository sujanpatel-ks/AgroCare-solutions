# Testing AgroCare

From the repository root, install the locked dependencies with `npm ci`. The automated suites run without starting the web server, signing in to Firebase or supplying live provider credentials.

```sh
npm test
npm run lint
npm run build
```

`npm test` uses `tsx` and Node’s test runner to discover `tests/*.test.ts`. Read the pass, fail and skip totals from the current run. The lint script runs TypeScript with `--noEmit`. The build produces a Vite client and an esbuild server bundle.

## Trace an agent decision

Run just the [agent harness tests](tests/agent-harness.test.ts) while working on the [router](src/server/agentHarness.ts), [tool registry](src/server/tools.ts) or [decision rules](src/server/safety.ts).

```sh
npx tsx --test tests/agent-harness.test.ts
```

| Input supplied by the test | Expected result |
| --- | --- |
| Scheme lookup for a small farmer with land size 2 | A successful response identifies `check_scheme`, includes a trace ID and reports availability. |
| Tomato diagnosis with confidence 40 | The result escalates and the safety action is `ESCALATE`. |
| Unknown tool name | The agent returns `fallback` with an empty list of tools used. |
| Simulated rain in the weather response | The weather lookup succeeds, spray safety is `unsafe` and the action is `DEFER`. |
| Question about tomato market prices | Chat intent is `market` and the response retains the injected provider name. |
| Chat response containing a treatment dosage | The safety action is `MODIFY`. |

If the weather case fails, check the tool status and safety action separately. The test replaces `fetch` with a fixed forecast and restores it in a `finally` block. The chat cases inject a provider function. These fixtures exercise routing and response handling without measuring live model accuracy or service uptime.

## Other suites

- [Core utilities](tests/core-utils.test.ts) cover product lookup, local responses, connectivity, the offline queue, diagnosis display and confidence limits, user-scoped storage, profile sanitization, weather rules and location validation.
- [Vite configuration](tests/vite-config.test.ts) sets a temporary marker as the server Gemini key and checks the resolved client configuration in development and production. It restores the previous environment after the test.

Browser permissions, live audio, third-party services and the Android build require separate checks. When reporting a failure, include the command, Node version and failing test name. Remove credentials and user data from logs.
