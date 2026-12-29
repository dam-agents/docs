# Slack

Chat with your agent directly from Slack — in a channel, a group DM, or a 1:1 DM with the bot.

## Overview

Connecting a Slack conversation to an agent lets you:

- Talk to your agent from Slack instead of the DAM UI
- Let a whole channel work with one agent — and reach the same agent from several conversations
- Share screenshots, images, and files the agent can actually work with
- Get proactive posts — results after a scheduled run, alerts when a long task finishes
- Keep a persistent session per thread

!!! tip "Want it to read a channel, not answer in it?"
    Then you don't want a binding at all. The **Slack** connection
    ([Connections](../core-concepts/connections.md#slack)) signs your agent in as *you*, so it can read
    and search any channel you can see — no `/dam bind`, and no invite for the DAM bot. One agent covers
    as many channels as you point it at: the connection is granted per **agent**, not per channel, so
    reach for several agents when you want separate knowledge or separate credentials, not when you want
    more channels. An agent you give it to starts **read only**: it can post or react as you only
    where you allow that under the connection's **Tool access**. A tool you set to **Ask** waits for you
    on a card that names what it will do, such as a post and where it goes; answer it with
    **Allow once** or **Deny**.

    Binding is the other thing entirely: a channel that *talks to* the agent. You can have either
    without the other, or both.

## Is DAM in your Slack workspace?

To use DAM in a Slack workspace, the DAM Slack app must first be installed in that workspace. Not
every workspace has it installed.

On your own deployment, you create and install the Slack app yourself; see
[Slack integration](https://github.com/dam-agents/dam/blob/main/docs/configuration.md#slack-integration){:target="_blank"}
in the deployment docs. The steps below
are for the IBM hosted deployment.

**How to tell if DAM is installed:**

- You can invite the **DAM** app to a channel.
- The `/dam` command is available in your workspace.

If neither is available, you'll need to request an installation.

**How to request installation:**

1. Go to [#dam-community](https://ibm.enterprise.slack.com/archives/C0B3F03NB24){:target="_blank"}.
2. Open the **Workflows** tab at the top of the channel and select the **Slack request** workflow.
3. Submit the request. The DAM team will follow up with a one-time installation link to add DAM to
   your workspace.

Once installed, you'll be able to invite DAM to channels and use the `/dam` command in that workspace.

!!! note
    Installing the DAM app in a workspace is separate from setting up a Slack connection. A Slack
    connection authenticates an agent as your own Slack account, allowing it to read wherever you
    have access, and to post as you only where you allow it. See [Connections](../core-concepts/connections.md#slack).

## Who can drive the agent

**The binding is the authorization.** Anyone Slack admits to the conversation can drive the agent,
and every turn runs under the **agent's own** credentials and connections — never the sender's.
There is no per-person mode, no login needed to talk to the agent, and no allow-list.

!!! warning "What a binding delegates"
    Connecting a conversation lends the agent to everyone in it. A colleague who pushes to GitHub
    through the agent does so with the **agent's** token, attributed to the agent — not to
    themselves. Bind only where you're comfortable with that, and manage access the way you'd
    manage any Slack membership: channel membership is the gate.

The **binding owner's** Terms of Use acceptance gates every turn — the terms bind the party whose
credentials run the work, not whoever typed.

Turns are attributed in the security log by Slack user id. In channels and group DMs the agent sees
each message labelled with the sender's Slack mention, so a busy multi-speaker channel stays
readable and attributable — a 1:1 DM isn't labelled, since there's only one human in the room.

!!! warning "Channels bound for named people only are gone"
    Earlier versions let you bind a channel for named people only. That mode was removed, and those
    bindings were **deleted** on upgrade rather than widened to the whole channel — that's a decision
    only you can make. If a channel went quiet after the upgrade, run `/dam bind` again to reconnect
    it.

## Connect a channel (`/dam bind`)

A conversation does nothing until it's **bound** to an agent. The quickest path is from inside Slack:

1. Invite the **DAM** bot to the channel.
2. Send **`/dam bind`**.
3. Follow the link to authenticate, then pick one of **your own** agents from the picker.
4. In a channel, choose how the agent works there: **Anyone can chat with it**, or **It only posts here**
   (see [post-only channels](#post-only-channels)).
5. You're done — `@mention` the agent and it answers in a thread.

When an agent joins a channel, the channel gets a notice naming who connected it and the exact mention
that reaches it: the bot alone where it's the [default agent](#several-agents-in-one-conversation), or
the bot followed by the agent's name where another agent is the default, which the notice names too.

!!! warning "Binding lends the agent to the whole conversation"
    Everyone Slack admits to the conversation drives the agent under its own credentials. Slack
    tells you as much before you confirm.

The same command binds a group DM or a 1:1 DM with the bot; see
[how the agent is triggered](#how-the-agent-is-triggered) for what each surface needs. A group DM has to
include the bot from the start — Slack doesn't let an app join one later — so binding a group DM the bot
isn't in is refused. Start a new group DM that includes the **DAM** app, or move the conversation to a
private channel and invite the bot there.

| Command | What it does |
|---------|--------------|
| `/dam bind` | Connect one of your agents to this conversation |
| `/dam who` | List the agents connected here, the default first: who owns each, what it's for, what it reads, and how to reach it — only you see it |
| `/dam unbind [agent]` | Release a binding — allowed for whoever bound it, or the agent's owner |
| `/dam default [agent]` | Make an agent the one that unnamed mentions reach — the agent's owner only |
| `/dam ambient [agent] on\|off` | Turn ambient mode on or off for one agent |
| `/dam ambient [agent]` | Report whether ambient mode is currently on |
| `/dam history [agent] on\|off` | Let one agent read this conversation's older messages and threads, or stop it |
| `/dam history [agent]` | Report whether channel history is on |
| `/dam whisper [agent] "message"` | Ask an agent something privately, in a thread of your DM with the bot |
| `/dam whisper [agent]` | Open a private conversation with an agent in your DM with the bot |
| `/dam whisper [agent] on\|off` | Turn whispers to one of your agents on or off — the agent's owner only |
| `/dam ignore [message link]` | Stop the agents here from answering one app's or webhook's posts; on its own, list the apps ignored |
| `/dam unignore <app>` | Let an ignored app's posts reach the agents here again |
| `/dam delete <message link> [reason]` | Remove one of your agent's posts — the agent's owner only |

The agent name is needed only where more than one is connected in the conversation. A bare `/dam`
opens a private menu of the agents here, with buttons for what you're allowed to do with each.
Commands run only as `/dam …`: a mention that reads like a command still goes to the agent as a
message, and you get a private tip naming the `/dam` form.

!!! note "When `/dam login` is required"
    Talking to the agent never needs a linked account, and neither does a whisper. Linking authorizes
    the *management* commands — `/dam unbind`, `/dam ambient on|off`, `/dam history on|off`, `/dam default <agent>`,
    `/dam whisper <agent> on|off`, `/dam ignore`, `/dam unignore`, and `/dam delete` — and, for an agent's owner, it's also what lets the agent
    [post beyond its own conversations](#what-else-to-expect). `/dam bind` links you automatically,
    so if that's how you connected the conversation you're already set. Connecting a channel from the
    DAM UI or the CLI needs your Slack account linked already, and you and the bot both have to be in
    the channel. Reading the
    current state with a bare `/dam ambient`, `/dam default` or `/dam ignore` never needs a link.
    `/dam logout` unlinks.

!!! info "Bindings are many-to-many"
    One agent can be connected to **several conversations at once** — channels, group DMs, and DMs in
    any mix — so the same workspace, memory, and skills are reachable from all of them without
    duplicating the agent. And a **conversation can hold several agents**: running `/dam bind` where
    one is already connected *adds* to it rather than replacing it, and Slack tells you who's already
    there before you confirm. See [Several agents in one conversation](#several-agents-in-one-conversation).

    A bind is never refused because the conversation already has an agent — only because it already
    has **that same agent**.

    Conversations never bleed into each other: threads and sessions belong to the conversation they
    happened in, so a reply can't surface in another one. `/dam unbind` releases only the
    conversation you run it in, leaving the agent's other bindings alone. The agent's threads there
    stop reaching it too: a reply in one of them no longer starts a turn.

    A binding is fixed to its conversation — nothing moves one. To reach the same agent from
    somewhere else, bind that conversation too (and unbind this one if you no longer want it).

## How the agent is triggered

| Surface | What triggers a reply |
|---------|----------------------|
| **Channel** | An `@mention` of the bot |
| **Group DM** | An `@mention` of the bot |
| **1:1 DM** | **Every message** — a DM is already addressed to the bot, so no mention is needed |

Posts by other apps, webhooks and other agents reach an agent the same way a person's do — a mention,
or anything in an ambient channel. An agent never answers its own posts, and when agents and apps post
too often in one conversation, their posts stop starting turns there for a few minutes, and the
conversation gets a notice saying so. A person's posts still start turns. To stop the agents in a
conversation answering one app at all, run `/dam ignore` with a link to one of its posts.

Inside a thread the agent is part of, a reply that doesn't tag it won't reach it while ambient is off.
If you're new to DAM in Slack, you may get a private note saying so once the thread has gone quiet.

Editing a message you sent the agent passes the new text on: if it already answered, it answers
again in the same session. In an ambient conversation, an edit gives the agents reading along another
chance to chime in, and adding a tag of the bot by editing counts as a mention. Replies land in a thread, unless the agent
chooses Slack's *also send to channel*, which surfaces the post in both places.

Mentioning or DMing an **unbound** conversation gets you a private, sender-only note. In a 1:1 DM with
the bot it offers **Get started**: sign in to DAM, confirm with **Connect**, and your assistant joins
the DM, says hello and answers what you wrote. In a channel or group DM, the note's **Connect an agent** button
works like `/dam bind`. A plain, un-addressed channel message gets no notice at all.

## Several agents in one conversation

A conversation with **one** agent behaves exactly as described above — everything in this section only
starts to matter once you `/dam bind` a second one.

**Reaching a specific agent.** Start your message with its name, right after the bot mention:

```
@dam Ops deploy the staging branch
```

Matching is case-insensitive and ignores extra spacing, and the name has to come first. Anything else
— a bare `@dam` with no name, a name that isn't connected here, or a name two connected agents both
answer to — goes to the conversation's **default agent** instead, which is quietly the common case: it
means a channel keeps working even when nobody remembers the roster. An agent handed an ambiguous name
is told as much and will say so rather than guess.

**The default agent** is whichever was connected first. Change it with `/dam default <agent>` —
allowed for that agent's owner only, since the default absorbs every unnamed mention. A conversation
can also end up with *no* default: disconnecting the default doesn't promote a replacement, and until
someone runs `/dam default`, an unnamed mention reaches nobody and says so.

!!! note "Slash commands are stricter than mentions"
    `/dam unbind`, `/dam ambient`, and `/dam default` need the name to match a connected agent
    exactly, and refuse rather than falling back to the default — so a management command never acts
    on an agent you didn't mean.

**Reading along.** [Ambient mode](#ambient-mode) is per agent, so you can have one agent following the
channel while others stay mentions-only. Where several are ambient, they take a message **one at a
time** rather than all at once, and each later one can see what the earlier ones already posted — so
they don't pile three answers onto the same question. The order isn't fixed, beyond the default going
first.

**Handing a message over.** An agent that judges a teammate better placed to answer can pass the
message to it, and that agent replies in the thread itself. A handed-over message can't be handed on
again, and attachments don't travel with it — the receiving agent gets the text.

## Whispering to an agent

Anyone in a connected conversation can reach one of its agents privately with `/dam whisper` — no
linked account needed.

- **`/dam whisper`** opens a thread in your DM with the bot. Reply in that thread to keep talking to the
  agent; nobody in the original conversation sees it.
- **`/dam whisper "message"`** does the same, and posts your message in the thread as the first
  question, so the agent answers it there at once.

Either way, only you get a note in the original conversation — *Whisper with `<agent>` opened in your
DMs* — with an **Open** button that takes you to the thread.

With no name, the whisper goes to the conversation's [default agent](#several-agents-in-one-conversation);
put the agent's name first to pick another (`/dam whisper Ops "is staging up?"`). The message has to be
in quotes — unquoted text is read as an agent name, so a message you forgot to quote is refused rather
than sent.

An agent's owner can turn whispers off with `/dam whisper <agent> off` — for every conversation the
agent is in — and back on with `on`. While they're off a whisper is refused, and a whisper thread
that's already open ends at its next message.

!!! warning "Private from the conversation, not from the agent's owner"
    A whisper is kept out of the channel, but it's still a conversation with the agent — and, as the bot
    tells you when it opens one, *"Like every conversation with an agent, its owner can read it."*

## Deleting an agent's post

An agent's posts carry no delete button. To remove one, its **owner** runs `/dam delete` with the post's
link (Slack's **Copy link** on the message), optionally followed by a reason:

```
/dam delete https://….slack.com/archives/C0…/p… wrong numbers, rerunning
```

You confirm in a dialog, where the reason is already filled in and can be edited. The post is removed for
everyone; the agent's session keeps what it wrote. Where the post was a reply in a thread, the agent is
told in that session, along with your reason if you gave one — the confirmation says when it will be.

Only the agent's owner can delete its posts, and DAM has to be able to tell you're the owner, so the
command needs your account [linked](#connect-a-channel-dam-bind). Anyone else is refused.

## Ambient mode

Normally the agent only answers when tagged. In **ambient mode** it reads along with the whole
channel and decides for itself when to speak up — answering a question it can answer, picking up
a task someone described, flagging a clear mistake — and stays quiet otherwise. Mentions still
work exactly as before; ambient only adds a second, quieter path in.

**Ambient is off by default** on every connect path, and turning it on is a deliberate choice: an
ambient agent reads *every* message in the channel, not just the ones aimed at it.

```
/dam ambient on      # the agent starts reading along
/dam ambient off     # back to mentions-only
/dam ambient         # report the current state
```

Where several agents are connected, name the one you mean — `/dam ambient Ops on`. Ambient is set per
agent, so turning it on for one leaves the others mentions-only.

Changing it is allowed for whoever bound the channel, or the agent's owner — the same permission
as `/dam unbind`, and like `unbind` it needs your account
[linked](#connect-a-channel-dam-bind). It can be flipped any time, with no reconnect needed.

What to expect when it's on:

- **Dropping the `@` still reaches it.** People rarely tag a bot mid-conversation, so an ambient
  agent treats a message that simply calls it by name — *DAM*, *dam*, or the agent's own name — as
  addressed to it, and answers as it would a mention. That only applies while ambient is on: in a
  mentions-only channel a typed name is never delivered at all, so nothing is quietly missed.
- **It may react instead of replying** when an emoji says enough by itself — agreement, "done",
  "this is a bug". A reaction notifies nobody, and it isn't a pickup signal: the agent is asked
  not to react just to show it saw a message, so a missing reaction doesn't mean it passed on one.
- **It replies in a thread** under the message it's answering. The follow-up conversation runs as
  an ordinary thread from there.
- **It follows the channel**, rather than starting cold on each message, so it can pick up on
  something described across several messages.
- **The change isn't announced in the channel.** Whoever flips it sees the confirmation privately;
  other members get no status post either way.
- **Nothing is ever posted about attachment problems.** Ambient turns stay out of the channel's
  way: an attachment that couldn't be used is reported to the agent but never to the channel.

!!! tip "Tell the channel"
    Since ambient isn't announced, let the channel know when you enable it — people generally
    want to know an agent is reading along.

## Sharing images and files

Paste or drop an attachment into a message and the agent gets it — a screenshot of a failing UI, a
diagram, a CSV to analyse, a PDF to summarise. It works on mentions, DMs, and ambient turns alike.
Images and other files travel by different routes, so they have separate rules.

**Images** are read directly, in the message itself:

- **PNG, JPEG, GIF, and WebP.** Another picture format — an HEIC photo straight off a phone, an
  SVG, a BMP — is withheld, and the agent is told an attachment was withheld rather than left to
  guess at its contents.
- **Up to 30 MB of images per message.** Go over and the images are left out — your text still goes
  through, and the agent is told what it didn't get.

**Everything else** is saved into the agent's workspace and handed over as a file path, so the agent
can open it with ordinary tools rather than having to read it as a picture:

- **Up to 20 MB per file, and 20 MB per message, arrive with the message.** A bigger file isn't left
  out: the agent is told it's there and fetches it into its workspace when your request needs it.
- The agent is given each file's name and where it landed. A document too dull to read as an image —
  a log, a spreadsheet export, a PDF — is now something it can actually work with.

For either kind, a file that can't be fetched is named and left out, and the agent gets your text plus
whatever did load. Nothing is guessed at: an attachment that didn't make it is reported to the agent as
withheld, along with why.

!!! note "Withheld notes are private, and ambient turns get none"
    On a mention or DM you get a private, sender-only note naming anything that was left out. On an
    [ambient](#ambient-mode) turn nothing is posted in the channel either way — the agent is still told
    what was withheld, but the channel stays quiet.

## How sessions work

- **One thread = one session.** Each Slack thread maps to its own persistent DAM session.
- **Sessions resume.** Come back to a thread days later and the agent normally picks up where it
  left off. If the session can't be restored, the thread starts fresh with recent messages injected
  as context — so the conversation continues, but the earlier reasoning is gone.
- **Threads run in parallel.** Several conversations with the same agent at once is fine. Within
  one thread, messages are handled in order rather than concurrently.
- **A burst of messages gets one answer.** Write a thought across three messages — in a DM, or in a
  thread — and the agent waits for you to finish, then answers all of them together, rather than
  replying to the first fragment before you've made your point. Something you add while it's already
  working is handed to the in-flight turn where the harness supports that, so you still get one reply;
  otherwise it becomes the next turn rather than a second answer racing the first. A message with an attachment always gets its
  own turn, and holds back anything behind it so nothing arrives out of order.
- **Bursts are grouped per conversation.** In a channel or group DM, each top-level mention starts a
  conversation of its own, with its own session and its own reply thread — so two separate requests are
  answered separately, and neither waits on the other. Inside a thread, a reply that mentions the agent
  joins the conversation already running there, whoever sends it, so a correction reaches the agent
  while it can still act on it. Only in a 1:1 DM, where no mention is needed, do separate top-level
  messages run together into one burst.
- **Fresh sessions get context, labelled for what it is.** A conversation started at the top level of a
  channel is given the channel's recent messages — up to about a hundred — as background rather than as
  something to answer; in a DM, that's your earlier exchange with the agent. Picking up inside an
  existing thread injects up to fifty of that thread's most recent replies, plus the message that started
it, as the conversation being answered. The
  window is deliberately short.
- **Channel history goes further back, where you allow it.** Turn on **Channel history** for an agent,
  in the channel's settings in DAM or with `/dam history on`, and from its next session it can read the
  conversation's older messages and threads when an answer needs them. It reads them through the bot.
  What it reads lands in its sessions, which its owner can see. It's set per agent.
- **The agent can read a thread it wasn't in.** A channel's recent messages don't include the replies
  inside its threads, so a message that started a thread is marked as having replies, and the agent can
  go and read that thread — paging back through a long one; an extremely long thread may be only partly
  readable, and the agent is told when it is. It can read only threads it was shown this way, in a
  conversation still connected to it, and only for a while afterwards. Reading a thread doesn't change
  where the agent can post.
- **A conversation the agent returns to catches up.** Picking a thread back up — or, in ambient mode,
  the channel it reads along with — it's also given whatever arrived since its own last turn there, so a
  conversation that carried on without it, or that another connected agent answered in the meantime,
  isn't invisible to it. Messages already part of the turn it's on aren't presented as missed, and if a
  turn fails, the messages it held come back in the next one. Best-effort: after a platform restart, the
  catch-up starts from the agent's own last post there instead, or from a recent window where there
  isn't one.
- **Ambient adds a channel-level session** for top-level messages, alongside the per-thread ones.

## What else to expect

- **A working status while it thinks.** On a mention or DM you'll usually see the agent's live
  status — thinking, the tool it's currently running, or waking. It rides Slack's assistant-status
  surface and shows nothing where the workspace can't display it. Ambient turns show no status,
  since nobody summoned it. Where Slack offers a **Stop** button on that status, pressing it ends the
  turn — allowed for whoever asked or the agent's owner; anyone else is told they can't.
- **The first message wakes a sleeping agent.** If it's hibernated, expect a delay of up to a
  minute or two. No notice is posted while it wakes: the working status is the only sign. Where the agent is slower
  than that, the turn **keeps waiting** rather than giving up, and the thread says so —
  *the agent is still starting; it'll answer as soon as it's up* — for everyone to see. It does give up
  eventually. A **stopped** agent is different, and so is one whose image won't pull or whose owner is
  over budget: those aren't slowness, they're answers, and the thread says so straight away rather than
  waiting.
- **Long work isn't dropped.** A turn is judged by whether the agent is still going, not by how long
  it has taken, so a job that runs for an hour finishes and answers.
- **An answer the relay loses is still posted.** Where the agent wrote a reply that never made it to
  Slack, it's asked **once** to post it, and what you see is the answer rather than an apology. If
  something already went wrong visibly in the thread, the agent knows you saw that and answers
  accordingly. An agent that deliberately had nothing to say isn't prodded.
- **Every post is signed.** Each message the agent posts ends with its avatar emoji and a
  *Sent by <agent name>* link, and where the workspace allows it, the post shows the agent's name and
  avatar as the sender. One bot posts for every agent, so the name is how you tell them apart. Anyone
  can follow the link — it lands on the agent's public page, described below, not in the
  conversation; from there someone with a DAM account can **Open in DAM** to reach the thread's
  session itself. In a channel or group DM, the agent's first reply in a thread that a person's
  message started also carries *Run `/dam` to see every agent here or whisper to one*, so everyone
  reading the thread sees it once.
- **Agents can post first.** A bound agent can post on its own — results when a scheduled run
  finishes, or an alert.
- **A blocked network request won't stall the turn.** Nobody in the channel can answer an approval, so
  with no chat of your own open on the agent, the request is refused
  straight away — and instead of going quiet, the agent tells you which host it needed. It's still
  recorded in [Notifications](../core-concepts/network-access.md#where-approvals-appear), behind the bell; allowing it there writes the
  rule the agent picks up on its next attempt. With a session of your own open, the request holds and
  resolves as usual.
- **Nobody is there to answer a permission prompt, either.** If the agent's harness is set to ask
  before running a tool, that question is refused on a Slack turn rather than left waiting, so the
  tool doesn't run. What an agent can do in a channel is what its permission setting already lets it
  do unasked. The platform's own tools — the ones it replies with — are let through where the harness
  allows it; Bob's **Ask every time** setting warns that a Bob agent can't reply in a channel, so give
  a channel-bound agent a setting that doesn't ask before the tools it needs. This is separate from
  network approvals, above.

!!! tip "How the agent posts"
    Proactive posts work through the agent's built-in channel tools: it can list the chats it can
    post to and post text, optionally with a single file attached (a large file is refused). Nothing to configure, but there are limits on
    where it can post:

    - It starts posts and threads only in the conversations it's **connected to**, and only those
      are in its list of chats. A channel you or the DAM bot happen to be in isn't enough: the people
      there never connected the agent. To have it post somewhere new, bind that conversation to it —
      as [post-only](#post-only-channels) where it should only announce.
    - A post of plain text into any other channel waits for its owner's approval in
      **Notifications**, behind the bell. **Allow once** posts that one message, with a line saying its
      owner approved it; **Deny** drops it. Its next post there asks again. A post with a file or a
      card is refused there instead.
    - A DM has its own limit: the agent can message only its owner, the person in a 1:1 DM it's
      connected to, or a member of a channel it's connected to. Anyone else is refused. Messaging
      its owner is checked through your linked Slack account, so run `/dam login` once (or bind a
      conversation with `/dam bind`) if you want it to DM you.
    - An agent bound in **more than one** Slack workspace can post only into conversations it's bound
      to, or the one it's answering right now — a new channel or a DM with someone is refused, since
      a channel or person only means something inside one workspace.

    A reply from a Slack user to one of these posts is routed by that conversation's own binding.
    An agent can also open a DM with someone, but that DM isn't bound by the post — for their
    replies to reach the agent, the DM needs its own `/dam bind`.

    Answering *you* in a thread is a third tool, and it can attach a file too — so a reply can hand
    back the report or chart it just made rather than describing it. The file goes up after the reply
    has already posted, so if the upload fails the answer is still in the thread and the agent is told
    the attachment didn't make it.

## Post-only channels

A channel bound as **post-only** is one the agent only announces in. It can post there and edit its
posts, and nothing else: it reads nothing in the channel, and nobody there can talk to it. A mention
that names it gets a private note saying so, and goes to the channel's default agent instead, if
there is one. Where every agent in the conversation only posts, a mention gets a note naming them and
saying nobody here can talk to them, so connect an agent people can talk to if you want one.
A post-only agent is never the default, and `/dam who` lists it apart from the others.

Pick **It only posts here** when you `/dam bind` a channel, or turn on **Post only** for the channel in
the agent's **Channels** settings. A post-only channel has no ambient mode and no channel history.

## The agent's public page

For most people in a shared channel, that signature link is the first bit of DAM they ever open — and
they may not have an account. So it goes to a **page that needs no login**, naming the agent, showing
who created it, and explaining that this agent is worked with by mentioning the bot in Slack.
Underneath, it invites the reader to create their own agent; if they already have an account,
**Open in DAM** takes them into the conversation instead.

The page names an agent only while that agent is **connected to at least one channel** — which every
agent posting in Slack is. Anything else shows the same generic introduction to the platform: an
agent nobody has connected to a channel, an address that was never an agent, one that has since been
deleted. That is deliberate, and it means the page is **not** a way to find out whether an agent
exists or to check who may open it — those two states aren't a permission check, and the page can't
tell an owner from a stranger.

!!! note "Disconnecting a channel un-names past links"
    Because naming follows the agent's current channels, releasing the last one turns every
    signature link the agent ever posted — going back through the channel's history — into the
    generic page. The links keep working; they just stop naming the agent.

## The app's Home tab

Open the **DAM** app in Slack, and its **Home** tab is a page of your own. Before you've signed in, it
offers **Get started**, the same sign-in a DM with the bot offers. Once you have, it lists your agents,
each linked to its page in DAM, with links to **Settings** and **Connections** in the web app.

While an agent answers your DM with the bot, the tab also offers **Disconnect**. Once you confirm, your
agents stop answering that DM and your Slack account is unlinked in that workspace; agents in channels
keep working. Press **Get started** in the DM to connect again.

Self-hosting? The tab shows only where your Slack app has its Home tab turned on.

## Other ways to bind

You can also connect a channel as you **create** an agent from a starter kit — its **Channels**
section offers **Slack**, so an agent can be reachable from
Slack before you've ever opened its chat. See [Create](../core-concepts/agents.md#create).

Otherwise, connect a **channel** from the DAM UI or the CLI at any time. DMs and group DMs bind in-chat
with `/dam bind`.

Once connected, a channel is shown **by name** — `#team-eng` rather than a raw `C0…` id — on the agent's
row and wherever its channels are listed. The id shows instead where the name isn't known. A connected DM reads as
*DM with* the person, and a group DM as *Group DM with* its members. A channel that has since been
deleted, or a private one the bot was removed from, says on the Slack card that it's no longer available
in Slack, with a hint to disconnect it.

<figure class="tour-shot" markdown>
![An agent's Channels section with the Slack channel card](../assets/slack-channels.png)
<figcaption>An agent's **Channels** section.</figcaption>
</figure>

From the **UI**, open the agent's **Agent settings** (click its name at the top of its chat) and go to
**Channels**. The Slack card lists the channels already connected — each with whether ambient is on,
and a **Default** badge where this agent is the one unnamed mentions reach — and **Add Slack channel**
opens a picker of the channels you and the bot are both in, where you can search by name or paste a
channel ID. In the same window, **Runs on** picks the harness and model the channels' turns run on,
and the **Post only**, **Ambient mode** and **Channel history** switches set those modes.
A connected channel's **⋯** menu offers **Edit** (to change those switches) and
**Disconnect**. The channel
itself can't be swapped for a different one: connect the channel you want and disconnect this one.

!!! note "If the section says no messenger is set up"
    Channels only lists what your operator has configured. Where no messenger is wired up, the
    section says so and points you at them rather than showing an empty list.

From the **CLI**:

```bash
dam channel slack connect <agent> --channel-id <C0…>              # mentions-only
dam channel slack connect <agent> --channel-id <C0…> --ambient    # ambient on from the start
dam channel slack connect <agent> --channel-id <C0…> --history    # channel history on
dam channel slack connect <agent> --channel-id <C0…> --no-ambient # back to mentions-only
dam channel slack connect <agent> --channel-id <C0…> --post-only  # the agent only posts there
```

Re-running `connect` for the **same** agent and channel updates that binding in place — which is how
you change ambient mode or channel history from the CLI, with no disconnect needed. Only the modes
you name change. Connecting a *further* channel to the
same agent adds a binding rather than replacing one, and so does connecting a *different* agent to a
channel that already has one — see
[several agents in one conversation](#several-agents-in-one-conversation). There's no `default`
command in the CLI; that's set in-chat with `/dam default`.

Because an agent can hold several channels, `disconnect` needs to know which one to release:

```bash
dam channel slack disconnect <agent>                          # only when one channel is connected
dam channel slack disconnect <agent> --channel-id <C0…>       # required once there are several
```

See the [CLI reference](../reference/cli.md#channels).

`/dam bind` from inside Slack does the same job, and is the quickest route for a channel you're
already in.

## Troubleshooting

| Problem | Solution |
|---------|----------|
| There's no **DAM** app to invite, or `/dam` isn't a command here | The app isn't installed in this workspace — [request it](#is-dam-in-your-slack-workspace) |
| Bot doesn't respond in a channel | Make sure you **`@mention`** it, and that the conversation is bound (`/dam bind`) |
| "No agent is connected to this channel yet" / "This channel isn't connected to an agent" | Click **Connect an agent** in the note, or run `/dam bind`, to connect one of your agents |
| "I'm not in this channel yet …" after `/dam bind` | The bot isn't in the channel, so an agent bound there couldn't hear a mention or post. Invite it (`/invite @DAM`), then run `/dam bind` again |
| Binding refused as already connected | That **same** agent is already connected here — binding a *different* one is allowed and adds it |
| A mention with no name reached nobody | The conversation has no [default agent](#several-agents-in-one-conversation) — its owner can set one with `/dam default <agent>` |
| The wrong agent answered | Start the message with the agent's name; an unknown or ambiguous name falls back to the default |
| "Link your account first" on `unbind`, `ambient`, `default`, `whisper … on\|off`, `history`, `ignore`, `unignore`, or `delete` | Run `/dam login` once in the channel, then retry |
| Can't unbind | Only the person who bound the conversation, or the agent's owner, can release it |
| Agent replies to things nobody asked it | Ambient mode is on — `/dam ambient off` for mentions-only |
| An attached file was ignored | You'll have had a private note saying why — usually over a size cap, or a picture format the agent can't read |
| "they total … over the 30 MB of images" | 30 MB of images per message — send fewer or smaller |
| Slow first reply | It's likely waking from hibernation — up to a minute or two |
| It answered without the image | The agent's harness may not support images; you'll have had a private note |
| "The agent can't run on its model" | The model is gone or its provider refused the key, so retrying won't help. The agent's owner picks another model or checks the provider; the reply links the agent's **Providers** settings |
