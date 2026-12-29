---
title: "25 AI prompts for Genesys Cloud admins, with the API operations behind each one"
description: "Prompts for queues, access, flows, outbound, Messenger, knowledge and reports. Each one says which operations it leads to and whether it reads or writes."
date: 2026-12-29
headTitle: "AI prompts for Genesys Cloud admins: 25 examples"
---

A good prompt for administering Genesys Cloud™ names the object, says which fields you want back, and says whether the
assistant may change anything. Below are 25 you can copy. Next to each one are the Platform API operations it leads to,
so you can check what the assistant did, or make the same calls yourself.

They need an assistant that can reach your org. Without that connection, a chatbot can only explain how to do the task.
Genesys has its own assistant,
[Genesys Cloud Copilot](https://help.genesys.cloud/articles/about-genesys-cloud-copilot/), with agents for users,
queues, audits and outbound campaigns, among others. If your organization has it enabled, try it first for everyday
tasks. The prompts here are written for Claude or another assistant connected through [Centrex](/centrex/).

**How to read the tables.** *Read* means that nothing changes. *Write* means that the assistant must show you a plan,
and nothing happens until you approve it. The names in quotes are examples: put yours. The assistant may pick another
operation that does the same job. The tables leave out the reads that turn a name into an id, such as `postUsersSearch` for
people or `getRoutingSkills` for skills.

## Queues and agents

| # | Prompt | Operations | Type |
|---|---|---|---|
| 1 | "List every queue with no members. Give name, division and date created." | `getRoutingQueues` | Read |
| 2 | "Who is in the queue Support, and who is joined right now? Read page by page until one comes back empty." | `getRoutingQueueMembers` | Read |
| 3 | "Compare the queues Support and Weekend Support. Show only the settings that differ." | `getRoutingQueue` | Read |
| 4 | "Add Ana to Support. First tell me if a group already adds her." | `getRoutingQueue`, `getGroupIndividuals`, `postRoutingQueueMembers` | Write |
| 5 | "Give Weekend Support the wrap-up codes that Support has and it lacks." | `getRoutingQueueWrapupcodes`, `postRoutingQueueWrapupcodes` | Write |
| 6 | "Add the skill Billing at level 4 to Ana and Luis. Keep their other skills." | `getUserRoutingskills`, `patchUserRoutingskillsBulk` | Write |

Prompt 2 asks for page by page because that list gives no total, so a reading can stop at the first page without saying so.
Prompt 4 asks about groups because a queue can have member groups, and its membership follows them. In a
[2024 community thread](https://community.genesys.com/discussion/queue-being-removed-from-agent-keeps-assigning-itself-automatically),
a user removed an agent from a queue and the agent kept coming back; the accepted answer is to make the change in the
group. In prompt 6, "keep their other skills" matters: there is also a bulk operation, `putUserRoutingskillsBulk`, that
replaces all the skills of a user. The plan for prompt 6 cannot show the current skills, because that path has no read, so
ask for them first.

## Users, roles and access

| # | Prompt | Operations | Type |
|---|---|---|---|
| 7 | "Show me everything about Ana: queues, skills, roles and the divisions of each role." | `postUsersSearch`, `getUserQueues`, `getUserRoutingskills`, `getUserRoles`, `getAuthorizationSubject` | Read |
| 8 | "Which roles include the permission to delete queues, and who holds them?" | `getAuthorizationRoles`, `getAuthorizationRoleSubjectgrants` | Read |
| 9 | "List the OAuth clients with their grant type, state and roles. Mark any that has an admin role." | `getOauthClients`, `getAuthorizationRole` | Read |
| 10 | "Add the permission to view queues to the role Reporting. Do not remove any other permission." | `getAuthorizationRole`, `putAuthorizationRole` | Write |

In prompt 9, roles appear only for clients of the client credentials type, because the API gives roles to no other type.

**Take care with prompt 9.** The API definition of an OAuth client has a `secret` field, and Centrex does not hide it in a
short answer. If Genesys Cloud returns it, the secret ends up in the conversation. For that review, the OAuth screen is safer.

Prompt 10 changes a role with a PUT that replaces all its permissions. Compare the
permissions before and after: one more, none missing.

## Flows, schedules and data

| # | Prompt | Operations | Type |
|---|---|---|---|
| 11 | "List the flows that have never been published, by type." | `getFlows` | Read |
| 12 | "What uses the data action Get Customer? I want to know what breaks if I change it." | `getIntegrationsActions`, `getArchitectDependencytrackingConsumingresources` | Read |
| 13 | "Which phone numbers reach which flow, and in which hours?" | `getArchitectIvrs`, `getArchitectSchedulegroups`, `getArchitectSchedules` | Read |
| 14 | "Create a schedule for 6 January 2027, all day, called Epiphany. Do not add it to any group yet." | `postArchitectSchedules` | Write |
| 15 | "Is any emergency group switched on?" | `getArchitectEmergencygroups` | Read |
| 16 | "In the data table Offices, change the phone of the row Madrid. Show me the row before and after." | `getFlowsDatatables`, `getFlowsDatatableRows`, `putFlowsDatatableRow` | Write |

A schedule does nothing on its own in prompt 14: a schedule group has to include it, and that is a second write.

Prompt 16 has two traps. The rows must be read with `showbrief` set to `false`, or you may get only the key of each one. And
the write is a PUT of the whole row: the body has to carry every column, not only the phone. Here the plan does
not warn about a missing column. It names the ones it sends in `touchedFields`: check that they are all there.

## Outbound

| # | Prompt | Operations | Type |
|---|---|---|---|
| 17 | "The campaign Renewals is on but does not dial. Check status, errors, contact list, callable times, DNC and queue. Tell me the first thing that fails." | `getOutboundCampaign`, `getOutboundCampaignDiagnostics`, `getOutboundContactlist`, `getOutboundCallabletimeset`, `getRoutingQueue` | Read |
| 18 | "Which DNC lists does each campaign use? Mark the campaigns with none." | `getOutboundCampaigns`, `getOutboundMessagingcampaigns`, `getOutboundDnclists` | Read |

Ask prompt 18 for voice and digital campaigns: they are two separate listings, and an assistant that reads only the first
one gives an answer that looks complete.

## Messenger and knowledge

| # | Prompt | Operations | Type |
|---|---|---|---|
| 19 | "For each Messenger deployment, show its status, domains, flow and configuration version. Mark those not on the latest version." | `getWebdeploymentsDeployments`, `getWebdeploymentsConfigurationVersions` | Read |
| 20 | "List the knowledge articles not modified in the last year, oldest first." | `getKnowledgeKnowledgebases`, `postKnowledgeKnowledgebaseDocumentsQuery` | Read |

In prompt 19, a deployment behind the latest version is not always a mistake: somebody may have gone back on purpose.

## Reports and investigations

| # | Prompt | Operations | Type |
|---|---|---|---|
| 21 | "How many people are waiting now in Support and Sales, and how many agents are on queue?" | `postAnalyticsQueuesObservationsQuery` | Read |
| 22 | "Offered, answered and abandoned calls per queue last week, Monday to Sunday, Madrid time. Say which metric you used for each." | `postAnalyticsConversationsAggregatesQuery` | Read |
| 23 | "Explain what happened in the conversation `<conversationId>`, step by step, with times." | `getAnalyticsConversationDetails` | Read |
| 24 | "Who changed the queue Support in the last 7 days, and what did they change?" | `postAuditsQuery` | Read |
| 25 | "Which voice conversations last week lasted more than an hour? Give the queue and the conversation id, not the phone number." | `postAnalyticsConversationsDetailsQuery` | Read |

In prompt 22, if a figure does not match your dashboard, compare the time zone and the metric first. In prompt 25, "last week" selects by the start of the conversation, so one that began the
Sunday before can be missing.

## How to write your own

Use this template:

```text
Object: which queue, flow, campaign or user, by its exact name.
Question or change: one thing.
Fields: the columns you want in the answer.
Limits: dates and time zone, division, how many results.
Permission: "do not change anything", or "prepare the change and show me the plan".
Proof: "quote the value you read" or "say which operation you used".
```

Three habits help more than clever wording:

- **Read first, write in another message.** The answer to the first one often changes the second.
- **Ask what was left out.** Reading every page in Centrex stops at 1,000 elements, and the result says so.
- **Keep personal data out of the answer.** What the assistant reads goes to your AI provider. Ask for ids or counts
  when you do not need names or phone numbers.

## What happens when a prompt writes

Take prompt 5. The assistant reads both queues, works out which codes are missing and prepares a plan. With
invented ids, the body it will send is:

```json
[
  { "id": "<wrapupCodeId1>" },
  { "id": "<wrapupCodeId2>" }
]
```

What the plan shows depends on the operation:

| Write | What you see in the plan |
|---|---|
| Changes to a role or a data table row (10, 16) | Each field that changes, before and after. For a row, the value before may be missing |
| A new schedule (14) | The whole body |
| Skills in bulk (6) | The whole body, and a note that the current state is unknown |
| Members or wrap-up codes added to a queue (4, 5) | The call and a first page of what the queue has now, but **not the body** |

So in prompts 4 and 5, ask the assistant to list the names and ids it is adding, and compare them with the body in its call
to `plan`. Then approve or refuse the `apply`. For this to protect you, never let the assistant run `apply` without
asking: [Safe writes](/centrex/safe-writes/) explains how to set that up. If you only want answers, start Centrex with
`CENTREX_READ_ONLY=1` and it refuses every write.

The other limit is the role of your OAuth client. An assistant connected through Centrex can do only what that role
allows, so a role with view permissions is enough for 19 of these 25 prompts.

## Without an assistant

Every name in the tables is an operation of the public Platform API. You can look it up and try it in the
[API Explorer](https://developer.genesys.cloud/devapps/api-explorer), or call it from your own script. With Centrex
installed, the terminal shows its path, permissions and fields without touching your org:

```sh
centrex describe getRoutingQueues
```

For a single change, the admin screens are often quicker than any prompt. Prompts pay off when the answer is spread
over many objects, as in 7, 8, 12 or 19.

## Read more

- [Find agents who are inactive in a queue](/centrex/blog/agents-inactive-in-queue/)
- [Service level by queue: how it is calculated](/centrex/blog/service-level-by-queue/)
- [Export Architect flows to YAML](/centrex/blog/export-architect-flow-yaml/)
- [Use Claude with Genesys Cloud: step-by-step guide](/centrex/claude/)
- [Create a queue with Claude, step by step](/centrex/blog/create-queue-with-claude/)
- Genesys: [About Genesys Cloud Copilot](https://help.genesys.cloud/articles/about-genesys-cloud-copilot/) and the
  [API Explorer](https://developer.genesys.cloud/devapps/api-explorer)
