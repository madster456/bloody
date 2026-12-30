---
title: OpenTelemetry
description: See builds, requests and problems in Jaeger, Grafana or any other place that takes OpenTelemetry.
icon: layers
keywords: [otel, observability, tracing, metrics, logs, monitoring]
---

`bloody` tells an OpenTelemetry collector what `build`, `check`, `dev` and `preview` do: as traces, metrics and logs. It sends nothing until
you say where to. [A site in Blood](site-in-blood.md) gets this from the package `bloody.otel`, and has none of its code without it.

It is about making the site, not about its readers. A built site is files, so what readers do is in the logs of your host, or in
[a script for counting visits](deploy.md#analytics-and-other-tags).

## With a `bloody.json`

The program `bloody` has it built in. Say where to send it, and that is all:

```sh
OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318 bloody build
```

[Start something that listens](#start-something-that-listens) has a collector to try it with.

## In a site in Blood

:::steps
### Add the package

Add this to the site's `package.blood`, and run `blood pkg lock`:

```blood title="docs/package.blood" nocheck
Package {
    name: "docs"
    deps: [
        // After the ones that are there:
        Dep {
            name: "bloody.otel"
            source: .Git { url: "https://github.com/madster456/bloody.git", tag: "v0.3.3", path: "packages/otel" }
            caps: [.Clock, .Env, .Fs, .Net, .Process, .Random, .Scheduler, .Stdio]
        }
    ]
    grants: [
        Grant { via: ["bloody.otel", "http"], caps: [.Clock, .Fs, .Net, .Process, .Random, .Scheduler] }
        Grant { via: ["bloody.otel", "http", "schedule"], caps: [.Clock] }
        Grant { via: ["bloody.otel", "http", "tls"], caps: [.Fs] }
        Grant { via: ["bloody.otel", "http", "tls.io"], caps: [.Fs, .Net] }
        Grant { via: ["bloody.otel", "otel"], caps: [.Clock, .Env, .Random] }
    ]
}
```

It sends with Blood's own HTTP client, and the grants say what that may use.

### Run the site with it

Hand your `Site` to `bloody.otel.run` where you handed it to `bloody.run`:

```blood title="docs/main.blood" deps=bloody
namespace docs

pub fn main() -> u8 needs { bloody.System } {
    let site = bloody.Site { title: "Tidy", theme: bloody.ui.theme() }
    bloody.run(site) // [!code --]
    provide { bloody.otel.Host } { bloody.otel.run(site) } // [!code ++]
}
```

Every command works as before.

### Start something that listens

Jaeger shows traces. It takes no metrics and no logs, so leave those out:

```sh
docker run --rm -p 16686:16686 -p 4318:4318 cr.jaegertracing.io/jaegertracing/jaeger:2.23.0
```

```sh
export OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318
export OTEL_METRICS_EXPORTER=none OTEL_LOGS_EXPORTER=none
blood run -- build
```

A line at the end of the build says what was sent, and which trace it is. Find it at `http://localhost:16686`, under the title of your site.

For all three, Grafana has an image with a place for each, `grafana/otel-lgtm`. It listens on the same port, and shows them on port 3000.
:::

To look without a collector, print it: `OTEL_TRACES_EXPORTER=console blood run -- build`.

If your site has [a copy of the packages](site-in-blood.md#change-the-framework-itself), copy `packages/otel` out of the checkout too, since
`--from` leaves it out. Then the line in `deps` has no `source`, and the grants are the ones in the checkout's `workspace.blood`.

## What is sent

### Traces

A build or a check is one trace. A span in it that failed has the status "error", and the message as an `exception` event.

| Span | What it covers |
|---|---|
| `build`, `check` | The whole command, with the counts of the metrics below as attributes |
| `history` | Asking Git for the days pages changed |
| `read`, `tree` | Reading the content, and making the sidebar of it |
| `render` | All pages, from Markdown to HTML |
| `page` | One of them: `bloody.page.url` and `bloody.page.file` |
| `links`, `search` | Checking the links, and making the search index |
| `write` | Writing the files, with `media` for the pictures in it |
| `public`, `sweep` | Copying `public`, and removing files of an earlier build |

`dev` and `preview` have a trace for each request, and `dev` one for what it does by itself:

| Span | What it covers |
|---|---|
| `GET /docs/{page}` and the like | A request, with the attributes that OpenTelemetry names for a server: `http.request.method`, `http.route`, `url.path`, `http.response.status_code` and `http.response.body.size` |
| `load`, `reload` | Reading the content at the start, and after you saved something |
| `links` | Checking the links after that |

A request that has a `traceparent` header goes on with the trace of whoever sent it. Its answer names the trace in the header
`Server-Timing`, for scripts in the browser.

### Metrics

| Metric | Unit | Of |
|---|---|---|
| `bloody.build.duration` | s | The last `build` or `check`, with `bloody.outcome`: `ok` or `failed` |
| `bloody.pages`, `bloody.search_records` | | The site |
| `bloody.files`, `bloody.size` | files, bytes | What the last build wrote |
| `bloody.files_removed` | | Files of an earlier build that are gone |
| `bloody.problems` | | What `check` and `dev` found |
| `bloody.page.render.duration` | s | Every page that was rendered, as a histogram |
| `http.server.request.duration` | s | Every request, as a histogram, for each method, route and status |

Each has `bloody.command`, but for the last.

### Logs

Each line that Bloody prints about the site, as a record with a severity: `INFO`, `WARN` for a note and `ERROR` for a problem. It has the
file and the line it is about, and the trace it belongs to.

### What is never sent

The text of your pages, their titles, what somebody searched for, or the query of an address. What is sent has the addresses and file
names of pages, counts, times, the sizes of answers and the messages above, which can quote the link or the setting that is wrong.

## Settings

They are OpenTelemetry's [standard variables](https://opentelemetry.io/docs/specs/otel/configuration/sdk-environment-variables/):

| Variable | |
|---|---|
| `OTEL_EXPORTER_OTLP_ENDPOINT` | Where to send, such as `http://localhost:4318`. Without it, or the next, nothing is sent |
| `OTEL_EXPORTER_OTLP_TRACES_ENDPOINT`, `_METRICS_`, `_LOGS_` | The whole address for one of the three |
| `OTEL_EXPORTER_OTLP_HEADERS` | Headers to send along, such as `api-key=secret`. Bloody never prints them |
| `OTEL_EXPORTER_OTLP_PROTOCOL` | `http/protobuf`, the default, or `http/json` |
| `OTEL_EXPORTER_OTLP_COMPRESSION` | `gzip` or `none`, the default |
| `OTEL_EXPORTER_OTLP_TIMEOUT` | Milliseconds to wait for an answer. 2000 |
| `OTEL_TRACES_EXPORTER`, `OTEL_METRICS_EXPORTER`, `OTEL_LOGS_EXPORTER` | `otlp`, `console` or `none`, or two with a comma |
| `OTEL_SERVICE_NAME` | The name it is shown under. The title of the site |
| `OTEL_RESOURCE_ATTRIBUTES` | More about where it runs, such as `deployment.environment.name=ci` |
| `OTEL_TRACES_SAMPLER`, `OTEL_TRACES_SAMPLER_ARG` | Which traces to keep. `parentbased_always_on`, which is all of them |
| `OTEL_METRIC_EXPORT_INTERVAL` | Milliseconds between two sendings of the metrics of a server. 60000 |
| `OTEL_BSP_SCHEDULE_DELAY` | Milliseconds between two sendings of the rest. 5000 |
| `OTEL_BSP_MAX_QUEUE_SIZE`, `OTEL_BLRP_MAX_QUEUE_SIZE` | How many spans, and how many log records, can wait to be sent. 16384 |
| `OTEL_SDK_DISABLED` | `true` turns all of it off |

Those for the headers, the protocol, the compression and the timeout can be set for one of the three as well, as in
`OTEL_EXPORTER_OTLP_TRACES_HEADERS`.

Three things differ from the standard. Without an address it does not try `localhost`, it waits 2 seconds and not 10, and it keeps up to
16384 spans, so that every page of a big site has one.

gRPC, which collectors take on port 4317, is not supported.

:::warning[Send to a collector near you]
An address can start with `https://`, but Blood says of its TLS that nobody has audited it yet. If you send a key, send it to a collector
on the same machine or network over `http://`, and let that pass everything on.
:::

## In CI

A build takes its place in the trace of the job it is a part of when `TRACEPARENT` names that, as tools that trace CI set it:

```yaml
- name: Build the site
  run: blood run -- build
  env:
    TRACEPARENT: ${{ steps.trace.outputs.traceparent }}
    OTEL_EXPORTER_OTLP_ENDPOINT: http://collector.internal:4318
```

## When the collector does not answer

The site is built all the same, with the same exit status, and a line says what was not sent:

```console
$ blood run -- build
bloody: wrote 4 pages and 8 search records to out/ in 6 ms
bloody: telemetry: http://localhost:4318 did not take the connection, so 15 spans, 8 metrics and 1 log record were not sent
```

A collector that is slow costs a build the time limit once, 2 seconds. One that is busy, and answers with 429 or 503, is asked again
three times within it.

A server sends in the background, and no request waits for that. It keeps what it could not send, tries again after 1 second, then 2, and so on up to
30, and says when the collector is back. What does not fit is dropped and counted.

What is sent has been held against the rules of the protocol, and read with the code that OpenTelemetry's JavaScript packages use. We
have not run it against Jaeger or Grafana yet.

## Something other than OpenTelemetry

The package hangs on `bloody.Watch`, a service that is told what the framework does, and yours can too. This one prints each page as it
is rendered:

```blood title="docs/main.blood" deps=bloody
namespace docs

layer Loud: bloody.Watch needs { std.sys.Stdio } {
    fn page(url: str, file: str) -> u64 {
        std.sys.Stdio.eprintln("$url from $file")
        0
    }
}

pub fn main() -> u8 needs { bloody.System } {
    provide { Loud } { bloody.run(bloody.Site { title: "Tidy", theme: bloody.ui.theme() }) }
}
```

[Building and serving](/docs/api/run#Watch) lists what it is told.
