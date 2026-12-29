---
title: "Genesys Cloud data action works in test but fails in the flow: what to check, in order"
description: "Your data action passes the test and takes the Failure path in Architect. Seven ordered checks: inputs, empty values, output contract, draft and more."
date: 2026-12-29
headTitle: "Genesys Cloud data action works in test, not in flow"
---

When a Genesys Cloud™ data action passes its test and takes the Failure path in Architect, suspect the input first.
The test ran with the value you typed; the flow sent something else: an empty string, a phone number with a prefix, a
name with a quote in it. A Genesys employee gave the same advice in the community in 2022:
[hard-code a known good value in the flow and try again](https://community.genesys.com/discussion/fail-data-actions-architect).

- **It works with the fixed value.** The problem is what the flow sends. Do checks 1 to 3.
- **It still fails.** The problem is the action, its version or its response. Go to checks 4 to 7.

## Read the error before you change anything

The Call Data Action step has [Failure Outputs](https://help.genesys.cloud/articles/call-data-action/): assign them to
variables and the flow keeps the error code and message. Write them to participant data while you investigate, together
with the inputs you sent. Leave personal data out.

The detail code tells you which side failed. Genesys describes
[these groups of errors](https://help.genesys.cloud/articles/data-action-fails-during-testing/):

| Code in the error | Where it broke | Look at |
| --- | --- | --- |
| `ACTION.AUTHENTICATION` | Signing in to the remote service | The credentials of the integration |
| `ACTION.PROCESSING` | Inside the data action | Templates that are not valid JSON, JSONPath, an action that no longer exists |
| `ACTION.REMOTE_ENDPOINT` | The service answered with an error, or its certificate was rejected | The status (404, 400...) and the value you sent |

A 404 from the remote endpoint can be a correct answer: the customer is not there. A search with no results
[takes the Failure path all the same](https://help.genesys.cloud/articles/data-action-fails-in-interaction-flows/), so the
flow needs a branch for "not found".

## The seven checks

### 1. Send the exact value the flow sends

Copy the value from participant data into the Test tab. `Call.Ani` is a classic: a Genesys employee explained in 2019 that it
[generally carries a `tel:` prefix](https://community.genesys.com/discussion/securedataaction-fails-in-architect-works-fine-in-test-gui),
and that actions tend to use `ToPhoneNumber(Call.Ani)` to remove it.

### 2. Test the empty value too

"No value" can travel in three ways, and the Test tab
[can reproduce each one](https://help.genesys.cloud/articles/test-data-actions-integrations/):

| What you do in the test | What is sent |
| --- | --- |
| Simple mode, field never touched | The field is left out |
| Simple mode, value typed and then deleted | `""` |
| JSON mode, field set to `""` | `""` |
| JSON mode, field set to `null` | `null` |
| JSON mode, field not written | The field is left out |

In the request template, `${input.name}` prints the variable's own name when the value is null, while
[`$!{input.name}` prints an empty string](https://help.genesys.cloud/articles/velocity-macros-data-actions/). Use the
second form for optional text.

### 3. Escape the inputs

A quote can break the JSON, and a space can break the URL. Genesys warns that
[unescaped variables make the action fail](https://help.genesys.cloud/articles/velocity-macros-data-actions/). Use
`$esc.jsonEncode()` in a JSON body and `$esc.uriEncode()` in the URL. The same page also mentions `$esc.url()`, but that one
turns a space into `+`, and `$esc.uriEncode()` turns it into `%20`.

### 4. Compare the types and the output contract

Input contracts accept only text, numbers, Booleans and null, with no nested objects, and output contracts
[do not support nested arrays](https://help.genesys.cloud/articles/add-contracts-custom-actions-integrations/).
[Most Genesys Cloud applications use flattened data](https://help.genesys.cloud/articles/test-data-actions-integrations/),
so keep **Flatten output** selected when you test. Then check that every
variable in the step has the type of the field it is bound to.

If the action succeeds but the variables arrive empty, the response does not match the contract. A trick from Genesys
staff (2021): [mark every output as required](https://community.genesys.com/discussion/data-action-output-empty-in-call-flow)
while you debug, so a missing value becomes a visible failure.

### 5. Give the translation map a default

When the service leaves a field out, the JSONPath finds nothing and the action fails. A default covers that case, but
[an explicit null does not use the default](https://help.genesys.cloud/135983/):

```json
{
  "translationMap": {
    "status": "$.status",
    "tier": "$.tier"
  },
  "translationMapDefaults": {
    "tier": "\"none\""
  },
  "successTemplate": "{\"status\": ${status}, \"tier\": ${tier}}"
}
```

Text values taken by the map already carry their quotes. Adding another pair in the success template
[produces invalid JSON](https://community.genesys.com/discussion/custom-data-action-timeout), as a Genesys employee showed in 2018.

### 6. Check that you tested the published version

The Test tab works on drafts and on published actions, and **Viewing** on the action's page
[switches between the two](https://help.genesys.cloud/141962). If you corrected the draft and saved it with Save Draft,
the published version is still the old one until you use Save & Publish. Contracts are fixed once published, so a
contract change means a new action, and a flow that points to it.

### 7. Check that the flow points to something that exists

A published flow can still reference
[an integration that was deactivated or an action that was deleted](https://help.genesys.cloud/articles/data-action-fails-in-interaction-flows/).
Update the step and publish the flow again.

If all seven pass, contact Customer Care with the conversation ID and the Correlation ID of the failure. In the test, the
Correlation ID [appears next to the total duration](https://help.genesys.cloud/articles/test-data-actions-integrations/).

## See the real run in replay mode

[Replay mode](https://help.genesys.cloud/articles/use-replay-mode-to-troubleshoot-an-architect-flow/) shows what
happened in a past execution. It needs historical execution data, which is
[off by default](https://help.genesys.cloud/articles/historical-execution-data-overview/): enable it, publish the flow
again and repeat the call. Only the level called All includes the inputs and outputs of each action.

## Ask Claude to compare the action and the flow

[Centrex](/centrex/) lets Claude read your org through the Platform API. This is useful for checks 3 to 7, which mean
reading several screens side by side:

```text
The data action "Get account status" works in test and fails in the flow "Main IVR".
Compare its published version with its draft, review the contract, templates and translation map,
export the flow and check the inputs and variable types of the step that calls it. Do not change anything.
```

| Question | Operation |
| --- | --- |
| Which action is it? | `getIntegrationsActions`, filtered by `name` |
| What is published? | `getIntegrationsAction` with `includeConfig` and `expand=contract` |
| What is in the draft? | `getIntegrationsActionDraft`, same parameters |
| Is the draft valid? | `getIntegrationsActionDraftValidation` |
| Which flows use it? | `getArchitectDependencytrackingConsumingresources`, with the `id` and `objectType` set to `DATAACTION` |
| What does the step send? | `postFlowsExportJobs`, which saves the flow as YAML |

Each of these runs without a plan because none of them changes the org. Two need more than a view permission: the draft
validation asks for `integrations:action:edit`, and the export for `architect:jobExport:create`. What comes back is a list of differences with
the field where each one is, for example (invented data) "the draft escapes `customerName`; the published version does
not".

Limits to know about:

- Claude reads the design. It does not see the value a caller typed in a past call unless the flow stored it.
- Testing through the API is `postIntegrationsActionTest`. Centrex treats it as a write, so it needs a plan and your
  approval. That is right: the test calls the real service, and an action that creates a ticket creates a ticket.
  The plan shows the call and the current action, but not the input values it will send. Ask Claude to write them out before
  you approve.
- A key typed by hand into a header is part of the configuration, and Claude would read it. Keep secrets in the
  credentials of the integration.

For one action and one flow, the Test tab and replay mode are enough. [Safe writes](/centrex/safe-writes/) explains what
happens if you then ask for the fix.

## Read more

- [Export Architect flows to YAML](/centrex/blog/export-architect-flow-yaml/)
- [Use Claude with Genesys Cloud: step-by-step guide](/centrex/claude/)
- [Writing safely: plan, then apply](/centrex/docs/writing-safely/)
- Genesys: [Data action fails in interaction flows](https://help.genesys.cloud/articles/data-action-fails-in-interaction-flows/)
- Genesys: [Test data actions for integrations](https://help.genesys.cloud/articles/test-data-actions-integrations/)
- Genesys: [Response configuration for data actions](https://help.genesys.cloud/135983/)
