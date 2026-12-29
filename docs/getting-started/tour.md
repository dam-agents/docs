# DAM new user tour

Welcome to DAM. This tour gives you a quick look at what you can do with DAM and how the pieces fit
together. We'll start with Dammy, then Home, then explore agents and knowledge bases.

## Meet Dammy, your first agent

The first time you sign in, a short welcome opens first: what DAM is, and that it's free to use with
CurveBender, IBM-hosted open-source models, with no API key needed. **Let’s go!** closes it, and you
land in a chat with **Dammy**, the personal agent everyone gets. It greets you by name and offers a few ideas to try: an **Artifact**, a **Schedule**, a **Knowledge base**,
a **Skill**, and a question about DAM. Clicking an idea only fills in the message box, so nothing runs
until you send it.

Dammy learns how you work, one task at a time. Tell it what you do and what you'd like taken off your
plate, and it gets you to a first result: a deck made your way, a report that arrives every morning, or
notes on your project you can ask questions about.

Dammy is an ordinary agent. It's in your agent list, and you can rename it, connect services to it, or
give it schedules like any other. Once you've used it, signing in takes you to Home.

Dammy also holds your **DAM** connection, so it can use DAM as you: ask it to create an agent, set up a
schedule, or find out why another of your agents failed. Because it acts as you, Dammy can't have
Agent Editors. Anyone in a Slack channel you add it to can act as you on DAM too.

When something goes wrong on one of your agents (a reply that ends in an error, an agent that crashed,
a schedule run that failed or was missed), **Ask Dammy** shows beside it. It opens a new chat with
Dammy with the failure already written in the message box, and nothing is sent until you send it.

## Start on the home page

**Home** shows your agents, with their memory and storage under **Agents** and **API spend** at a
glance (DAM's estimate of your agents' model calls on paid API keys, at provider prices; DAM doesn't
charge it), and a banner whenever an approval is waiting on you; the banner opens **Notifications**
(the bell icon) — see [where approvals appear](../core-concepts/network-access.md#where-approvals-appear).
Your recent sessions, newest first, collect under **Sessions** in the left sidebar.

The real map, though, is the **left sidebar** — it's the whole platform, top to bottom. Under the items
below it lists your **Agents** and your **Sessions**. Click an agent to see only that agent and its
sessions (an agent with sub-agents keeps them listed under it, and a sub-agent keeps its parent and the
rest of its family); **All agents** takes you back. Pin a session from its menu to keep it under **Pinned**, above
the rest. Each agent's **⋮** menu lets you rename it, open **Agent settings**, add editors, add
it to a Slack channel, or delete it.

<figure class="tour-shot" markdown>
![The DAM Home page: an approvals banner, compute and spend cards, and the list of agents](../assets/tour-home.png)
<figcaption>The Home page. The left sidebar is the whole platform — see what each item is below.</figcaption>
</figure>

<div class="rows" markdown>

- **Home** <span>Where you are — your agents, their memory, storage and spend, and where you create a new one. Where this tour starts.</span>
- **Artifacts** <span>The kept, shareable outputs your agents publish — reports, dashboards, reviews.</span>
- **Starter kits** <span>Ready-made agent configurations — a code reviewer, a knowledge base, a personal assistant.</span>
- **Help** <span>A menu that opens **Documentation**: this site, in a new tab — the same pages you're reading now.</span>
- **Settings** <span>Providers, connections, and account-wide configuration your agents draw on.</span>

</div>

One idea to hold onto: everything an agent is made of — connections, skills, schedules, channels,
files, artifacts — is a **reusable building block** you assemble, not something each team rebuilds. Both
features below are built from the same pieces.

<div class="grid cards" markdown>

- :material-robot-outline: **Agents**

    ---

    An AI harness in its own sandbox — reads and writes code, runs commands, acts on your services. The core of DAM.

- :material-book-open-variant: **Knowledge bases**

    ---

    An agent that holds what your team knows and answers from it, with citations back to the source.

</div>

---

## 1. Agents

An **agent** is what you'll use most, and it's where every building block shows up. Let's create
one and then walk through the pieces it's made of.

### Create it

On **Home**, click **Create agent**. (A [starter kit](#2-starter-kits) is the other route — it sets
most things up for you. Take the long way once, to see what the pieces are.)

The agent is created straight away, and you land in its chat:

- **Provider** — on the IBM hosted deployment there's nothing to connect: an agent with no provider of
  its own runs on CurveBender, IBM-hosted open-source models. Self-hosting without a shared provider?
  The chat asks you to **Connect an LLM provider**.
- **Harness and model** — the picker under the message box shows what the chat runs on. Pick a
  harness, such as **Claude**, **Codex**, **Pi** or **Bob**, and a model. Choose **Claude** to follow
  along.
- **Everything else** — connections, channels, skills, schedules — is added afterwards from
  **Agent settings**, or for skills, schedules and connections straight from the **+** in the message
  box. More on those below.

Network access isn't a step here — a new agent starts on **Trusted defaults**, the right choice for most
agents, and you tune it afterwards.

What you got is more than a chat box: an
**isolated Linux sandbox** with a persistent `~/work` workspace, its own credential boundary, and its own
network rules — and it's **long-running**, so it keeps working after you close your laptop, sleeps when
idle to save compute, and wakes when there's work to do.

→ [Agents](../core-concepts/agents.md) — lifecycle, hibernation, compute budget, and harnesses.

### What makes up an agent

An agent is assembled from a handful of reusable pieces. Each one below is *what it is* and *how
it works*. Nothing to set up here — the goal is to understand what each feature is for.

#### Sessions — how you work with it

A **session** is one working thread with the agent: you send a message, it works, you reply. The
thread survives restarts and hibernation, so you can close the tab and resume days later, and
`dam chat` continues the same session from your own terminal. Run several at once and resume any
from the sidebar.

→ [Sessions](../core-concepts/sessions.md)

#### Connections — how it reaches your services

On its own, an agent can only talk to the model — it can't touch your systems. A **connection** grants
it scoped access to one external service. DAM offers a catalogue of connection types — **GitHub** and
**GitHub Enterprise** for repos, plus issue trackers, messaging, and more — and for GitHub you
authenticate by OAuth sign-in or a fine-grained personal access token scoped to just the repos you
choose.

The important part is what the agent *never* gets: the credential lives in a hardened gateway that
injects it onto outbound requests, so the raw token never enters the agent's sandbox. Connecting a service and
*granting* it to an agent are two steps — a connection exists once, then you hand it to each agent that
should use it.

→ [Connections](../core-concepts/connections.md)

#### Network & approvals — the boundary around it

Every agent runs inside a network boundary, and you pick how tight it is. **Strict default-deny** allows only what
you've explicitly permitted; **Trusted defaults** (where new agents start) allows a sensible baseline
and holds anything else for review; **Allow everything** opens egress fully. Whenever an agent on
Trusted defaults reaches for something outside its allowlist, that request waits for you in
**Notifications** (the bell icon) — you approve or deny it, just this once or as a standing rule. So an agent can reach the services it
needs, but can't quietly phone home somewhere you didn't intend.

→ [Network & approvals](../core-concepts/network-access.md)

#### Skills — how you teach it your way of working

A **skill** is a folder of packaged instructions for one task — how your team reviews code, files an
issue, drafts a PRD. Once installed, a skill is reusable across sessions and agents, so a practice you
capture once doesn't have to be re-explained. You add skills two ways: point the agent at a **skill
source** (a GitHub repo of skills you toggle on and off) or upload your own Markdown from the **Skills**
panel. Skills are how you give an agent your team's standards, so it applies the same bar every time.

→ [Skills](../core-concepts/skills.md)

#### Schedules — how it runs without you

A **schedule** wakes the agent on a cadence and hands it a task, with no one driving. You set a
cadence — Daily, Hourly, every N minutes, or a custom rule — a timezone, and the prompt to run. This is
the long-running payoff: an agent can run unattended around the clock. A scheduled fire even wakes a
hibernated agent and lets it hibernate again afterward, so it only spends compute when there's actually
work.

→ [Schedules](../core-concepts/schedules.md)

#### Channels — how your team reaches it

A **channel** binds the agent to a place your team already talks — **Slack**. Bound to a
Slack channel, the agent answers when mentioned; in a DM it treats every message as a prompt. Setup is a
one-time bind (invite the bot, run **`/dam bind`**, authenticate,
pick the agent), and from then on anyone in the channel can work with it without opening DAM.

→ [Slack](../integrations/slack.md)

#### Files & artifacts — what it keeps

The agent's workspace at `~/work` is **persistent** — files and memory carry across sessions and survive
hibernation, and you can browse, edit, and upload through the **File Manager**. When the agent produces
something worth keeping — a report, a dashboard, a review — it can publish it as an **artifact**: a kept
result with a stable link you can share, even with people outside DAM.

→ [File manager](../core-concepts/file-manager.md) · [Artifacts](../core-concepts/artifacts.md)

---

## 2. Starter kits

Everything above was a choice you made yourself. A **starter kit** makes most of those choices for you:
it's a ready-made agent configuration — a harness, skills, schedules, connections and channels bundled
together — that you create an agent from in one step.

**Starter kits** in the sidebar lists what your install offers on two tabs: **DAM team**, and
**Community** for kits other users publish, each card naming its author. Each tab groups its kits under
**Software**, **Knowledge**, **Productivity**, **Research** and **Other**. Open one to see exactly what it brings before you
commit — which connections it needs, which schedules it will register, what it seeds your workspace
with — then **Use this starter kit**.

What you get is an ordinary agent. The difference is the start: instead of an empty chat, the kit opens
a **first session** where the agent asks you for the handful of things only you can supply — which
repository to review, who it's assisting — and does the rest itself. An **Onboarding** badge tracks
what's left, and any schedules the kit registered are held until the agent
says setup is done.

The knowledge bases in the next section are two of these kits. So is a code reviewer that reviews every
pull request in a repository, and a personal assistant that keeps one person's task list and briefs them
each morning.

→ [Starter kits](../core-concepts/agents.md#starter-kits)

---

## 3. Knowledge bases

A **knowledge base** is an agent whose job is to hold what you or your team knows and answer from it —
with **citations back to the source**. You feed it sources; it organizes what it learns and keeps it.

Picture a **project brain** fed your architecture docs, key repos, and constraints. Ask it "why did we
choose this queue?" and it answers from the material with links to where the answer came from — instead
of digging through Slack scroll-back. Your other agents can read from it too, so they start from what
the team already knows. The same shape covers a personal brain, a shared project base, or a team's
memory.

You create one from the **Knowledge** shelf on **Starter kits** — **LLM Wiki** for a structured knowledge base
with a knowledge graph, **Plain Wiki** for plain markdown notes you could read straight out of the
workspace.

<figure class="tour-shot" markdown>
![The Knowledge shelf on Starter kits, with LLM Wiki, Plain Wiki and other knowledge kits](../assets/tour-knowledge-kits.png)
<figcaption>The Knowledge shelf on Starter kits, where every knowledge base starts.</figcaption>
</figure>

→ [Building knowledge bases](../guides/building-knowledge-bases.md)
