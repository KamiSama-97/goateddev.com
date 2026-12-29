---
title: "Genesys Cloud service level by queue: the formula, the options and the exact query"
description: "How Genesys Cloud service level by queue is calculated, what abandons and flowouts change, and the exact API query to compare days without averaging badly."
date: 2026-12-29
headTitle: "Genesys Cloud service level by queue: exact query"
---

Genesys Cloud™ divides the interactions answered within the queue's target time by the interactions it decides to count. By
default it counts the answered ones plus the abandoned ones, and leaves out those that a flow or a transfer took out of the queue before an answer (flowouts). Three switches change that second number. If your figure does not match another report, look at the switches first.

To see it now, open **Queue Performance** in **Menu > Analytics > Analytics Workspace** and read the
[Service Level column](https://help.genesys.cloud/articles/queues-performance-summary-view/). It covers inbound interactions
only.

## The formula, in metrics

The [Genesys definition](https://help.genesys.cloud/glossary/service-level/), with the names used by the API:

```text
service level = (tAnswered - nOverSla) / (tAnswered + abandons counted + flowouts counted)
```

Each name stands for a count of interactions. `nOverSla` is the answered interactions that went over the target. The clock
starts when the interaction enters the queue and stops when an agent answers.

## What each switch does to the same day

The switches are in **Menu > Analytics > Analytics Settings**, on the
[Settings tab](https://help.genesys.cloud/articles/configure-contact-center-analytics-options/). They belong to the org, not
to one queue.

Take an invented day: 100 answered, 90 of them on time, 10 abandoned (4 of those very quickly) and 5 flowouts.

| Settings | Calculation | Service level |
|---|---|---|
| Default: abandons and short abandons in, flowouts out | 90 / (100 + 10) | 81.8% |
| Short abandons out | 90 / (100 + 10 - 4) | 84.9% |
| All abandons out | 90 / 100 | 90.0% |
| Default plus flowouts | 90 / (100 + 10 + 5) | 78.3% |

It is the same day and the same team, with almost twelve points between the extremes. Write down the settings next to any
service level you send to a client.

"Short" is also a setting. The limit is column A of the
[abandon intervals](https://help.genesys.cloud/articles/configure-contact-center-analytics-options/), 6 seconds by default.
Compare callbacks apart from calls. By default they use the standard answer time. Genesys describes
[an option of their own](https://help.genesys.cloud/glossary/service-level/), off by default, that measures from the request to the connection. In
December 2026 that page still announces it as coming soon.

## The exact query, day by day

Send this body to `POST /api/v2/analytics/conversations/aggregates/query`, operation
`postAnalyticsConversationsAggregatesQuery`, permission `analytics:conversationAggregate:view`:

```json
{
  "interval": "2026-12-14T00:00:00+01:00/2026-12-21T00:00:00+01:00",
  "granularity": "P1D",
  "timeZone": "Europe/Madrid",
  "groupBy": ["queueId"],
  "metrics": ["oServiceLevel", "oServiceTarget", "nOffered", "tAnswered", "nOverSla", "tAbandon", "tShortAbandon", "tFlowOut"],
  "filter": {
    "type": "and",
    "predicates": [
      { "dimension": "mediaType", "value": "voice" },
      { "dimension": "queueId", "value": "<queueId>" }
    ]
  }
}
```

- `interval` ends at the start of the day after the last one. Give it your time zone's offset, or the days will be cut at
  midnight UTC.
- `granularity` must [divide the interval evenly](https://developer.genesys.cloud/analyticsdatamanagement/analytics/aggregate/conversation/).
  Use `PT30M` or `PT1H` to look inside a day. The minimum is one minute, and the interval can hold
  [1,000 blocks at most](https://developer.genesys.cloud/analyticsdatamanagement/analytics/aggregate/).
- For all queues, remove the `queueId` predicate and keep `groupBy`. For some of them, Genesys advises [around 20 values per OR](https://developer.genesys.cloud/analyticsdatamanagement/analytics/aggregate/), and a query accepts no more than 100 predicates.

Asking for the parts together with `oServiceLevel` lets you redo the calculation under other settings without changing the org.

## Reading the answer

There is one group per queue and, inside it, one block per day. An example with invented values:

```json
{
  "metric": "oServiceLevel",
  "stats": { "ratio": 0.9, "numerator": 270, "denominator": 300 }
}
```

| Field | Meaning |
|---|---|
| `numerator` | Interactions answered within the target |
| `denominator` | Interactions counted, according to the switches |
| `ratio` | The service level. 0.9 is 90% |
| `target` | [The queue's service level target](https://developer.genesys.cloud/analyticsdatamanagement/analytics/metrics) |

In metrics that start with `t`, such as `tAnswered`, the number of interactions is in `count`. `sum` is milliseconds of
waiting, a frequent source of absurd percentages.

## Comparing days without fooling yourself

1. **Do not average percentages.** With invented numbers: Monday 380 of 400 (95%) and Sunday 10 of 20 (50%). The average says
   72.5%. The real figure is 390 of 420, 92.9%. Genesys also
   [adds the numerators and denominators](https://help.genesys.cloud/glossary/service-level/).
2. **Look at the volume.** Show the denominator next to the percentage. In a day with 8 calls, one is worth 12.5 points.
3. **Compare like with like.** Monday with other Mondays, and the same media type.
4. **Watch the night.** Waiting time
   [does not stop when the queue closes](https://help.genesys.cloud/glossary/service-level/). A call that waits overnight goes
   over the target and counts on the day it was answered.
5. **Check whether the target changed.** Read the current one with `getRoutingQueue`, in `mediaSettings.call.serviceLevel`:
   `durationMs` for the time and `percentage` for the goal, from 0 to 1. We could not confirm in the documentation whether a change
   recalculates past days, so note the date of every change.

## Letting Claude write the query

With [Centrex](/centrex/) you ask for the comparison and Claude fills in the ids and dates:

```text
Compare the voice service level of the Support queue for each day from 14 to 20 December, Madrid time.
Show answered, answered late, abandoned, short abandoned, numerator, denominator and percentage per day.
Give the week's total from the sums, not the average of the days.
```

Claude looks up the queue with `getRoutingQueues`, checks the metric names with `describe` and runs the query with `execute`.
Nothing is written. Ask to see the query it used, so that you can repeat it.

Two limits. We found no operation in the API catalog that reads the three switches: `getAnalyticsReportingSettings` returns
data masking options only. Check them on the screen, or compare the denominator with the parts. And Centrex answers when asked.
It is not a wallboard: for live monitoring use the
[Queues Activity Detail view](https://help.genesys.cloud/articles/queues-activity-detail-view/), and for a file every Monday,
the [scheduled export](https://help.genesys.cloud/articles/export-view-data/) of the performance views.

## Read more

- [Find agents who are inactive in a queue](/centrex/blog/agents-inactive-in-queue/)
- [Error 429 in the Genesys Cloud API: which limit you hit](/centrex/blog/api-429-rate-limit/)
- [Connect Claude to Genesys Cloud, step by step](/centrex/claude/)
- [Centrex compared with other options](/centrex/compare/)
- Genesys: [Service level](https://help.genesys.cloud/glossary/service-level/)
- Genesys: [Conversation aggregates](https://developer.genesys.cloud/analyticsdatamanagement/analytics/aggregate/conversation/)
