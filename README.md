# Grumble

Grumble is a delightfully grumpy Slack bot. It doesn't *want* to help your team, but it will. With attitude.

## Built with

- **Language:** JavaScript (Node.js)
- **Framework:** [Slack Bolt for JavaScript](https://slack.dev/bolt-js/) (`@slack/bolt`)
- **Connection mode:** Socket Mode — Grumble connects outbound to Slack over a persistent WebSocket, so it doesn't need a public URL or inbound webhook to receive commands.

## Where it runs

Grumble runs 24/7 on **Nest**, managed as a `systemd` service (`slackbot.service`) so it starts automatically on boot and restarts itself if it ever crashes.

## Features

Every command targets whoever runs it — no tagging or `@mentions` required.

| Command | What it does |
|---|---|
| `/grumble-roast` | A playful roast of you |
| `/grumble-excuse` | A random, gloriously unconvincing excuse for why the thing isn't done |
| `/grumble-fortune` | Developer-flavored fortune-cookie "wisdom" |
| `/grumble-hype` | Absurdly over-the-top hype for you |

Each command's response is picked at random from a list of ~10-15 lines, so Grumble rarely repeats itself.
