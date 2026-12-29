---
title: "Genesys Cloud API 429 rate limit: what it means and how to stop hitting it"
description: "The documented Genesys Cloud API limits per token, what Retry-After tells you, which backoff to use, and how to get the same data with fewer calls."
date: 2026-12-29
headTitle: "Genesys Cloud API 429 rate limit: limits and fixes"
---

A 429 from the Genesys Cloud™ API means your request was refused because a limit was exceeded. Stop sending, read the
`Retry-After` header, wait that many seconds, and send again. That clears the error. To stop it coming back you need
to know which limit you hit, because there are many and the famous "300 per minute" is only one of them.

## Default limits worth knowing

These defaults come from the official [limits page](https://developer.genesys.cloud/organization/organization/limits),
read in December 2026.

| Limit | Default | Counted per |
|---|---|---|
| `token.rate.per.minute` | 300 requests a minute | token of a signed-in user (Authorization Code, PKCE, Implicit, SAML2) |
| `client.credentials.token.rate.per.minute` | 1,000 requests a minute | Client Credentials token |
| `client.credentials.rate.per.minute` | 3,000 requests a minute | Client Credentials client, all its tokens together |
| `user.rate.per.minute` | 180 requests a minute | token, on `api/v2/users/*` |
| `aggregates.rate.per.second` | 75 requests a second | analytics aggregate queries (the page does not say whether per token or per org) |
| `activity.rate.per.second` | 20 requests a second | analytics activity and observation queries (same doubt) |
| `details.jobs.concurrent.access.max` | 4 at once | analytics detail jobs |
| `ivrconfigs.rate.per.minute` | 100 writes a minute | organization, on call routes (IVRs) |

Two warnings about this table.

**The Client Credentials number moved twice in 2026.** Genesys raised the default from 300 to
[500 on October 19](https://community.genesys.com/discussion/raising-the-default-client-credentials-token-rate-limit) and from 500 to
[1,000 on December 4](https://community.genesys.com/discussion/raising-the-default-client-credentials-token-rate-limit-to-1-000-requests-per-minute).
The second announcement is the most recent and matches the limits page. The
[authorization overview](https://developer.genesys.cloud/authorization/platform-auth/) still said 300 when we read it, so treat that
figure as out of date. An org with its own override keeps it: read your value as shown below.

**The list is not complete.** Genesys says on the same page that some limits are not published. Trial and sandbox orgs
may also have lower ones.

## Read the response before you change any code

The [rate limits page](https://developer.genesys.cloud/platform/api/rate-limits) describes two things to look at:

- **`Retry-After`**: on every 429, in seconds. Requests sent before it runs out only keep you limited.
- **The `limit` object** in the body, present in most responses. It says which limit was triggered.

This example is built from the values a Genesys partner
[posted in the community](https://community.genesys.com/discussion/error-429-rate-limit-in-interaction-management-multiple-clients-affected)
in February 2026. We laid them out as JSON and left out the `contextId`:

```json
{
  "status": 429,
  "limit": {
    "key": "ui.token.rate.per.minute",
    "namespace": "micro.frontend",
    "value": 300
  }
}
```

The key tells you where to look. Here it points to the Genesys Cloud interface, not to an integration. The partner later
wrote that, according to Genesys, new permissions had raised the number of calls, and that removing the External Contacts > All
permission brought it down. The fix was in a role, not in a script.

If your code still reads headers such as `inin-ratelimit-count`, do not depend on them: the current page documents only
`Retry-After`. In the SDKs the header name is case-sensitive, so ask for exactly `Retry-After`.

## Retry rules that follow the documentation

| Response | Wait | Then |
|---|---|---|
| 429 | The seconds in `Retry-After`, with every other request on that token paused too | Send again |
| 502, 503, 504 | 3 seconds; after five minutes of failures 9; after ten minutes 27 | Send again until your tolerance for delay runs out |
| Any other error | Do not retry automatically | Fix the request |

The 3, 9 and 27 second steps are what Genesys recommends for the 5xx group. One caution of ours: after a 502 or 504 you
cannot be sure a POST was not processed. Check whether the resource exists before you create it again.

A common mistake is to run ten workers and let each one do its own waiting. The limit belongs to the token, so when one
worker gets a 429, all ten must stop.

## Make fewer calls

Waiting treats the symptom. This list removes the cause, most useful first:

1. **Ask for bigger pages.** Reading 1,000 users 25 at a time is 40 calls. At 100 per page it is 10.
2. **Replace loops with one query.** One `postAnalyticsConversationsAggregatesQuery` grouped by `queueId` replaces one call per queue.
3. **Use a job for bulk history.** `postAnalyticsConversationsDetailsJobs` returns up to 10,000 conversations per page; the
   synchronous query [stops at 100](https://developer.genesys.cloud/organization/organization/limits).
4. **Stop polling for state.** Genesys recommends its notification service for presence and conversation state.
5. **Cache what rarely changes**: queues, wrap-up codes, skills, divisions.
6. **Spread the rest.** 300 a minute is five a second. A steady four a second stays under that limit, though not under the 180 a minute of `api/v2/users/*`.
7. **Ask for more, last.** Some limits are marked configurable. Customer Care handles the request, so be ready
   to show what you already tried. `client.credentials.token.rate.per.minute` is configurable; `token.rate.per.minute` is not.

## See the limits of your own org

The API returns the values that apply to you. Two reads are enough:

- `getOrganizationsLimitsNamespace`, `GET /api/v2/organizations/limits/namespaces/{namespaceName}`: the effective limits.
  Use `platform.api` for the token limits.
- `postAnalyticsRatelimitsAggregatesQuery`, `POST /api/v2/analytics/ratelimits/aggregates/query`: how close you have come. It needs
  `analytics:rateLimitAggregate:view`.

A body for the second one, valid as it is once you change the dates:

```json
{
  "interval": "2026-12-14T00:00:00.000Z/2026-12-15T00:00:00.000Z",
  "granularity": "PT1H",
  "groupBy": ["namespace", "limitName"],
  "metrics": ["oRateLimitRecorded"]
}
```

In the answer, `max` is the estimated highest value. Data appears only when a limit reaches 90% of its maximum, and only for limits marked
"Operational Events Enabled" on the limits page. In the table above those are the first three; the analytics, users and IVR limits are
not marked, so an empty answer says nothing about them. Genesys calls the data
[a best-effort estimate](https://developer.genesys.cloud/analyticsdatamanagement/analytics/aggregate/rate-limit/), not proof
that a limit was or was not hit.

## Ask Claude which limit is closest

[Centrex](/centrex/) is an MCP server that lets Claude run those reads for you. In Claude Code:

```text
Which rate limits of my org came close to their maximum yesterday, hour by hour?
Compare them with the effective limits of the platform.api namespace.
```

Claude finds both operations with `search`, checks their fields with `describe`, and runs them with `execute`, which only
reads. No plan or approval is involved. You get a list of the limits that passed 90%, with the
highest recorded value beside the configured one, or an empty list if none did.

The same from a terminal:

```sh
centrex exec getOrganizationsLimitsNamespace --params '{"path":{"namespaceName":"platform.api"}}'
```

What Centrex does with a 429 of its own: it retries, honours `Retry-After` up to 60 seconds, and otherwise returns the
error with the number of seconds Genesys asked for.

What it cannot do: raise a limit, see which of your other integrations spent the calls, or make a badly written script
polite. It is also one more client of the API, and its requests count against its own token.

## Read more

- [Service level by queue: how it is calculated](/centrex/blog/service-level-by-queue/)
- [What Centrex is: the MCP server for Genesys Cloud](/centrex/mcp-server/)
- [Use Claude with Genesys Cloud: step-by-step guide](/centrex/claude/)
- Genesys: [Rate limits](https://developer.genesys.cloud/platform/api/rate-limits) and
  [Limits by namespace](https://developer.genesys.cloud/organization/organization/limits)
