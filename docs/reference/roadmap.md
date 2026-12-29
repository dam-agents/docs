# Roadmap

What the DAM team is working on now, what comes next, and what's further out.

DAM is a research project, and real users drive its direction. Much of what we build is exploratory: we try things, keep pushing on what works and gets traction, and change course or drop what doesn't. So expect this list to evolve as we learn.

For what we're working on in the current two-week sprint, see [Sprint goals](sprint-goals.md).

## Now

- **Slack is a first-class place to work with DAM**: Get started with DAM, talk to your agents and get work done entirely in Slack, without hidden commands or a trip to the web app. That means creating your account without leaving Slack, finding what DAM can do without remembering commands, knowing which agent you're talking to, messages that never go missing, an install that works for anyone in the workspace, and agent posts that look right and can ask you things the way the web chat does. Tracked in [#6573](https://github.com/dam-agents/dam/issues/6573){:target="_blank"}, [#5058](https://github.com/dam-agents/dam/issues/5058){:target="_blank"}.

- **Starter kits are easy to choose, set up and grow with**: Pick the right kit quickly, get it set up in a few short turns, and keep shaping the agent afterwards: add or remove a kit, and ask it for more than its main job. Tracked in [#6576](https://github.com/dam-agents/dam/issues/6576){:target="_blank"}.

- **A new user gets a first useful result in their first session**: A new user, especially one who isn't technical, understands what DAM is for them and finishes a first useful task in their first session. The app says what DAM is, what it costs and what data you may use, and the assistant asks about your work, suggests uses that fit it and guides your first task to a result. Tracked in [#6838](https://github.com/dam-agents/dam/issues/6838){:target="_blank"}.

- **Users hear about approvals, finished runs and failures wherever they work**: When an agent needs a yes, the request reaches the person who must decide, in the web app, a Slack DM or the CLI, and waits until they answer. An answer in one place clears it everywhere, every gate uses the same words, and in a shared channel only the agent's owner and its editors can approve. When an agent finishes, fails or a scheduled run finds something, you hear about it the same way, and you choose what's worth interrupting you for. Tracked in [#6828](https://github.com/dam-agents/dam/issues/6828){:target="_blank"}.

- **Each agent gets only the access it needs**: When you give an agent a connection, you can narrow what that agent gets, such as which GitHub repositories it can reach, whether it can post in Slack, which MCP tools it can use, and what it can do in DAM itself, without creating a second connection. DAM enforces the narrower access, and the connection stays one entry in your Connections list. Tracked in [#6591](https://github.com/dam-agents/dam/issues/6591){:target="_blank"}.

- **DAM shows where agent spend is wasted and what each fix saves**: DAM finds waste on its own across agents, flags a sudden rise in spend when it starts, and shows what each fix saves in tokens and dollars. Spend can also be grouped by team. Tracked in [#6896](https://github.com/dam-agents/dam/issues/6896){:target="_blank"}.

- **Owners decide what other people can do through their agent in Slack**: When an agent works in a team channel, the people there can ask it for things, and today it acts with its owner's accounts. DAM will know who is asking, keep owner-only actions with the owner and their editors, keep the owner's connections to the owner unless they choose to share them, and tell the owner what a channel can do before they bind the agent to it. Tracked in [#7093](https://github.com/dam-agents/dam/issues/7093){:target="_blank"}.

## Next

- **Agents follow security rules that their owners can't turn off**: Some rules have to hold for every agent, such as a person approving every mail an agent sends, and an owner shouldn't be able to switch them off. Teams with sensitive data should also be able to trust an agent because the platform keeps it safe, not because they checked every setting by hand. We're working through the open questions: which rules DAM enforces in code and which it hands to agents as policy; and letting you say an agent works with confidential data, so DAM locks down its network and connections to match. First up are hard rules, such as which models an agent may use once it holds a given connection. Web searches come under the same control: an owner can already hold each web search a Claude Code agent makes for approval; next, every search goes through one DAM search tool that follows the agent's rules on any harness. Tracked in [#6016](https://github.com/dam-agents/dam/issues/6016){:target="_blank"}, [#4311](https://github.com/dam-agents/dam/issues/4311){:target="_blank"}, [#6552](https://github.com/dam-agents/dam/issues/6552){:target="_blank"}.

- **An agent can ask the owner's other agents and hand them work**: An agent can ask one of your existing agents a question, or hand it a task, and get the answer or the result back. The other agent keeps its own context and access, so you no longer copy setup between agents or carry requests from one to another yourself. You decide which agents may call which, and you see every call. Later, your everyday questions go to whichever of your agents owns that area, and you always see which agent answered. Tracked in [#4409](https://github.com/dam-agents/dam/issues/4409){:target="_blank"}.

- **Owners see and edit what an agent is about to send before it goes out**: Before an agent sends something for you, such as a GitHub issue, a Slack post or a mail, you see it as it will appear. You can change it or ask the agent to rework it, then send it, right away or later from one place. Tracked in [#6868](https://github.com/dam-agents/dam/issues/6868){:target="_blank"}.

- **Owners are asked only about network requests that matter**: Agents now browse, read papers and scrape the web, so every new site can turn into an approval, and when most approvals are noise the one that matters looks like the rest. New agents will start able to reach the sites most owners allow, known ad and tracker sites will be blocked without asking, and DAM will decide about sites no rule covers. You'll be asked only about what's unusual for the agent's work, and no agent will reach wider than you chose. Tracked in [#7691](https://github.com/dam-agents/dam/issues/7691){:target="_blank"}.

- **Users know when to use artifacts, Environments or sub-agents**: An agent can publish a file, publish a page that talks back to it, run a sandbox you open by link, or start a sub-agent. Each was built separately, with its own name and its own sharing rules. Next, we're making them one clear set: you know which one to reach for, anyone who opens a shared link sees who made it and whose access it runs under, and all of them follow one set of sharing and security rules. Tracked in [#6628](https://github.com/dam-agents/dam/issues/6628){:target="_blank"}.

- **Environments become Apps**: An agent can run software at a link for people and other agents to open, such as one pull request's build, a dashboard or an MCP server. We're calling these **Apps**, a name people know from other app builders. You'll tell a Preview, which expires, from a Published App, which stays, at a glance; an App opens in a new tab; and its connections and network access live in one place. Tracked in [#7553](https://github.com/dam-agents/dam/issues/7553){:target="_blank"}.

- **Events from outside DAM start agent runs**: Agents that start work when something happens, not only on a schedule: a label on an issue, a review request, a failing check, or a message from GitHub, Slack or a webhook. A cheap check runs first, so a trigger that finds nothing costs no model time. You can also @-mention an agent in a GitHub issue or pull request and it replies there, the way it does in Slack today. Tracked in [#3623](https://github.com/dam-agents/dam/issues/3623){:target="_blank"} and [#3482](https://github.com/dam-agents/dam/issues/3482){:target="_blank"}.

- **Errors tell users what failed, why, and what to do next**: Every error in DAM follows one pattern: what failed, why if we know, and the next step, in plain words. The errors users hit most are rewritten first, across the web app, chat, Slack and the CLI. Tracked in [#6670](https://github.com/dam-agents/dam/issues/6670){:target="_blank"}.

## Later

- **Microsoft 365**: Agents that work with your Microsoft 365 account. The calendar comes first, so a morning brief knows your day and meeting prep finds the meeting and who is in it. Mail follows, and an agent sends a mail only after you approve it. Teams meeting transcripts come after that, so an agent can pull action items and decisions out of your meetings. On the IBM hosted deployment, this waits on an IBM security review. The open source platform is not affected. Tracked in [#6750](https://github.com/dam-agents/dam/issues/6750){:target="_blank"}.

- **Every user has a built-in assistant that helps them use DAM**: A built-in assistant inside DAM. It answers questions about the platform, knows the state of your agents, and over time explains problems and helps with setup. Tracked in [#3587](https://github.com/dam-agents/dam/issues/3587){:target="_blank"}.

- **What a user teaches one agent is available to their other agents**: What you teach one agent, such as your preferences, rules and context, can carry over to your other agents, and a team can share what it agrees on. You see what is remembered and can trim it. This is still exploratory: we want to learn whether memory solves the problem before we decide what DAM builds and what it leaves to memory services. Tracked in [#6286](https://github.com/dam-agents/dam/issues/6286){:target="_blank"}.

- **Agents take part in a team's meetings**: A team's agent takes part in its meetings. It prepares an agenda from what it knows, follows the meeting, and afterwards records decisions and action items and follows up on them. The team decides when it joins and what it keeps. This is still exploratory. Tracked in [#6627](https://github.com/dam-agents/dam/issues/6627){:target="_blank"}.

- **Users know whether their agent runs on the right model and harness for its work**: Ask whether your agent runs on the right model and harness for what it actually does, and get an answer backed by evidence: a cheaper setup that does the same job, or a stronger one where the work needs it. Nothing changes until you agree, and switching is easy. Still exploratory. Tracked in [#6525](https://github.com/dam-agents/dam/issues/6525){:target="_blank"}.

- **Agent-written changes meet the behavior users approved**: You approve the behavior a change must deliver, let an agent build it, and see independent evidence that the change you're about to merge does what you approved, without the agent weakening the checks to make them pass. Still exploratory. Tracked in [#6558](https://github.com/dam-agents/dam/issues/6558){:target="_blank"}.

- **Owners choose allow, ask first or block for each action a connection can take**: For each thing an agent can do through a connection, beyond MCP tools to API calls and what a request contains, you choose whether it may do it, must ask you first, or can't. DAM enforces your choice, so the agent can't widen its own access. Tracked in [#3323](https://github.com/dam-agents/dam/issues/3323){:target="_blank"}.

## Have a request?

Feature requests and feedback are welcome on [github.com/dam-agents/dam](https://github.com/dam-agents/dam/issues){:target="_blank"}. IBMers can also post in [**#dam-community**](https://ibm.enterprise.slack.com/archives/C0B3F03NB24){:target="_blank"}.
