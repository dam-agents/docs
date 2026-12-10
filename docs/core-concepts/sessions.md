# Sessions

Sessions are persistent conversations with your agent. You chat in one from the web UI, or from your
own terminal with `dam chat` (see [Chat via CLI](#chat-via-cli)).

## Chat Sessions

Open your agent in the DAM UI and type a message. A new session is created automatically.

- **Resume** — each agent's sessions are listed under it in the left sidebar; click one to continue
- **New chat session** — the **New session** icon on the agent's row in the sidebar; starts fresh
  conversation context (workspace files are unchanged)
- **History** — scroll up to see the conversation including tool calls and file changes. A session
  opens on its most recent stretch and loads older parts as you scroll back. A very long session's
  history is eventually trimmed from the front; where that's happened, the top of the conversation
  says so instead of pretending it's the beginning
- **Slack threads** — each thread maps to one session (see [Slack](../integrations/slack.md)). The
  channel history a Slack session was given when it started or resumed shows as a collapsed
  **Conversation history** block you can open
- **Messages that arrive mid-turn** — in a Slack session, each message that came in while
  the agent was already working shows as a message of its own
- **When each message was posted** — a relative time beside the role label, with the exact day and time
  on hover. A conversation that crosses midnight carries a divider at the day boundary, and a scheduled
  run starts with one naming its time

Sessions live with the agent's own files, so they survive hibernation, restarts, and platform updates. All sessions share the same workspace files.

A chat session has its **own URL**, so the browser's back and forward buttons move between the sessions
you've opened, and a link to one can be bookmarked or shared with anyone who can open that agent.

If a link can't be opened, the conversation says which case it is rather than failing blankly: it may
have been deleted or belong to someone else; the agent may still list it while no longer holding its
history, in which case **Delete this session** clears the leftover entry; or the agent simply didn't
answer, which **Try again** retries once it's awake.

The sessions list is ordered by last activity. A session tracks the time of its most recent message, and that timestamp is what the list sorts and displays by — not the underlying harness file's modification time.

### Status Indicators

Sessions in the sidebar carry markers so you can tell at a glance which need you and which are
working on their own:

| Indicator | Meaning |
|-----------|---------|
| Animated dots | Busy: the agent is working the turn. |
| Slower green dots | The agent has **background work** running in that session — something it kicked off and left going between turns. Hover for what's running. |
| Solid dot ("Needs your approval") | Blocked waiting for you to approve an action. Takes priority over working. |
| Bold title | Unread — activity since you last opened it. |
| Pencil icon | You have an unsent **draft** in that session. |
| Clock icon | A session created by a schedule. |
| Slack icon | A channel session. |

A session with no title yet shows `(no title · <id>)` in muted italics, and stays that way however
much unread activity it has — the bold-for-unread styling needs a title.

If the agent asks permission for a tool call and **no session is attached** to receive the prompt, the
request expires after ten minutes and the agent is told it failed, so the tool call aborts cleanly.
That's separate from the longer window on
[network approvals](network-access.md#approvals), which wait for you in **Approvals** until that window
runs out and are then denied.

An idle chat session waiting on you shows no marker at all. The **Sessions** list in the sidebar shows
your recent sessions across all your agents; click an agent to list only its sessions, and **All
agents** to go back. Its **Filter sessions** menu narrows the list by **Status** (**All**, **Needs
attention**, **In progress**, **Unread**) and by **Type** (**Chat**, **Slack**,
**Artifact page**, **Schedule**). **Pin session** in a session's row menu keeps it under
**Pinned**, above the rest. Each agent's row has the **New session** icon, which opens a chat session straight away. **Delete session** is in
a session's row menu, behind a confirm — right-clicking or long-pressing the row offers the same item.
The list starts with an agent's most recent sessions; where there are more, **View more** loads the
next batch.

!!! note "Sending while the agent isn't ready"
    A message you send before the agent can take it is queued and delivered once it can — most often
    a turn already in flight, but also an agent still coming up or a channel not yet engaged. The queue
    is bounded: past about thirty queued messages on one session, further sends are refused rather than
    piling up.

!!! tip "Drafts stay with their session"
    A half-written message is kept with the session you wrote it for, so switching sessions — or
    closing the tab — doesn't lose it. Anything you'd **attached** doesn't survive a reload: the draft
    comes back as text, with a note naming the attachments you'll need to add again.

!!! note "An older agent shows polled data"
    Sessions and files normally update live. An agent still running an image from before that shipped
    can't push updates, so DAM falls back to polling. Where an update for the agent's image is
    available, a notice above the conversation says so — *This agent's version is too old for live
    updates, so the session list and files can take a few seconds to update.* — and offers **Update**.
    Everything still works, just less promptly.

!!! note "An older agent may also be missing configuration"
    Where an agent's runtime is too old to accept something you granted it — network access, credentials,
    files, MCP servers, skills — a notice above the conversation says which kinds it's **running
    without**, and its row and chat header carry a **Missing config** badge. The notice offers
    **Update** where an image update exists, and says *No runtime update is available yet.* where none
    does.

!!! tip "How much of the message you can see"
    Message times can be absent rather than wrong. Where the harness keeps its own history, reopening an
    old thread brings its times back with it; on a harness that doesn't, times appear only for messages
    you watched arrive, and nothing is shown for the rest rather than a made-up value.

An agent's **background work** — a long build, a batch job it started and left running — keeps showing
in the header and on the session row while it runs, and the result arrives in the session as usual when
it finishes. The indicator only updates while you have the chat open on a running agent, so it isn't a
monitor to watch; it's there so a session between turns doesn't look dead.

### A message that never got through

A prompt that never reached the agent isn't lost and isn't silently dropped. It stays in the
conversation marked **not delivered**, with a note saying why where the cause is known — a rejected
credential, a rate limit, a full queue — and its **⋯** menu offers **Retry**, **Copy text**, and
**Delete**.

That survives a reload. The message is kept with the agent, and your browser keeps its own copy of the
text while the agent is unreachable, handing it back the next time the session loads. So closing the tab
on a send that didn't land still leaves you something to retry.

Two limits worth knowing. Large images attached to such a message aren't kept — the marker names what
won't come back with a retry, so you know to attach it again. And the copies your *browser* is holding
are dropped when you sign out or switch user, which is the one case where retry is gone.

!!! note "A conversation cut short resumes itself"
    If the agent's harness dies unexpectedly mid-turn, the conversation says so — *interrupted by an
    unexpected restart (often out of memory) and is resuming automatically* — and picks the task back
    up on its own. Nothing to retry and nothing to restart.

### Environment variables

Environment variables you set in the agent's Environment editor are persisted separately and delivered to the running agent, applied on the agent's **next turn** — editing env does not restart the agent. User-typed env shadows env that comes from connections when the names collide.

Whether a turn already in flight is disturbed depends on what you changed. **Adding or removing a variable** interrupts a turn still running about a minute after you save, so the new set can take effect. **Changing only a value** never interrupts a running turn — it applies at the next turn boundary.

### Model settings

A new chat picks its harness and model in the picker under the message box. It starts on the agent's
**Default model**, which you set under **Providers** in the agent's settings, beside **Model for channels**
and **Model for schedules**. A session already underway shows its model in the same place: click it to
switch **this session** to another model, while the agent's default stays as it was. If a switch fails,
a message says why. **Configure defaults** under a new chat goes straight to **Providers**. While the
agent is waiting on a permission prompt, chat hides the model line until you've answered.

Which other settings appear, and what they're called, depends on the harness. Where a harness offers
more than one way to approve tool calls, a **Tool approval** picker beside the model sets it for that
session: **Always ask**, **Auto mode**, or **Bypass**. Settings the harness keeps for the whole agent
appear under **Model settings** in the **General** section of the agent's settings, and some choices are hidden for models
that don't support them. Opening that panel starts the agent if it's asleep, since its settings are read
from the running agent.

## Chat via CLI

`dam chat` is a chat session from your own terminal, the same as one in the web UI:

```bash
dam chat my-agent               # New chat
dam chat my-agent --continue    # Continue your most recent chat
dam chat my-agent --resume <id> # Resume a specific session by id
```

A new chat is made on its first prompt, so the sessions list shows it with your other chats and
either side can continue it. The reply streams in, with one line for each tool call. A form the agent
draws for the web chat shows as one line that points you there. A permission request is asked at the
prompt. Ctrl+C stops a running turn, and Ctrl+C at an empty prompt or Ctrl+D leaves without stopping
anything. After a dropped connection the CLI reconnects to the same session, shows what the agent did
in between, and sends again a prompt the agent never received.

`--harness`, `--model` and `--setting` choose the harness, model and harness settings of a new chat.
A continued or resumed chat keeps its own.

