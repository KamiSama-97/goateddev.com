---
title: "How to export an Architect flow to YAML, one or all of them"
description: "Four ways to export a Genesys Cloud Architect flow to YAML: the Architect screen, Archy, the export job API and CX as Code, and how to back up every flow."
date: 2026-12-29
headTitle: "Export an Architect flow to YAML: 4 ways"
---

To export one flow, open it in Architect, click the arrow next to **Save**, choose **Export flow** and set **Format**
to **YAML**. Genesys Cloud™ downloads a `.yaml` file and you are done. To export many flows, or to do it every night,
use the export job API, Archy or CX as Code.

## Which way fits your case

| Way | Good for | Keep in mind |
|---|---|---|
| Architect screen | One flow, now | By hand, flow by flow |
| Export job API | Scripts and backups | Three steps: create the job, wait, download |
| Archy | Teams that already publish with it | One flow per command |
| CX as Code (Terraform) | Orgs managed as code | Needs provider 1.61.0 or later |

If you read in a forum that no public API exports YAML, check the date.
[That answer is from 2021](https://community.genesys.com/discussion/export-flow-yaml-api). The export job is now
listed among the [Architect APIs](https://developer.genesys.cloud/routing/architect/).

## YAML or i3

The export dialog offers both, and they serve different purposes.

- **YAML** is text. You can read it, search it, compare two versions and keep it in Git.
- **i3** is the format that the **Import** option of the Architect screen
  [asks for](https://help.genesys.cloud/articles/import-export-call-flow/).

The catch is the way back. You export YAML from the screen, but Genesys documents
[Archy as the tool to import it again](https://help.genesys.cloud/articles/define-architect-flows-using-yaml/). If the
person who will restore the backup only uses the screen, keep an i3 copy as well.

Two details of the YAML file. **Include tracking ID details** is optional and adds the id of each action, which helps
to locate one of them. And content made with sequence builders comes out as an equivalent expression: it works the
same, but it is no longer a sequence.

## Export with the API

You need an OAuth client with `architect:jobExport:create` and `architect:jobExport:view`.

**1. Create the job** with `POST /api/v2/flows/export/jobs`:

```json
{
  "flows": [
    {
      "flow": { "id": "<flowId>", "version": "12.0" },
      "exportType": "Yaml",
      "fileName": "main-ivr-12"
    }
  ]
}
```

- `flow` takes an `id`, or a `name` together with a `type` such as `INBOUNDCALL`.
- `exportType` accepts `Yaml` (the default), `Architect` and `FlowInfoSpec`.
- `fileName` is optional: letters, numbers, hyphens and underscores, without the extension.

**2. Wait.** Repeat `GET /api/v2/flows/export/jobs/{jobId}`. The `status` goes through `Registered` and `Started`, and
ends in `Success` or `Failure`. When it fails, read `messages`.

**3. Download** the file from `downloadUrl`. It is a signed URL, so treat it as a secret: whoever has it needs no
other credential. If the job had several flows, the URL gives you a zip.

## Export with Archy

Archy is the Genesys command-line tool for flows, and it
[has exported YAML since version 1.4.0](https://developer.genesys.cloud/devapps/archy/faq):

```sh
archy export --flowName "Main IVR" --flowType inboundcall --exportType yaml --outputDir backup
```

Do not leave out `--exportType yaml`:
[the default is the `architect` format](https://community.genesys.com/discussion/export-existing-architect-callflows-into-yaml-using-archy),
according to the command help that Genesys posted in 2021. The same help says that `--flowVersion` defaults to `latest`,
which may be newer than the published version. Give the number when you want a particular one, and run
`archy export --help` to see what your version does.

## Back up every flow in the org

The idea is the same with any tool: list the flows, then export each one.

1. List them with `GET /api/v2/flows`, reading every page. Keep `id`, `name`, `type` and `publishedVersion`.
2. Decide what to save. A flow without `publishedVersion` has never been published or was unpublished; export it by
   giving its checked-in version.
3. Create the export jobs. One job accepts several flows.
4. Name the files with name, type and version (`fileName` in the API). **Two flows of different types can share a name**, and with Archy
   [one file would overwrite the other](https://developer.genesys.cloud/blog/2021-11-06-exporting-archy-flows-in-bulk/).
5. Save the files in a Git repository. The history then shows what changed between two backups.

That Genesys article builds the list of Archy commands with the Genesys Cloud CLI. If you use Terraform, the
[CX as Code export](https://developer.genesys.cloud/blog/2025-03-26-archy-export-cxascode/) downloads the YAML files
too, once you set `use_legacy_architect_flow_exporter` to `false`.

### What a flow backup does not contain

A flow file holds the flow. I found no official list of what it leaves out, but these things are separate resources in the
API, so plan their own copy:

- the rows of data tables;
- the audio of user prompts;
- queues, schedules, skills and data actions;
- the call or message route that sends contacts to the flow.

Try a restore in a test org before you trust the backup. That is when a missing queue or data action shows up.

## Export flows by asking Claude

[Centrex](/centrex/) gives Claude the export job as one read. Ask:

```text
Export to YAML every published inbound call flow.
Tell me how many there are, which files you wrote and which flows failed.
```

Claude lists the flows with `getFlows` and calls `postFlowsExportJobs` once per flow. Centrex creates the job, waits,
downloads the file and saves it as `<name>-<type>-<version>.yaml` in the `flows` folder of your org, on your computer.
From a terminal:

```sh
centrex exec postFlowsExportJobs --params '{"body":{"flows":[{"flow":{"id":"<flowId>"}}]}}'
```

- It exports the published version unless you give another in `flow.version`.
- It never overwrites a file. If the content is the same, it leaves the file alone; if it is different, it adds a
  number to the name.
- The answer has the path of the file, not its content, and the signed URL is never shown.
- Nothing changes in the org, so there is no plan to approve.

The limits: one flow per call, YAML only, and no scheduler. For a few dozen flows it is comfortable. For a nightly
backup of hundreds, a script against the API is the better tool.

## Put a YAML file back

Archy publishes YAML files. Centrex can do it as well, without Archy: `postFlowsJobs` goes through a plan that shows
the differences with the published flow, and it is
[published only when you approve](/centrex/docs/writing-safely/). Watch the name inside the file: with a different
name you create a new flow and the original stays as it was.

## Read more

- [A data action works in test and fails in the flow](/centrex/blog/data-action-fails-in-flow/)
- [Writing safely: exporting and publishing flow files](/centrex/docs/writing-safely/)
- [Connect Claude to Genesys Cloud](/centrex/claude/)
- [Genesys: Define Architect flows using YAML](https://help.genesys.cloud/articles/define-architect-flows-using-yaml/)
- [Genesys: Export Architect flows with CX as Code](https://developer.genesys.cloud/blog/2025-03-26-archy-export-cxascode/)
