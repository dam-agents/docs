# Sprint goals

What the DAM team is working on in each two-week sprint, one level below the [roadmap](roadmap.md). Every sprint ends with a release.

<div class="sprint-picker">
  <label for="sprint-select">Sprint</label>
  <select id="sprint-select">
    <option value="2026-12-30">December 30 – January 13 (next)</option>
    <option value="2026-12-16" selected>December 16 – December 30 (current)</option>
    <option value="2026-12-02">December 2 – December 16</option>
  </select>
</div>

<div class="sprint" data-sprint="2026-12-16" markdown>

<p class="sprint-when">In progress · ships as the December 30 release</p>

**Cleanup over the holidays**

With much of the team away, this sprint is for cleanup: fixing bugs, smoothing rough edges and finishing work already under way, rather than starting big new features.

</div>

<div class="sprint" data-sprint="2026-12-30" markdown>

<p class="sprint-when">Planned · ships as the January 13 release</p>

**1. Share an agent read-only**

Let other people, and their agents, ask your agent questions without being able to change it. It works without Slack, you see who asked what, and you can take the access back. Tracked in [#7636](https://github.com/dam-agents/dam/issues/7636){:target="_blank"}.

**2. Speak to an agent instead of typing**

Talk to your agent in the web chat, or send it a voice message in Slack, and it gets what you said as a prompt. You can fix what was heard before it's sent, and your audio stays within the limits DAM already keeps for your data. Tracked in [#7635](https://github.com/dam-agents/dam/issues/7635){:target="_blank"}.

**3. Owners decide what their agents can reach and use**

Your agent asks you only about the network requests that matter: new agents can reach the sites most owners allow, known ad and tracker sites are blocked, and DAM decides about sites no rule covers without asking you. You can also hold an agent to the models you pick, so it never switches to another model on its own. Tracked in [#7691](https://github.com/dam-agents/dam/issues/7691){:target="_blank"} and [#7689](https://github.com/dam-agents/dam/issues/7689){:target="_blank"}.

*If there's time:* decide where the built-in assistant lives in DAM and how you see it act for you. Tracked in [#6564](https://github.com/dam-agents/dam/issues/6564){:target="_blank"}.

</div>

<div class="sprint" data-sprint="2026-12-02" markdown>

<p class="sprint-when">Ended with the <a href="https://github.com/dam-agents/dam/releases/tag/v0.3.7" target="_blank">v0.3.7 release</a></p>

**1. Owners stay in control of what their agent can do and share**

Give each agent only the access it needs, work out what people other than the owner can do through an agent in Slack, and let an owner tell whether an agent is safe to trust with sensitive data.

**2. Everything works from Slack, without leaving it**

Let a new user create their DAM account and first agent without leaving Slack.

**3. New users understand DAM**

A short welcome that says what DAM is, what data you may use with it, and what it costs.

</div>

## How sprint goals work

Each sprint picks two or three goals that move the [roadmap](roadmap.md) forward. Goals say what we're trying to get done, not exactly what ships: a goal can carry over or change as we learn. Past sprints stay in the **Sprint** menu, and the [release notes](https://github.com/dam-agents/dam/releases){:target="_blank"} say what shipped.
