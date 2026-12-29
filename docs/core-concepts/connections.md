# Connections

Connect your accounts so your agent can act on your behalf — without ever seeing your tokens.

## Providers, Connections & API Keys

<figure class="tour-shot" markdown>
![Settings → Providers: the default model for new agents, then CurveBender, IBM ETE LiteLLM Proxy, Bob Shell, AWS Bedrock, Anthropic and OpenAI](../assets/settings-providers.png)
<figcaption>**Settings → Providers**.</figcaption>
</figure>


Three of the tabs in DAM **Settings** are easy to confuse. They do different things:

| Tab | What it's for | Example |
|-----|---------------|---------|
| **Providers** | The **model** that powers an agent. Every agent needs one. | IBM ETE LiteLLM Proxy and CurveBender on the IBM hosted deployment (CurveBender's models are currently only approved for [restricted use cases](https://cb-docs-curvebender.apps.fmaas-backend.fmaas.res.ibm.com/ai-platform-incubation/cb_docs/getting-started/model-usage-guidance/){:target="_blank"}, an IBM-internal page for IBMers); Anthropic, OpenAI, AWS Bedrock, Bob Shell |
| **Connections** | Credentials and tools that let the agent **act on external services** on your behalf. | GitHub, a custom-header API, an MCP server |
| **API keys** | Tokens that let **you or your automation** drive the DAM platform itself via the API/CLI. | A scoped key for a CI pipeline |

(Settings also has **Account**, **Appearance**, **Profiles**, **Usage** and **Schedules** tabs, plus **About DAM**.)

The rest of this page covers **Connections**. Providers live on the **Providers** tab, where you can also update or remove a saved key. At the top of that tab, **Default for new agents** sets what a new agent starts on, and each agent's own **Providers** page changes its default (see [Create your LiteLLM key](../reference/litellm-key.md)). **AWS Bedrock** is for Claude Code and Pi agents: it takes a Bedrock API key and the region its models are served from, and the model is optional. API keys are covered in [the CLI reference](../reference/cli.md).

## How It Works

<figure class="tour-shot" markdown>
![An agent's Connections section listing GitHub, the DAM connection, a Slack account and an MCP server](../assets/agent-connections.png)
<figcaption>The connections one agent holds.</figcaption>
</figure>


Connection credentials (OAuth tokens and API keys) are stored outside your agent and injected onto outbound requests by a paired gateway that sits between the agent and the internet. The agent never holds the raw token — even if compromised, it can't leak your keys.

Every credential your agent uses on the wire — provider API keys, GitHub tokens, custom headers — is a Connection.

## OAuth Connections

OAuth connections refresh their own access tokens, so the tokens never need rotating by hand. A
client secret you supplied yourself is the one part that stays yours to replace — see
[Managing Connections](#managing-connections).

### GitHub

<figure class="tour-shot" markdown>
![The Connection catalog, with GitHub, GitHub Enterprise and other services on the Services tab](../assets/connections-catalogue.png)
<figcaption>The Connection catalog, opened from Settings → Connections.</figcaption>
</figure>


DAM integrates with GitHub.com and with any GitHub Enterprise host you supply, and there are three ways
to connect either one:

1. Go to **Settings → Connections** and click **Add connection** to open the **Connection catalog**
2. On the **Services** tab, click **New** on the **GitHub** card (or **GitHub Enterprise**). One pane —
   **Connect GitHub** (or **Connect GitHub Enterprise**) — offers all three methods together; pick one and its fields appear below it
3. Fill them in and submit: **Continue to GitHub** hands off to GitHub's own sign-in, while **Connect**
   (for a token) and **Connect app** save without leaving DAM

| Method | What you supply | Reach for it when |
|--------|-----------------|-------------------|
| **Authorize with GitHub** (**Authorize with GitHub Enterprise** on the Enterprise card) | Nothing — unless your operator hasn't registered an OAuth app for everyone, in which case a client id and secret of your own | You want the quickest route, and the agent acting as you |
| **Connect with a personal access token** | A fine-grained token you create on GitHub | You want to scope access to just the repos you choose — the simplest route to private repos |
| **Connect your GitHub App** | An app id, installation id, and the app's private key | You'd rather agents act as a bot your organization owns |

A **GitHub Enterprise** connection asks for the hostname as well, whichever method you pick.

#### Authorizing is only half of the OAuth route

Signing in confirms who you are — on its own it doesn't grant access to your repositories, which is why
the form tells you to sign in with GitHub, then install the DAM app on each account whose repositories
agents need. Installing it is where you choose which of an organization's repositories DAM may read and
write. Once you're signed in, the sign-in's card shows which accounts the app is installed on: **Install
the app** while it's installed nowhere yet, and **Install on another account** at the end of the list of
accounts. That's done once per organization, and if you don't own the org an owner has to approve or
complete it.

!!! note "No install button?"
    It takes three things. The sign-in has to be **active** — one still waiting on authorization
    offers **Sign in** on its card instead. Your operator has to have registered DAM as a GitHub
    *App* rather than a plain OAuth app. And it has to be *that* app you authorized through: supply an
    OAuth client id of your own and there's nothing for DAM to offer, because it doesn't know your app.
    Where there's no install to do, use a **personal access token** or **your own GitHub App** for
    private repos instead.

#### Choosing what an agent reaches

You add a GitHub sign-in or app installation to an agent itself, and choose what that agent reaches
through it as you add it. Each agent gets its own reach, so two agents can hold the same sign-in with
different repositories. The choice is **What &lt;agent&gt; reaches on GitHub**:

- **Choose account, repositories and permissions** (for an app installation, **Choose repositories and
  permissions**) narrows it. This is the default.
- **Full access** reaches everything the sign-in or installation can.

Then click **Add to agent**. Sign in from an agent's own page and DAM asks at once, for that agent.
Sign in from **Settings → Connections** and DAM only tells you the sign-in is there, so you add it to
an agent from the agent's **Connections**. **Change** on the sign-in's row there opens the same choice
again.

Once that's in place, your agent can clone private repos, push branches, create PRs, and use the `gh` CLI with no login of its own.

#### Connecting your own GitHub App

Pick **Connect your GitHub App** when you'd rather agents act as a bot your organization owns than as
you. Create the app on GitHub under **Settings → Developer settings → GitHub Apps**, grant it the
repository permissions your agents need, and install it on your organization. DAM only ever mints tokens
from the app's private key, so leave the app's **Callback URL** empty and leave its webhook inactive.

Then give DAM the app's **App ID**, **Installation ID**, and **Private key (PEM)** — the whole file
including the BEGIN/END lines, or its base64 encoding. The key is verified by minting an installation
token before anything is stored, so a wrong one is refused rather than saved.

When you add the installation to an agent, DAM reads what the installation actually holds, and you
choose the repositories and permissions that agent gets from it. A permission can't be set higher than
the installation holds it, so this only ever narrows. Reaching everything is a separate **Full
access** choice, never what you get by ticking nothing.

Afterwards, **Update private key** in the installation's **⋯** menu rotates the key.

When you sign in with **GitHub.com**, commits the agent makes are attributed to that account — DAM writes your GitHub display name and email into the agent's git config (`user.name` / `user.email`). If your GitHub profile email is private, a `users.noreply.github.com` address is used instead, so your primary email never lands in commit history. Other GitHub connection types, including GitHub Enterprise, don't set this — configure git yourself there.

That write is a convenience, not a guarantee: if GitHub doesn't answer when the connection is made, the
connection still succeeds and the git config is simply left alone. If commits come out attributed to the
agent's default identity rather than yours, set `user.name` and `user.email` in the agent yourself.

#### Two GitHub accounts on one agent

An agent can hold more than one GitHub connection to the same host — say your own sign-in and a bot's
GitHub App. With two or more, `gh` is set up with every one of them as a separate account, and the agent
can move between them with `gh auth switch`. It acts as the one added to it first unless you pick another:
the agent's own **Connections** panel shows which account it acts as on that host, with an
**Act as &lt;name&gt; by default** button for each of the others.

Only the default account's identity goes into the agent's git config, so with two GitHub.com sign-ins,
commits are attributed to whichever one the agent acts as by default.

## API Key Connections

For services that use a static API key rather than OAuth, connect a prebuilt template:

1. Go to **Settings → Connections** → **Add connection** to open the **Connection catalog**, then on the **Services** tab pick the service (e.g. **Modal**)
2. Fill in the fields the service asks for — the key, plus anything else on the form (Modal also wants its **Token ID**) — and click **Create**

Model providers aren't here — they live on the **Providers** tab (see above).

### Slack

A **Slack Account** card in the catalogue's **Services** tab connects your own Slack account, so the agent can
search and read Slack as you, and post and react as you where you allow it. It's backed by Slack's own
MCP server, so it arrives as a set of tools the agent calls.

!!! note "This is not how you connect a channel"
    Connecting Slack here lets an agent *act in* Slack under **your** account. Letting a Slack channel
    *talk to* an agent is a different thing entirely — that's a binding, and it's covered in
    [Slack](../integrations/slack.md). You can have either without the other.

Because it reads as you, this is the way to have an agent **follow channels for context** — any channel
you can see, with no binding and without inviting the DAM bot. Point one agent at as many channels as you
like: the connection is granted per **agent**, so more channels needs no more setup, and a second agent
is for separate knowledge or separate credentials rather than for separate channels.

!!! note "Read only until you let it post"
    An agent you grant a Slack Account starts **read only**: it can search and read, and every tool
    that posts, reacts or edits is blocked. To let one agent post, open its **Tool access** for the
    connection (see [Tool access per agent](#tool-access-per-agent)) and pick **Ask before changes** —
    each post then waits for your approval, shown as the message itself under a title that says where it
    goes, with **Allow once** and **Deny** — or **Allow everything**. It's set per agent, so another agent you grant the
    same connection starts read only again.

Unless your operator registered a Slack app for everyone, you supply an OAuth client id and secret from
your own app. Enable the user-token scopes the tools need **before** authorizing: a scope you miss shows
up later as a Slack call that fails, not as an error when you connect.

!!! note "The workspace has to have the app installed"
    You're signing in through a Slack app — the shared DAM one where your operator registered it,
    otherwise your own — so the workspace you sign in to has to have that app installed. On the shared
    app that's the same install a channel binding needs, and not every workspace has it: see
    [Is DAM in your Slack workspace?](../integrations/slack.md#is-dam-in-your-slack-workspace).

### DAM

The **DAM** card in the catalogue's **Services** tab is DAM's own connection. Every agent you create
holds it, and uses DAM through the `dam` command line, already signed in. The agent acts **as
itself**, with an API key of its own: it works on itself and on its sub-agents, never on the rest of
your account. There's nothing to fill in: DAM makes the keys itself, and you'll see them under
**Settings** › **API keys**. Deleting the connection revokes them.

You choose what the agent may do. In the agent's **Connections**, the DAM row reads **Acts as itself
on DAM**, and **Change** opens **Platform access**: switches **On itself**, such as **Manage its
schedules** and **Make and share artifacts**, and **On its sub-agents**. Reading is always on. A new
agent starts with **Create and delete sub-agents** off, and the sub-agent switches stay greyed out
until you turn it on. When the agent tries something a switch leaves off, DAM refuses it and names
the switch, so the agent can ask you for it. From the CLI, `dam connection scope <connection> --agent
<agent>` with `--switch-on` or `--switch-off` changes them.

!!! warning "An agent that acts as you"
    [Dammy](../getting-started/tour.md#meet-dammy-your-first-agent) acts **as you** on DAM instead,
    so it can create and change your agents, schedules and connections; its row reads **Acts as you
    on DAM**. Whoever can steer such an agent, such as anyone in a Slack channel it's bound to, can
    ask it to do anything you could do in DAM. So it can't have Agent Editors, and DAM reminds you
    where you bind it to a chat. From the CLI, `--as-owner` on `dam connection scope` makes another
    agent act as you, and `--as-itself` turns it back.

### Kubernetes / OpenShift

Connect a cluster with its **API server URL** and a service-account token (plus the **Cluster CA
certificate**, if its endpoint isn't publicly trusted). Your agent gets a working `kubectl` —
the token itself never reaches the agent, so it can't leak from there. Connect several clusters and
they compose.

### Object Storage

An **Object Storage** card on the **Services** tab connects any S3-compatible bucket store with an HMAC key
pair: give it the **Endpoint URL** (an `https://` address, host only), the **Access key ID** and
**Secret access key**, and optionally a **Signing region** and a **Bucket** to confine it to one bucket.
DAM checks the keys against the endpoint before saving, and **Update keys** in the connection's **⋯**
menu later replaces both at once. The agent never holds them: the gateway signs the agent's requests to
that endpoint on the way out, and the agent gets an AWS profile already pointed at it. With two or more
Object Storage connections, the agent's **Connections** panel shows which one it uses by default, with a
**Use &lt;name&gt; by default** button for each of the others, and the agent can name another with
`--profile`.

!!! warning "Use read-only keys for read-only access"
    The agent can do anything the keys allow. To keep an agent to reading, give it keys that can only
    read.

For a service without a prebuilt template, use the **Custom headers** tab → **New** to inject any header (e.g. `Authorization: Bearer …`) on requests to a host you specify, when the request carries the placeholder the connection's environment variable holds. See [Calling an External Service](../guides/external.md).

## MCP Servers

Connect an external MCP server to give your agent **additional tools** beyond the built-in ones. Once a server is connected and granted to an agent, its tools are exposed to the agent automatically — no per-session setup.

In the **Connection catalog** (**Settings → Connections → Add connection**), open the **MCP servers** tab
and click **New**, then give the server a name and its URL (e.g.
`https://mcp.acme.internal/sse`). DAM checks the URL and works out whether it needs OAuth — if it
does, the button becomes **Create + Authorize** and walks you through the server's sign-in. An
**Advanced configuration** section lets you pin your own OAuth client or a header credential instead.

The same tab has a built-in **Figma** card: give the connection a name and click **Continue to Figma** to
sign in. There's no URL to enter. Agents then read designs through Figma's own MCP server.

For an MCP server that runs on your own machine rather than at a public URL, run it as a
[satellite](satellites.md) instead: it connects out to DAM and then appears on this same tab.

### Tool access per agent

What an agent may do with an MCP connection's tools is set per agent. Each tool has one rule:
**Allow** sends the call, **Ask** holds it for your approval in
[Notifications](network-access.md#where-approvals-appear), and **Block** refuses it at once, with an error
the agent can read. Approving a call answers that call only: the agent's
[network rules](network-access.md#egress-rules) still apply to it, so a deny rule still refuses it. A new grant starts safe: tools that read are allowed and every other tool asks — on
a Slack Account, every other tool is blocked.

To change it, click **Tool access** on the connection's row in the agent's **Connections** settings, or
beside the agent's name in the list of agents inside the connection's row under **Settings →
Connections**. The dialog asks one choice: **Read only** (it reads, and every other tool is blocked),
**Ask before changes** (it reads freely and asks you before it posts or changes anything), **Allow
everything** (it never asks), or **Custom**, which lists the tools under **Reads** and **Posts or
changes** so you can give each one **Allow**, **Ask** or **Block**. The first three reset every tool. A
tool the server adds later counts as one that posts or changes. A change for one agent never reaches another, and only you, the connection's owner, can make
it. An MCP server you connected with no sign-in or credential has no tool access to set: every tool is
allowed.

From the CLI, `dam connection scope <connection> --agent <agent>` with `--read`, `--write` or `--tool`
sets one agent's access, and `dam connection tools` lists each tool with its rule. `dam connection scope
--mode` sets one mode for every agent that holds the connection, replacing their own access.

!!! info "Built-in vs. connected tools"
    Every agent already has built-in tools for its channels, and manages its own skills and schedules with the `dam` command line through the [DAM connection](#dam) — those need no setup and are noted on each feature's page. MCP server connections are how you add *more* tools on top of those.

## Managing Connections

- **View** — **Settings → Connections** lists everything you've connected, grouped by service. Each
  agent has its own **Connections** panel listing just what's been granted to it. Slack and GitHub.com
  connections also say whose account they act as — **Acts as** the person and workspace for Slack, the
  login for GitHub — once DAM has looked that up. On Settings → Connections, each row also says **Used by
  N agents** (click it to see their names) or **Not used by any agent**.
- **Remove from one agent** — in the **agent's own** Connections panel, a connection's **⋯** menu →
  **Remove from this agent** revokes it there and leaves it available elsewhere. That item is about the
  grant, so it only appears where there is one — you won't find it under Settings.
- **Delete everywhere** — **⋯** → **Delete this connection** removes it for every agent. DAM confirms first and lists the agents that will lose it.
  On a GitHub sign-in or app installation card the item reads **Delete this GitHub sign-in** or **Delete
  this GitHub App installation**, and it takes the sign-in or installation from every agent that holds it.
- **Per-user** — your connections are yours alone, never shared with teammates.
- **Granted per agent** — a connection you own reaches an agent only once you grant it there. Connect once under Settings, then grant it to each agent that should use it.
- **Two accounts of one service** — an agent can hold two connections to the same service as long as
  DAM can tell their requests apart, as it can for two GitHub accounts. Where it can't, the second one
  reads **Can't add** in the catalogue you open from that agent, and hovering it names the connection
  already signing in to that host: remove that one from the agent first. A connection you create from
  there that clashes this way is created but not added, and an agent that already holds such a pair
  warns about it in its **Connections** panel.
- **Rotating a key** — when an API-key or custom-header connection's value rotates upstream, update it in place rather than disconnecting and reconnecting: the connection's **⋯** menu → **Update credential**, or `dam connection update`. The connection keeps its name and all its agent grants, and nothing restarts.
- **Rotating an OAuth client secret** — an OAuth connection you created with **your own** client id and
  secret also offers a rotation item, labelled **Update client secret**, for when that secret changes at
  the provider. DAM tries to revive the connection with it immediately. A connection that authorized
  through the client secret your operator configured for everyone has no such item: there is no
  per-connection secret to replace, and rotating it is the operator's job.
- **Re-authenticating** — an OAuth connection whose credential stopped working shows **Expired**, with a
  one-click **Re-authenticate** button on the row. It re-runs login and consent and replaces only the
  tokens: the connection keeps its name and every agent grant. `dam connection reauth` does the same from
  the CLI. A connection still waiting on its first authorization reads **Authorizing…** instead of
  **Expired**, and offers **Authorize** in its **⋯** menu rather than a button on the row.
- **GitHub cards** — a GitHub sign-in shows its state on its card: **Expired** with **Sign in again**,
  or **Not finished** with **Sign in**. An app installation whose key no longer works offers **Add a new
  key**. When GitHub refuses one connection but its sign-in still works, that row reads **GitHub refused
  this access** and offers **Change**, to choose that agent's access again.
- **Which repair you get** — **Re-authenticate** is the OAuth repair; there is no login to re-run for a
  key, so an API-key or custom-header connection offers **Update credential** instead. In practice a
  plain API-key connection doesn't go stale on its own: DAM has no expiry to read for one, so it stays
  **active** and you replace its value when the service rejects it.

## Security

Tokens live in a separate gateway your agent cannot reach. Network policy enforces this boundary at the cluster level. See [Architecture](../reference/architecture.md) for the full model.
