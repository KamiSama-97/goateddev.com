---
title: "Genesys Cloud agent inactive in queue: member, active and On Queue are three things"
description: "An agent can be a member of a queue, On Queue, and still get no calls because they are inactive in it. What each state means and how to list them."
date: 2026-12-29
headTitle: "Genesys Cloud agent inactive in queue: find them"
---

An inactive agent belongs to the queue but has it switched off, so its interactions skip them even while they are
On Queue. To fix it in Genesys Cloud™, open the Queues Agents Detail view of that queue, click the **(Inactive)**
link at the bottom, tick the agents and click **Activate Agents**. The agent can also do it: user settings, then
**Activate Queues**. No one has to be removed and added again.

## Three switches that look like one

| State | Question it answers | Who changes it | In the API |
| --- | --- | --- | --- |
| Member | Does this agent belong to the queue? | An admin, or a group assigned to the queue | The agent is in `getRoutingQueueMembers` |
| Active (joined) | Is this queue switched on for them? | The agent or a supervisor | `joined` is `true` |
| On Queue | Are they taking interactions right now? | The agent or a supervisor | `routingStatus.status`; `OFF_QUEUE` means no |

An agent needs all three. Members
[receive interactions of their activated queues while On Queue](https://help.genesys.cloud/articles/activate-agents-on-queues/),
and [activating or deactivating does not change membership](https://help.genesys.cloud/articles/choose-queues-work/).
On Queue is one status for the person, while active is set queue by queue. That is why an agent can take calls from
Sales all morning and none from Support.

## Read the combination

| Member | Active | On Queue | What you see |
| --- | --- | --- | --- |
| Yes | Yes | Yes | Can receive interactions, if skills and capacity allow it |
| Yes | Yes | No | Normal outside working time |
| Yes | **No** | Yes | The hidden case: looks available, gets nothing from this queue |
| Yes | No | No | Goes unnoticed until the next shift |
| No | | Yes | Must be added as a member before anyone can activate them |

## List every inactive member of a queue

On screen, the (Inactive) link of the
[Queues Agents Detail view](https://help.genesys.cloud/articles/queues-agents-detail-view/) is enough for one queue.
You need Routing > Queue > Edit or Routing > QueueMember > Manage to activate people there.

For many queues the API is quicker. The members read has a filter for exactly this:

```sh
centrex exec getRoutingQueueMembers --params '{"path":{"queueId":"<queueId>"},"query":{"joined":false,"pageSize":100,"pageNumber":1}}'
```

One page holds 100 people at most, and this read does not say how many pages there are. If a page comes back with 100,
ask for `pageNumber` 2, 3 and so on until one comes back empty. Do not rely on `--all-pages` here: without a total, Centrex can
take the first page for the last one.

Without Centrex, that is a GET to `/api/v2/routing/queues/{queueId}/members` with `joined=false`. Each member comes
with `name`, `joined`, `ringNumber`, `memberBy` and `routingStatus`.

To know which queues to open first, read them all with `getRoutingQueues`. Each queue carries `memberCount` and
`joinedMemberCount`:

- The two are equal: nobody is inactive.
- `joinedMemberCount` is lower: the difference is how many are inactive.
- `joinedMemberCount` is 0 and `memberCount` is not: no member receives its interactions, whatever their status.

These are stored counters. The API itself has an option to recount them when they are out of sync, so confirm with the list
of members before you act.

From the agent's side, `getUserQueues` with `joined` set to `false` gives the queues one person has switched off.

## Why did they become inactive?

There are two documented ways: the agent did it, or a supervisor did, one by one or in bulk. In a
[thread from October 2026](https://community.genesys.com/discussion/all-agents-became-inactive-in-a-queue-how-can-we-identify-the-cause)
every agent of a queue appeared as inactive while calls waited. The author came back with the cause: a supervisor had
deactivated them all by accident. A check box in the header row of the view selects everybody, so it is an easy mistake.

To find out who did it, open the Audit Viewer around that time. Genesys staff
[said in 2024](https://community.genesys.com/discussion/supervisorwfm) that a bulk deactivation appears there with entity type **Queue** and
action **Member Update**. Look for `joined` going from true to false. The viewer
[covers the last 14 days](https://help.genesys.cloud/articles/view-audit-events/). I found no documented process that deactivates members on
its own.

If agents should not switch queues off, the permission to review is
[Routing > Queue > Join](https://help.genesys.cloud/articles/choose-queues-work/). A partner in the October thread reports that removing it from the agent role worked in a test org, with supervisors keeping
Routing > QueueMember > Manage. Try it with one agent first, because permissions add up across roles.

## A daily check with Claude

With [Centrex](/centrex/) you can ask for the whole org and get a list to act on:

```text
Read all queues and compare memberCount with joinedMemberCount. For the queues where they differ, list the
inactive members with their name and current routing status. Read the members page by page until one comes
back empty. Put first the people who are On Queue now and the
queues with no active member at all. Do not change anything.
```

Claude reads the queues, then the members of the ones that differ. An example of the answer, with invented data:

| Queue | Members | Active | Inactive and On Queue now |
| --- | --- | --- | --- |
| Support | 12 | 0 | Ana, Luis |
| Sales | 8 | 7 | Marta |

Inactive is not always wrong. Someone may have a queue off on purpose, such as a backup agent. The report cannot
know that, so check with the supervisor before you activate people.

## Activating someone from the same conversation

This is a write, so it goes through a plan and your approval. For one member, Claude plans `patchRoutingQueueMember`
with the queue id, the member id and this body:

```json
{
  "joined": true
}
```

Three things to know before you use it:

- **The plan cannot show the current value.** The API has no read for a single member at that address. The plan says
  that the state is unknown and shows the call it will make. Look at the list first.
- **The apply cannot confirm it by itself.** Ask Claude to read the members again afterwards and check that `joined`
  is `true`.
- **It is one person per plan.** The API also has a bulk operation, `patchRoutingQueueMembers`, for up to 100 users,
  but Centrex refuses to plan it: it compares this kind of change field by field, and here the body is a list. To activate a whole team, the check boxes in the Queues
  Agents Detail view are the better tool.

The read needs `routing:queue:view`; the change needs `routing:queueMember:manage` or `routing:queue:edit`.

## Read more

- [Service level by queue: how it is calculated](/centrex/blog/service-level-by-queue/)
- [Safe writes: plan, approve, apply](/centrex/safe-writes/)
- [Create a queue in Genesys Cloud with Claude](/centrex/blog/create-queue-with-claude/)
- [Activate and deactivate agents in queues](https://help.genesys.cloud/articles/activate-agents-on-queues/) (Genesys)
- [Choose queues to work](https://help.genesys.cloud/articles/choose-queues-work/) (Genesys)
