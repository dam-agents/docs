# Sub-agents

A **sub-agent** is an agent made under another agent, its **parent**, to hand work to. It's an
ordinary agent in a sandbox of its own: it has its own chat, sessions, files and settings, and it
stays until someone deletes it. Its parent never changes. Sub-agents are one level deep: a sub-agent
makes none of its own.

## When an agent uses one

Most harnesses have their own built-in helpers, which work inside the agent's own sandbox. A
sub-agent is for work that needs something only a separate agent gives:

- a different harness
- its own setup
- isolation from the agent's own workspace

The agent decides which to use. If you specifically want a separate agent, say so and say why.

## How one is made

A new agent can't make sub-agents. To let it, open the agent's **Connections** page, click
**Change** on its DAM connection, and turn on **Create and delete sub-agents** under **On itself** in
**Platform access**. From then on the agent makes, renames and deletes its own sub-agents with the
`dam` CLI, and never any other agent.

The switches under **On its sub-agents** say what it may do with them. They're on by default, and
greyed out while **Create and delete sub-agents** is off:

| Switch | What the parent may do |
|--------|------------------------|
| **Talk to them and run work in them** | Send them prompts and read their answers |
| **Read and write their files** | Read, upload and change the files on their machines |
| **Open a terminal in them** | Work inside their machines |
| **Start, stop and restart them** | Put them to sleep, wake them and restart them |
| **Manage their schedules** | Make, change and delete their schedules |
| **Pass its connections on to them** | Give them connections it holds, and take them back |
| **Copy its network rules to them** | Copy its network rules for a host to them |
| **Set their spend limits** | Set, change and clear their daily spend limits |

You, and anyone who edits the parent, can make a sub-agent too, with
`dam agent create <name> --parent <agent>` (see the [CLI reference](../reference/cli.md)). An editor
of the parent is an editor of its sub-agents.

## Where you see them

- **In the left nav**, a sub-agent sits under its parent. Open it like any other agent to read its
  chat and sessions, or to change its settings.
- **In the chat**, when the parent makes a sub-agent or hands it work, its reply can carry the
  sub-agent as a card with its name, avatar and state, marked **Sub-agent**. Click the card to open
  the sub-agent's chat, on the session the work ran in when the card names one.
- **In its sessions**, a prompt the parent sent names the parent as the sender, or reads
  **An agent** when you don't see the parent.
- **On its General page**, a note names the parent and what the parent may do with it.

A parent can use everything its sub-agents reach, their connections and network rules included,
and so can anyone who can steer the parent. The **General**, **Connections** and **Network access**
pages of a parent and of each sub-agent say so.

## Stopping and deleting

A parent can put its sub-agent to sleep, wake it and restart it. If you disable a sub-agent, its
parent can't enable it again: only a person can.

Deleting an agent deletes its sub-agents too. The confirmation names them before you go ahead, and
so does `dam agent delete`.

## What a sub-agent can use

A new sub-agent holds a copy of a few things from its parent, taken when it is made. A later change
to the parent doesn't reach it. The **Providers** and **Network access** pages of a parent and of
each sub-agent say so.

- **Model provider**: one of the parent's providers that runs its harness and model. It runs on the
  parent's harness unless the parent picks another. A parent with no provider makes sub-agents with
  none.
- **Connections**: the DAM connection, as itself, when the parent holds it, and nothing else. The
  parent can pass on connections it holds, never more, and take any of them back. Only you grant it
  a connection its parent doesn't hold. When you remove a connection or a provider from a parent,
  the confirmation names the sub-agents that hold it too and offers to remove it from them as well.
- **Network access**: it starts with no [network rules](network-access.md) of its own, and with its
  parent's web search control. The parent can copy its own rules for one host to it, and writes no
  other rule for it.
- **Tool approval**: its parent's setting, copied when it was made.
- **Spend**: a sub-agent's model calls count toward its parent's spend limits, and the parent's
  **Usage** page includes them. A sub-agent can also have a daily limit of its own, which its parent
  can set no higher than its own.
