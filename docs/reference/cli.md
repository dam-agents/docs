# CLI

The `dam` CLI lets you manage agents, chat with them, transfer files, wire up connections, and more — all from your local machine.

## Installation

```bash
npm install -g @dam-agents/cli
```

Requires Node 20 or later.

## Configuration

```bash
dam config set server https://dam.res.ibm.com/
```

This is the IBM hosted deployment. On your own deployment, set `server` to its URL.

`server` is the only key `dam config set` accepts. Config is stored at `~/.config/dam/config.toml` (or `$XDG_CONFIG_HOME/dam/`); credentials are stored separately at `~/.local/state/dam/auth.toml` (mode 0600).

**Environment variables:**

| Variable | Purpose |
|----------|---------|
| `DAM_SERVER` | Override the configured server URL |
| `DAM_TOKEN` | Use a bearer token or `pk_…` API key directly (bypasses login, useful for CI). Used **verbatim and never refreshed** |

Precedence: CLI flag > environment variable > config file.

**Global flags:**

- `--server <url>` — override the configured server URL for a single call. Available on every networked command **except `dam auth status` and the `dam auth token` subcommands**, which use the configured active host.
- `--json` — emit machine-readable JSON instead of the default table/summary. Available on most read and mutate commands; handy for scripting. Not available on `auth login`, `auth logout`, `auth switch`, `auth token revoke`, `ping`, `chat`, `file get`, `file put`, `config set`, `artifact delete`, `artifact download`, `telemetry export`, `satellite mcp`, `satellite shell`, or `satellite files`. (`file list` does have it.)

Precedence for the server URL is flag > `DAM_SERVER` > config file > **error** — there is no default server.

## Authentication

```bash
dam auth login       # Authenticate via OAuth 2.0 Device Authorization Grant
dam auth logout      # Clear local credentials and best-effort revoke the refresh token
dam auth status      # List your saved servers, their credential source and session, and the active one
dam auth switch <server>  # Make a saved server the active one, without signing in again
```

Login uses the OAuth 2.0 Device Authorization Grant — you'll see a URL and code to confirm in your browser. Tokens are stored locally and refreshed automatically.

```bash
dam auth login --server https://host   # set the active host while logging in
dam auth login --no-browser            # print the verification URL instead of opening a browser
dam auth login --force                 # skip the re-login confirm when already logged in
dam auth logout --server https://host  # log out of a specific host (defaults to the active one)
```

For CI/headless use, set `DAM_TOKEN=<bearer>` instead of logging in. There is no `--token` flag, to avoid leaking tokens into shell history.

### API keys (`auth token`)

For headless/CI use you can mint long-lived API keys:

```bash
dam auth token create --name ci-key --scope agents:read   # mint a key; plaintext printed ONCE on stderr
dam auth token create --name ci --scope sessions:manage --agent agent-123 --expires 2026-12-31T00:00:00Z
dam auth token list                                 # list your keys (plaintext never shown again)
dam auth token revoke key-abcdef12                  # revoke a key; rejected on the next request
```

- `--name <name>` and `--scope <permission...>` are required. Each scope is a permission the key holds, such as `agents:read` or `sessions:manage`. `--scope` takes several after one flag (`--scope agents:read sessions:read`), and repeating the flag works too — both forms add up. A permission to manage something includes reading it. An unknown name is refused with the list of permissions a key may hold, and the server refuses a key that names one it may not hold.
- Without `--agent`, the key acts as you: it holds its permissions on your account and all your agents. `--agent <agent-id>` makes it act as that one agent instead: it holds `--scope` on that agent, and `--sub-agent-scope <permission...>` on its sub-agents. `dam auth token list` shows what each key acts as.
- `--expires <iso>` takes an ISO 8601 timestamp.
- The plaintext token is shown only at creation — copy it immediately, it cannot be recovered.
- Minted keys carry a **`pk_`** prefix and can be used directly as `DAM_TOKEN`. API-key principals cannot mint further keys.

## Commands

### Agent Management

```bash
dam agent list                                   # List your agents (default command)
dam agent get <name-or-id>                        # Show one agent's details
dam agent create <name>                          # Create an agent
dam agent create <name> --provider <id-or-name> --wait  # Start it on one provider; block until it reaches running
dam agent create <name> --kit <kit>              # Create it from a starter kit (see Starter kits below)
dam agent create <name> --parent <agent>         # Create a sub-agent of one of your agents
dam agent delete <name-or-id>                     # Delete an agent and all its persistent data (confirms)
dam agent delete <name-or-id> --yes               # Delete without confirmation
dam agent restart <name-or-id>                    # Restart the agent (its home survives)
dam agent sleep <name-or-id>                      # Put the agent to sleep; its next use wakes it
dam agent wake <name-or-id>                       # Wake a sleeping agent
dam agent disable <name-or-id>                    # Stop the agent; nothing starts it until you enable it
dam agent enable <name-or-id>                     # Enable a disabled agent; it wakes on its next use
dam agent update <name-or-id> --harness <name> --model <provider>/<model>  # Set its default harness and model
dam agent models <name-or-id>                     # List the models its providers offer
```

- `create` flags: `--template <id>` (defaults to the install's default template), `--provider <id-or-name>`, `--harness <name>`, `--model <provider>/<model id>`, `--setting id=value` (repeatable; needs `--model`), `--description <text>`, `--env KEY=VAL` (repeatable), `--wait`, `--timeout <seconds>` (default 120), `--json`. The output names the provider it granted and what the agent starts on.
- A named `--provider` is the only provider the agent is granted, and it starts on a harness that provider runs. Without one, it gets your preferred provider, the one `dam connection list --providers` marks `preferred`.
- `--provider` names a **model-provider connection**, by connection id or by a name unique among your providers — `dam connection list` shows both. An unknown, ambiguous, non-provider or inactive `--provider` is refused **before** the agent is created, so a wrong flag costs nothing. Resolving a *name* reads your connections, which needs `credentials:read`; pass a connection id to create with `agents:manage` alone.
- `update` sets the agent's defaults: `--harness`, `--model` (named the way `dam agent models` lists them), `--setting id=value` (repeatable), `--profile <name-or-id>` to run the chat default on one of your profiles, and `--kind chat|channel|scheduled` to say which default you're setting (default `chat`). `--name` renames the agent. It also grants or removes providers with `--provider` / `--remove-provider`; removing one that a default used moves that default and says so. `--tool-approval ask|auto|bypass` sets how every session of the agent approves tool calls unless the session picked its own (`bypass` runs every tool unasked); `--tool-approval default` removes it.
- `--parent <agent>` makes a sub-agent of that agent, by name or ID. It runs on its parent's template and starts with one model provider its parent holds. The flags that would give it a template, kit, provider, connection, setting or environment variable are refused with it. A sub-agent has no sub-agents of its own. See [Sub-agents](../core-concepts/sub-agents.md).
- `dam agent list` adds a `PARENT` column when one of the agents is a sub-agent. Deleting an agent deletes its sub-agents too, and `dam agent delete` names them when it asks.
- `disable` stops the agent, and nothing starts it — no chat, channel message or schedule — until it is enabled. Its settings, schedules, channels and sessions stay as they are. `wake` doesn't enable a disabled agent. The owner and the agent's editors can run `disable` and `enable`; an agent can't.
- `--wait` is available on `create` and `restart`; pair with `--timeout` to change the 120s default.
- `--json` on `list`, `get`, `delete`, `restart`, `sleep`, `wake`, `disable` and `enable` for machine-readable output.

### Templates

```bash
dam template list    # List agent templates available on the active host
```

Templates are read-only from the CLI — your operator decides which ones the host offers.

### Starter kits

```bash
dam kit list                    # The starter kits on the active host
dam kit show <kit>              # What a kit sets up and what it needs from you
dam kit changes <agent>         # What the next version of an agent's kit changes
dam kit apply <agent> <kit>     # Give an existing agent a kit
dam kit update <agent>          # Take the newer version of the agent's kit
dam kit skip <agent>            # Skip the newer version; the next one is offered again
```

`dam kit show` lists each thing the kit needs, with the `dam` command that sets it up. `dam agent create <name> --kit <kit>` creates an agent from a kit, as the web app does: `--connection <id-or-name>` grants a connection the kit needs, `--slack-channel <id>` binds a Slack channel, and `--skip-schedule <name>` leaves out one of its schedules (each repeatable). The kit decides the provider, harness, model, description and env, so those flags are refused with `--kit`; change them with `dam agent update` afterwards. A `<kit>` can also be a kit's GitHub repository URL; pass `--commit <sha>` with the commit `dam kit show` printed, and the command is refused if the repository has moved on since.

`dam kit apply <agent> <kit>` gives an agent that already exists a kit's setup, schedules and onboarding. The agent keeps its id, history, files, artifacts and connections, and what only a create sets stays as it was. It takes the same `--connection`, `--slack-channel`, `--skip-schedule` and `--commit` flags. It's refused, with nothing changed, when the agent already has a kit (take its newer versions with `dam kit update`), when the kit runs on its own image, when a connection the kit requires is missing, or when a kit schedule or environment variable clashes with one the agent already has (`--skip-schedule` leaves a clashing schedule out).

### Connections

Connections are reusable OAuth/credential bindings (GitHub, MCP servers, custom-header API keys) that you create once — they're yours alone — then grant to any of your agents.

```bash
dam connection templates                          # List provider templates you can create from
dam connection list                               # List your connections
dam connection list <agent>                       # List the connections granted to one agent
dam connection connect <provider-or-url>          # Create a connection from a template or MCP server URL
dam connection update <id-or-name>                # Rotate a connection's stored secret (on a DAM web page)
dam connection reauth <id-or-name>                # Re-run login and consent for an OAuth connection
dam connection test <id-or-name>                  # Re-check a connection's stored credential
dam connection disconnect <id-or-name>            # Remove a connection (deletes the stored credential; confirms, -y to skip)
dam connection grant <agent> --connection <id>    # Grant one or more connections to an agent (repeatable; at least one)
dam connection revoke <agent> --connection <id>   # Revoke connections from an agent (repeatable; at least one; idempotent)
dam connection default <agent> --connection <id-or-name>  # Which of an agent's accounts on one host it acts as by default
dam connection scope <id-or-name>                 # Show or limit what a GitHub connection reaches, an MCP connection's tool access, or what an agent may do on DAM
dam connection tools <id-or-name>                 # List an MCP connection's tools, split into tools that read and tools that write
```

When an agent holds several GitHub accounts on one host, or several Object Storage connections, `dam connection list <agent>` marks the one it acts as in a DEFAULT column; `dam connection default` changes it.

`connection connect` takes either a provider template id (see `dam connection templates`) or an MCP server URL (`https://…`). `dam connection templates` lists only the ids `connect` accepts directly — MCP-category templates are left out on purpose, since MCP servers are added by URL instead. Useful flags:

- `--name <name>` — connection name (defaults to a slug of the template name or the MCP host)
- `--auth oauth|none` — MCP auth mode (auto-detected by default)
- `--no-browser` — print the consent or secret-entry link instead of opening a browser
- `--prompt` — type a missing secret at a hidden terminal prompt instead of on a web page
- `--timeout <seconds>` — how long to wait for OAuth authorization (default 300)
- `-c, --config <key=value>` — set an optional template config input (repeatable), e.g. `--config model=premium-shell`; values are validated against the template's declared inputs.
- `--mode allow-all|read-only|needs-approval` — an MCP connection's tool mode. A **Slack Account** defaults to `read-only`; other MCP servers to `allow-all`.
- `--account <login>`, `--repositories <names>`, `--repository-ids <ids>`, `--permissions <name:level,…>` — limit what a GitHub connection reaches; `--full-access` lets it reach everything its sign-in or installation does. Without any of these, `connect github` keeps the sign-in alone and shows what it reaches.
- `--from <sign-in>` — make another connection from a GitHub sign-in or GitHub App installation you already have, with its own scope flags.

**Tool access on MCP connections.** Each agent you grant an MCP connection has its own tool access: a rule of `allow`, `ask` (the call waits for your approval) or `block` for the tools that read, one for every other tool, and optionally one per tool. A new grant starts safe: on a Slack Account the agent reads and can't write; on another MCP server it reads and asks before anything else. It never starts looser than the connection's mode. `dam connection grant` prints what the agent starts with. Change it with `dam connection scope <connection> --agent <agent>` and `--read <rule>`, `--write <rule>`, `--tool <name>=<rule>` (repeatable) or `--reset-tool <name>`; `dam connection tools <connection> --agent <agent>` shows each tool's rule. `dam connection scope <connection> --mode <mode>` sets the mode for every agent that holds the connection now, in place of their own tool access.

**What an agent may do on DAM.** On the **DAM** connection, `dam connection scope <connection> --agent <agent>` shows what that agent may do there. `--as-itself` makes the agent use DAM as itself, with a key of its own, and `--as-owner` makes it act as you again; an agent that has Agent Editors can't act as you. An agent that acts as itself has a switch for each kind of thing its key may do, such as managing its schedules or its sub-agents, and the command lists them by name. `--switch-off <switches>` and `--switch-on <switches>` (comma-separated, repeatable) change them, and `--all-switches-on` turns every one on.

Provider templates also declare their own required inputs, each exposed as its own flag — e.g. `--host`/`--url`, `--client-id`/`--client-secret`, `--header-name`/`--value`/`--value-format`/`--env-name`, `--ca-data`, or **Object Storage**'s `--endpoint`/`--bucket`/`--access-key-id`/`--secret-access-key`. Run `dam connection connect <provider> --help` for the set that applies. Leave a secret off and the command opens a DAM web page where you enter it (sign in as the same user; the link works once), then waits for it to be saved; other missing inputs are prompted for.

`connection update` replaces a connection's **stored secret** in place. What that means depends on the connection: the injected value for an API key or custom-header integration, or an OAuth connection's own client secret where it carries one. A connection that stores no credential has nothing to update. Without `--value`, `update` opens a DAM web page where you enter the new secret — a multi-line key works there too — and waits until it's saved. Pass `--prompt` to type it at a hidden terminal prompt instead (an OAuth client secret is always asked for there), `--no-browser` to print the link, or `--value <secret>` from a script.

An **Object Storage** connection holds a key pair rather than one secret, so `update` rotates both at once: pass `--access-key-id` and `--secret-access-key` instead of `--value`, or enter both on the page. The new pair is checked against the storage endpoint first, and a pair it rejects replaces nothing.

Use `update` to replace a *secret you hold*, and `reauth` to replace *expired OAuth tokens*.

`connection reauth` re-runs login and consent for an **OAuth** connection, replacing only its tokens: the connection keeps its identity and every agent grant it already has, so nothing needs re-granting afterwards. Reach for it when a connection shows expired, or to re-consent after its template gained scopes. It opens a browser and waits for you to authorize:

```bash
dam connection reauth github
dam connection reauth conn-61cc7b9137b0 --no-browser   # print the URL instead of opening it
```

Flags: `--no-browser`, `--timeout <seconds>` (default 300), `--json`, `--server <url>`. A connection that stores its own secret has no login flow — `reauth` refuses it and points you at `connection update` instead.

### Satellites

!!! warning "Experimental"
    Satellites are experimental, and the commands below may change.

A satellite is a machine outside DAM, such as your laptop or a build box, that offers tools to your agents. You start it on that machine with `dam satellite`. It connects out to DAM, so nothing has to reach in. See [Satellites](../core-concepts/satellites.md).

```bash
dam satellite mcp -- <command...>          # Offer the tools of an MCP server started on this machine
dam satellite mcp --url localhost:8080     # ...or of one that's already running
dam satellite shell "<pattern>"            # Offer a fixed set of permitted commands as one tool
dam satellite files --root <dir>           # Mount one directory in your agents' machines (--write: let them change it)
dam satellite list                         # Your satellites, with their state, tools and agents
dam satellite grant <satellite> <agent>    # Let an agent call a satellite's tools
dam satellite revoke <satellite> <agent>   # Stop it again
dam satellite jobs <satellite>             # The calls a satellite has run
dam satellite cancel <satellite> <job>     # Ask a satellite to stop a job
dam satellite rm <satellite>               # Remove a satellite and every grant to it (confirms)
```

- `mcp`, `shell` and `files` stay in the foreground and serve until you stop them. The first Ctrl+C drains, so running jobs finish and report back. A second Ctrl+C kills them. All three take `--name` (the name agents see), `--description` and `--max-concurrent`. Without `--name`, the satellite is named after the server, command or directory it offers, or `user@hostname`.
- `mcp` starts the server you name after `--`, or forwards to one already listening with `--url`. A bare `host:port` means `http://host:port/mcp`. `--header "Name: value"` (repeatable) is sent to a `--url` server, and `--cwd` sets a started server's working directory. A started server inherits your shell's environment. Its tools are offered as they are, and the server decides what each call may do.
- `shell` takes one usage line per permitted command, as an argument or on stdin. A `#` starts that line's description, and a trailing `[max=N timeout=D cwd=PATH]` sets limits for that command alone. `--cwd` and `--timeout` set the defaults. The machine refuses any call that matches none of the lines. That text is the whole allowlist, so to change it, restart the command:

    ```bash
    dam satellite shell --name gpu-box --cwd /srv --timeout 6h <<'EOF'
    ./process.sh (sales.db|events.db)  # Process a database
    ./train.sh ./data/**/*.db          # Train  [max=1 timeout=2h]
    EOF
    ```

- `files` offers one directory as a mount, not as tools: each agent you grant it sees the directory at `/mnt/sat/<name>` inside its own machine and works in it with its own tools (`ls`, `grep`, `git` and so on), as if it were local. Without `--write` it is read-only. With `--write` an agent can create, change, rename and delete anything under `--root`, with no trash and no undo. Every path stays inside `--root`, and `/` and your home directory are refused. To change what is mounted, restart the command.
- No agent can call a satellite's tools until you grant it the satellite. `grant` and `revoke` take any of your agents by name or ID.
- `cancel` only asks: a command that's already running may still finish.
- `rm` doesn't stop commands already running on the machine. The running `dam satellite` stops taking new work, and you can start it again to register it anew. It confirms on a TTY; pass `--yes` non-interactively.
- `list` and `jobs` take `--json`.

### Network access

Per-agent rules that pre-approve the external hosts an agent may reach.

```bash
dam network list <agent>                               # List network access rules
dam network create <agent> --host api.example.com      # Add a rule (default method/path '*', verdict allow)
dam network update <rule-id>                           # Update an existing rule
dam network revoke <rule-id>                           # Remove a rule
dam network copy <sub-agent> --host api.example.com    # Copy its parent's rules for one host to a sub-agent
dam network preset <agent>                             # Show the agent's effective preset
dam network apply-preset <agent> --preset <none|trusted|all> [-y]  # Apply a network preset ('all' needs -y when scripting)
dam network trusted-hosts                              # Platform-wide hosts seeded by the 'trusted' preset
```

`network create` flags: `--host <h>` (required), `--method <m>` (default `*`), `--path <p>` (default `*`), `--verdict allow|deny` (default `allow`), `-y, --yes` (skip the path-level restart confirmation), `--json`. A rule for a service that isn't on port 443 can't be created from the CLI — add it under **Network access** in the agent's settings, where the host field takes `host:port`.

`network update` flags: `--method <m>`, `--path <p>`, `--verdict allow|deny`, `-y, --yes`, `--json` — partial, so pass only the fields you want to change. Updating a rule marks it manual.

`network copy` copies the parent's allow and deny rules for one host to the sub-agent; a wildcard host is refused. The sub-agent's own rules stay as they are, and a copy that would change one of them, or lift a deny there, is refused. It takes `-y, --yes` (skip the restart confirmation) and `--json`.

`apply-preset` replaces only the rules the **preset** put there — rules you created by hand and rules derived from connections are preserved. The CLI prints that reminder before applying.

!!! note "A narrowed rule restarts the gateway"
    A rule that specifies a non-wildcard method or path needs path-level enforcement, which
    **restarts the agent's network gateway** (~5–15s) — the agent keeps running, but its outbound
    requests are briefly interrupted. The CLI confirms first; `-y` skips the prompt. Host-only rules
    don't restart anything. See [Network & Approvals](../core-concepts/network-access.md).

### Skills

Browse skill sources and manage the skills installed on an agent.

```bash
dam skill source list                                  # List connected skill sources
dam skill source add <git-url>                         # Register a skill source from a git URL
dam skill source remove <id>                           # Remove a source you added (installed skills remain)
dam skill source refresh <id>                          # Drop a source's scan cache so the next catalog re-scans upstream
dam skill catalog <source>                             # Scan a source's available skills
dam skill catalog <source> --agent <ref>               # Annotate install status against an agent
dam skill list <agent>                                 # List the skills on an agent
dam skill install <agent> --source <id-or-url> --name <skill>   # Install (or update) a skill (both flags required)
dam skill uninstall <agent> --source <id-or-url> --name <skill>   # Remove a skill (both flags required)
dam skill publish <agent> --name <skill> --source <id-or-url> [--title <t>] [--body <b>]   # Publish a skill as a PR (--name/--source required; --title/--body optional)
```

- `source add` also takes `--name <name>` and `--path <subdir>` to scan only a subdirectory of the repo. The name defaults to the repository's owner and name — `https://github.com/acme/skills` becomes `acme/skills`. Slashes are kept; unlike connection names, skill-source names aren't slugified. On **github.com** the owner and name are lowercased, so a URL you pasted with capitals gives a lowercase name. You can also paste a URL straight out of the browser: a `…/tree/<ref>/<subdir>` link supplies the subdirectory for you, so you don't have to pass `--path` as well. On a TTY you're prompted with that value pre-filled.
- `source list --agent <ref>` additionally includes sources declared by the agent's template. `source remove` confirms on a TTY — pass `-y, --yes` non-interactively.
- `catalog --agent <ref>` annotates each skill as not-installed / installed / update-available **and** scans private sources through that agent's pod.
- `install` installs the version the source was **last scanned** at, not whatever its repo holds this second — there is no `--version` flag and no separate `update` verb; re-running `install` updates in place. To pick up a commit pushed in the last few minutes, run `source refresh <id>` first so the next scan re-reads upstream.
- `publish` works only on **standalone** (locally-authored) skills, and only against **GitHub** sources. Its `--source` is the repo to open the pull request *against* — not where the skill came from, as it means on `install`/`uninstall`, since a standalone skill has no origin source.

### Channels

Bind an agent to a Slack conversation.

```bash
dam channel available                                       # List enabled messenger providers
dam channel list <agent>                                    # Bindings, with each Slack binding's ambient state
dam channel slack connect <agent> --channel-id <C0…>            # Bind the channel (mentions-only)
dam channel slack connect <agent> --channel-id <C0…> --ambient  # Bind with ambient mode on
dam channel slack disconnect <agent>                        # Unbind (when only one channel is connected)
dam channel slack disconnect <agent> --channel-id <C0…>     # Unbind one of several connected channels
```

- A conversation may hold **several** agents, and an agent may hold **several** Slack bindings at once — the pairing is what's unique, so the same agent can't join one conversation twice. `disconnect` takes `--channel-id` to say which binding to release; it is required once the agent has more than one connected, and optional when it has just one. `disconnect` is idempotent — an agent that isn't connected exits 0.
- **The binding is the authorization**: anyone Slack admits to the conversation drives the agent, and every turn runs under the **agent's own** credentials. There is no per-person mode and no allow-list. See [Who can drive the agent](../integrations/slack.md#who-can-drive-the-agent).
- `--ambient` starts the binding in [ambient mode](../integrations/slack.md#ambient-mode) — the agent reads along and may reply without being mentioned. Omit it and a new binding starts with ambient **off**. Against a server too old to understand ambient, the connect **fails loudly** rather than silently landing mentions-only.
- **Re-running `connect` for the same agent and channel updates that binding in place**, which is how you change its modes from the CLI — no disconnect needed. It changes only the modes you name — `--ambient`/`--no-ambient`, `--history`/`--no-history`, which lets the agent read the channel's older messages and threads, and `--post-only`/`--no-post-only`, which lets the agent post and edit its posts there while nobody in the channel can talk to it and it reads nothing — and a mode you leave out keeps its setting. Connecting a *further* channel to the same agent adds a binding instead of replacing one, and so does connecting a *different* agent to a channel that already has one — a conversation can hold several agents (see [Slack](../integrations/slack.md#several-agents-in-one-conversation)). Note the in-chat `/dam bind` is stricter: it refuses an agent already connected to that conversation rather than updating it.
- **There's no `default` subcommand.** Which agent unnamed mentions reach is set in-chat with `/dam default <agent>`.
- `dam channel list` prints `TYPE`, `IDENTIFIER`, `AMBIENT`, `HISTORY`, and `POST ONLY`.
- **A new binding needs your Slack account linked, and you and the bot both in the channel.** The CLI doesn't link it for you: run `/dam login` once in Slack. **Binding from the CLI doesn't link your Slack identity**, which the in-chat `/dam unbind`, `/dam ambient on|off`, `/dam default <agent>`, `/dam whisper <agent> on|off`, `/dam ignore`, `/dam unignore`, and `/dam delete` all require. Run `/dam login` once in the channel. Driving the agent itself never needs a link. Your agent needs it, though, to DM you on its own.

### Approvals

The human-in-the-loop inbox — requests your agents are waiting on (held tool calls, network prompts).

```bash
dam approval list                                      # Pending requests across all your agents
dam approval list <agent> --status all                 # Include resolved and expired, for one agent
dam approval approve <id>                               # Approve — DURABLE: writes a permanent allow rule
dam approval approve <id> --once                        # Allow only this held call
dam approval approve <id> --entire-host                 # Allow the whole host (network requests only)
dam approval deny <id>                                  # Deny — DURABLE: writes a permanent deny rule
dam approval deny <id> --once                           # Deny only this held call
```

- `list` flags: `--status pending|resolved|expired|all` (default `pending`), `--limit <n>` (1–500).
- `--once` and `--entire-host` are mutually exclusive.
- The web UI offers the same choices under **Notifications** (the bell icon) with other names: `--once` is
  **Allow once**, bare `approve` is **Always allow…**, `--entire-host` is **Allow all of &lt;host&gt;**,
  `deny --once` is **Deny**, and bare `deny` is **Always deny…**.

!!! warning "Bare `approve` and `deny` are durable"
    For a **network** request, `dam approval approve <id>` writes a **permanent allow rule** — egress
    to that host/method/path stays open, and the rule then appears in `dam network list <agent>`.
    `deny` is the mirror. Use `--once` when you only mean to release (or refuse) the held call; the
    same request shape re-prompts next time.

    **Tool-call approvals never write an egress rule** — the harness owns its own permission
    persistence, and `--entire-host` falls back to the durable approve there.

    A held **MCP tool call** — one an agent's [tool access](#connections) on a connection says to ask
    about — is only ever answered for that one call: `approve` and `deny` act once, with or without
    `--once`, and write no rule.

- `--once` and `--entire-host` are mutually exclusive.

### Schedules

Manage time-triggered tasks (schedules) attached to an agent — the CLI equivalent of the **Schedules** section of the agent's settings.

```bash
dam schedule list <agent>              # List the schedules attached to an agent
dam schedule get <schedule-id>         # Show one schedule, expanded
dam schedule create <agent> --name <name> --task <task> --daily 22:00   # Create an RRULE schedule
dam schedule create <agent> --name <name> --task <task> --once --at "2026-11-05 09:00"   # A one-time task (or --now)
dam schedule update <schedule-id> --task "New prompt"   # Update name/task/recurrence/timezone/etc.
dam schedule enable <schedule-id>      # Enable a schedule (idempotent)
dam schedule disable <schedule-id>     # Disable a schedule (idempotent)
dam schedule delete <schedule-id>      # Delete a schedule (idempotent — unknown ids exit 0)
dam schedule reset-session <schedule-id>   # Reset the session a continuous schedule reuses
```

**`create`** requires `--name <name>` and `--task <task>` (the prompt run each tick), plus one recurrence. Choose the recurrence with exactly one of:

- `--daily <HH:MM>` — run daily at a 24-hour time
- `--every <interval>` — run every N minutes (`Nm`) or hours (`Nh`)
- `--rrule <body>` — a raw RFC 5545 RRULE body (e.g. `FREQ=WEEKLY;BYDAY=MO;BYHOUR=7;BYMINUTE=0`)
- `--cron <expr>` — legacy: a five-field cron expression, always in UTC. It takes none of `--weekdays`, `--timezone` or `--quiet-window`, and the schedule it makes can't be edited later

Or pass `--once` with `--at "YYYY-MM-DD HH:MM"` (in `--timezone`) or `--now` for a task that runs one time, in a fresh session. A one-time task takes none of the recurrence, quiet-window, session-mode or precheck flags. `--in-session continue` runs it as a new turn in an existing session instead, and `--in-session report` runs it fresh and hands the result back to that session. `--session <id>` names the session; run from inside an agent's session, it defaults to that one.

`create` also takes `--session-title <title>`, the title of the sessions the schedule opens.

Additional flags (on both `create` and `update`):

- `--weekdays <days>` — limit `--daily`/`--every` to specific days, e.g. `MO,WE,FR`. Can't combine with `--rrule`, whose body carries its own `BYDAY`. On `update` it only applies while you're rebuilding the recurrence, so pass it together with `--daily` or `--every` — you can't narrow the days of an existing schedule on its own
- `--timezone <tz>` — IANA timezone (defaults to the host's zone)
- `--quiet-window <HH:MM-HH:MM>` — suppress fires inside a window (repeatable)
- `--session-mode <fresh|continuous>` — new session per fire, or one shared session. Defaults to `fresh` on `create`; on `update`, omitting it leaves the stored value unchanged
- `--harness <name>` / `--model <provider>/<model id>` / `--setting id=value` — what the schedule's sessions run on, instead of the agent's defaults
- `--profile <name-or-id>` — run it on one of your profiles instead; replaces `--harness`, `--model` and `--setting`
- On `update` only: `--harness-default`, `--model-default` and `--settings-default` put the schedule back on the agent's default harness, model or settings
- `--precheck <command>` — a shell command that decides whether each fire actually runs. See [Prechecks](../core-concepts/schedules.md#prechecks). `update` also takes `--precheck-none` to remove one
- `--json` — emit the schedule as JSON (available on every subcommand)

On **`update`**, `--quiet-window` **replaces all** existing windows rather than adding to them, and at least one field must be passed. Legacy cron schedules are **read-only** — recreate them as RRULE schedules to edit.

`delete` takes `-y, --yes` to skip the confirmation prompt and **requires it on a non-TTY** — without it the command refuses and exits non-zero whatever the id. Past the confirmation it's idempotent: an unknown id exits 0. `enable`/`disable` are idempotent too and need no confirmation. Schedule ids come from `dam schedule list`.

`get` adds a **Stopped** line, with the reason, for an enabled schedule that has no next run: a rule that has run out of occurrences, say, or quiet hours that cover every remaining one.

There's no CLI command to fire a schedule on demand. Use **Run now** in the schedule's **⋮** menu, in the chat's **+** → **Schedules** or under **Schedules** in the agent's settings.

### Chat Sessions

```bash
dam chat <agent>                       # New chat
dam chat <agent> --continue            # Continue your most recent chat
dam chat <agent> --resume <session-id> # Resume a specific session
dam session list <agent>               # List all sessions for an agent (`dam session <agent>` works too)
dam session list <agent> --running     # Only the sessions with a turn running now
dam session rename <agent> <session-id> --title "Nightly report"   # Set a session's title (--clear drops it)
dam session show <agent> <session-id>  # A session's messages and tool calls, and whether a turn is running
dam session show <agent> <session-id> --follow   # ...and keep printing new ones until stopped
```

`dam chat` is a chat session from your own terminal, the same as one in the web UI: the sessions list shows it, and either side can continue it. A new chat is made on its first prompt. The reply streams in, with one line for each tool call, and a permission request is asked at the prompt. A form the agent draws for the web chat shows as one line that points you there. Ctrl+C stops a running turn, and Ctrl+C at an empty prompt, Ctrl+D or `/exit` leaves without stopping anything. If the connection drops, the CLI reconnects to the same session, shows what the agent did in between, and sends again a prompt the agent never received. `--harness <name>`, `--model <provider>/<model id>` and `--setting id=value` (repeatable) choose what a new chat runs on; a continued or resumed chat keeps its own. Short flags: `-c` (`--continue`), `-r` (`--resume`). See [Chat via CLI](../core-concepts/sessions.md#chat-via-cli).

Run from inside an agent's own session, a few `dam session` commands work on that session by default: `dam session current` prints its id, `dam session list` marks it with `*`, and `dam session rename <agent>` without a session id renames it. `dam session send <agent> <session-id> <message>` lets an agent send a message from its session into another of its own chat sessions; a running session takes it during its current turn, and an idle one starts a turn with it.

### Headless runs

Where `dam chat` gives you an interactive chat, `dam run` gives you one prompt and one answer on
stdout — the shape you want in a script or a pipeline.

```bash
dam run <agent> -p "summarize today's open PRs"   # Submit a prompt, stream the answer
dam run <agent> --prompt-file task.md             # Read the prompt from a file
cat task.md | dam run <agent> --prompt-file -     # ...or from stdin
dam run <agent> -p "..." --session <id>           # Continue an existing session
dam run <agent> -p "..." --async                  # Exit once the run starts; prints its session id
dam run get <agent> <session-id>                  # Read a run's recorded result
dam run get <agent> <session-id> --wait           # ...blocking until the turn finishes
dam run cancel <agent> <session-id>               # Cancel a run in flight
```

- Pass **exactly one** of `-p, --prompt` and `--prompt-file` — passing both, or neither, is an error.
  A promptless `dam run` refuses rather than waiting on stdin, so it can't hang a script by accident.
- The answer goes to **stdout**; progress, warnings, and the closing `stopReason` go to **stderr**, so
  redirecting stdout gives you just the reply.
- **Exit codes carry the outcome.** `0` means the agent finished its turn normally; a run that stopped
  for any other reason, a run whose result you fetched and found stopped, and a timeout each exit
  non-zero with a distinct code — so a pipeline can branch without parsing text.
- `--timeout <seconds>` bounds only *your* wait, not the run. Defaults to an hour. On expiry the CLI
  says so and names the `dam run get` command to pick the result up later — **the turn keeps going on
  the agent**.
- `dam run` can't attach a file. Upload it first with `dam import` or `dam file put`, then name its path
  in the prompt — see [File Operations](#file-operations).
- `--session <id>` continues a session rather than starting one, so a script can hold a thread across
  several runs.
- `--harness <name>`, `--model <provider>/<model id>` and `--setting id=value` (repeatable) pick what a
  new session runs on instead of the agent's defaults. `--json` prints one JSON object at the end
  instead of streaming the answer.
- `run get` prints the recorded reply, `--json` gives you the raw payload, and `-w, --wait` blocks
  until the turn ends. A session that never finished a headless run here — or whose record has since
  been evicted — reports that rather than an empty answer.

**A dropped connection doesn't lose the run.** The turn is running on the agent, not in your terminal,
so the CLI reconnects with backoff, reloads the session, and finishes from the agent's own record of
the run — printing only the text it hasn't already printed. If the agent itself went down mid-run, the
run won't finish: the CLI says so and exits non-zero, and you run it again. That's also why a run record lives on the
agent: **delete the session and the record goes with it**, so treat `run get` as a way to collect a
result soon after, not as durable history.

!!! warning "A run never answers an approval for you"
    If the agent asks permission for a tool call, or reaches a host its
    [network rules](../core-concepts/network-access.md) don't cover, `dam run` **never decides on your
    behalf**. It prints a line naming what's being asked and the [`dam approval`](#approvals) command
    that clears it, and waits.

    A **detached** run (`--async`) has nobody attached to receive that prompt, so the ten-minute
    orphan window applies — the request expires, that one tool call fails, and the turn carries on.
    See [Sessions](../core-concepts/sessions.md#status-indicators). If a run needs approvals, stay
    attached, or pre-approve what it will reach.

### File Operations

```bash
dam import <agent> <path...>           # Upload files/folders to the agent workspace
dam file list <agent> [<path>]         # List a workspace directory's immediate children
dam file list <agent> [<path>] -R      # List everything beneath it, recursively
dam file get <agent> <remote-path>     # Download a single file from the agent
dam file put <agent> <local> <remote>  # Upload a single file to the agent
```

**Import** bundles local paths into a gzipped tar and uploads them. Each path is merged into `work/<basename>` on the agent: matching files are overwritten and files already there that aren't in the bundle are kept. A bundled file that would land where a directory exists refuses the whole import. Excluded by basename at every level: `node_modules`, `.venv`, `__pycache__`, `.DS_Store`. A symlink passed **as a `<path>` argument** is rejected and the import fails; symlinks found **inside** an imported directory are **skipped, not followed**. Use `-y, --yes` to skip the confirm (required on non-TTY).

**File list** shows a directory's immediate children; the path defaults to the workspace root. Files and directories are both listed, with a trailing `/` marking a directory. Pass `-R, --recursive` to walk the whole subtree instead — paths come back workspace-relative and sorted, with empty directories included. `--json` emits each entry as `{ path, type }`, the same either way.

**File get/put** operate on single files. `file get` writes to `basename(remote-path)` in the current directory by default; use `-o, --output <path>` to choose the local path, `--stdout` to stream to stdout instead of writing a file, and `--overwrite` to clobber an existing local file. If `-o` names an existing **directory**, the file lands inside it under its remote basename, and `--overwrite` is ignored with `--stdout`. `file put` takes `--overwrite` to clobber an existing remote file.

**There's no delete or move.** `dam file` can't delete, move or rename a file. Do that in the [File Manager](../core-concepts/file-manager.md#key-notes), or ask the agent. In a script, put the cleanup in the same prompt as the work, so it stays one run:

```bash
dam import <agent> report.pdf -y
dam run <agent> -p "Extract the text from /home/agent/work/report.pdf, then delete the file"
```

The agent deletes the file with its own tools, so a run that stops early can leave it behind. To sweep up leftovers, give a [schedule](../core-concepts/schedules.md) a cleanup task and a [Precheck](../core-concepts/schedules.md#prechecks) that lets it run only when there's something to delete:

```sh
find /home/agent/work -name '*.pdf' -mmin +1440 | grep .
```

It lists the PDFs older than a day, and the list is added to the prompt. When there are none it exits `1`, and the fire is skipped with no model call.

### Artifacts

Publish, read, share and delete [artifacts](../core-concepts/artifacts.md).

```bash
dam artifact list                                    # Your artifacts (--agent, --folder, --search to narrow)
dam artifact get <artifact-id>                       # An artifact's details
dam artifact download <artifact-id> -o report.pdf    # Save its file (--version <n> for an older one)
dam artifact create <file> --title "Weekly report" --agent <agent>   # Publish a file; it starts private
dam artifact update <artifact-id> [<file>]           # Publish a new version, or change its title, icon or folder
dam artifact delete <artifact-id>                    # Delete it: every version and its share link
dam artifact folder list                             # Your folders (also create, rename, delete)
dam artifact share <artifact-id>                     # Show who can open it
dam artifact share <artifact-id> --add ada@example.com   # Share it with a named person (repeatable)
dam artifact share <artifact-id> --remove ada@example.com   # Take someone off the list (repeatable)
dam artifact share <artifact-id> --private           # Make a public artifact private
dam artifact share <artifact-id> --public            # Let anyone with the link open it
```

`update` keeps the share link. A file of another kind is a new artifact, so publish it with `create`. `dam artifact data` reads and writes the page data of an interactive page. `create` and `share` take `--expires-in-hours <hours>` to delete the artifact for good that many hours from now; on `share`, `0` removes the date.

Adding a person makes the artifact restricted to its viewers. Only the web app's Share dialog turns a restricted artifact private or public again. On an interactive page you can only remove viewers here; add them, or make the page public, in the Share dialog. Only a person signed in with `dam auth login` adds and removes viewers: an API key, an agent's own included, can make an artifact private or public, and leaves a restricted one alone.

### Usage metrics

```bash
dam metrics <agent>                     # Token spend, runtime, and context usage
dam metrics <agent> --session <id>      # Narrow to one session
dam metrics <agent> --since 168 --json  # Last 7 days, machine-readable
```

- `--since <hours>` is the lookback window (max 720; defaults to all time), `--limit <n>` caps how many recent calls are included (default 100, max 1000).
- The report shows spend by model, by sub-agent and by session.

### Telemetry

```bash
dam telemetry <agent> --session <id>          # The turns a session ran, with the cost DAM measured
dam telemetry export <agent> --session <id>   # A session's logs as newline-delimited JSON (--signal spans for spans)
```

Both take `--since <hours>` for the lookback window. A turn's cost counts the agent's own calls, not its sub-agents'.

### Outages

```bash
dam outage list    # Model provider outages and your outage alerts, as the bell shows them
```

### Spend

```bash
dam spend status [<agent>]               # Today's measured spend and the daily limits that apply
dam spend daily [<agent>] --days 30      # Measured spend per UTC day (default 7 days)
dam spend limit set <agent> --usd 10     # A daily limit for one agent, in US dollars of paid API spend
dam spend limit set --me --usd 50        # One daily limit for all your agents together
dam spend limit clear <agent>            # Remove an agent's limit (--me: yours)
```

A limit can also sit on one connection: `--connection <id-or-name> --amount <n>`, for one agent or, with `--me`, all of them, in that connection's own unit. The Claude subscription and Bob count only in a connection limit. Days are UTC days. A sub-agent's spend also counts against its parent's limits, and `dam spend status <sub-agent>` shows those too.

### Terms of Use

```bash
dam terms show                          # Current terms text, version, and your acceptance state
dam terms status                        # Exits non-zero if unaccepted — usable as a CI gate
dam terms accept                        # Interactive on a TTY
dam terms accept --yes                  # Accept without the prompt (required on non-TTY)
dam terms accept --expect-version <v>   # Fail if the server's version differs from the one you reviewed
```

!!! tip "If a command fails with `Terms of Use acceptance required`"
    Run `dam terms accept`. The CLI prints this hint itself, and `--yes` clears the gate headlessly
    so CI never needs a browser. `--expect-version` is deliberately not called `--version`, which is
    reserved for the CLI's own version.

### Utility

```bash
dam ping             # Reach the configured server and check compatibility
dam version          # Print the local CLI version, the server's, and the latest on npm
dam update           # Update the CLI to the latest stable release (alias: dam upgrade)
dam --version        # Show CLI version
dam --help           # Show help
```

## Agent Addressing

Agents can be referenced by **name** (case-sensitive, exact match) or by **ID** — `agent-` followed by a fixed-length hex string. A `agent-` prefix alone doesn't make something an ID, so `agent-2` is a perfectly good *name*; a name is refused only when it would be mistaken for an ID outright. If a name matches multiple agents, the CLI exits with an error.

## Compatibility

The CLI probes the server's version before each networked command, and there are three outcomes:

- **Current enough** — nothing to see.
- **Behind the server, but at or above its advertised minimum** — a warning on stderr, and the command proceeds.
- **Below the minimum** — networked commands hard-fail with an upgrade prompt. Informational commands still run: `dam version` reports the same verdict but always exits 0, so you can diagnose the mismatch.

If the server advertises no minimum, the hard-fail never triggers. Run `dam update` (or `npm install -g @dam-agents/cli@latest`) to update.
