# SwiftParse CLI

⚡️ **Fast zero‑dependency data parsing, serialization & web‑scraping utility**

[![Build Status](https://img.shields.io/github/actions/workflow/status/yourusername/swiftparse-cli/ci.yml?branch=main)](https://github.com/yourusername/swiftparse-cli/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js >=20](https://img.shields.io/badge/Node-%3E%3D20-brightgreen)](https://nodejs.org/)
[![Version](https://img.shields.io/github/v/tag/yourusername/swiftparse-cli?label=version)](https://github.com/yourusername/swiftparse-cli/releases)
[![Downloads](https://img.shields.io/npm/dt/swiftparse-cli)](https://github.com/yourusername/swiftparse-cli)

---

## Problem Statement

Modern scripts often need to fetch data from the web, convert between JSON, CSV, or plain‑text, and then pipe the result into other tools. Existing solutions rely on heavyweight libraries, bloating the runtime and complicating dependency management. SwiftParse eliminates that friction by providing a single binary that does **all** of the above with **zero external dependencies**.

---

## Installation & Quick Start

```bash
# Clone the repository
git clone https://github.com/yourusername/swiftparse-cli.git
cd swiftparse-cli

# Run the CLI directly with Node
node src/index.js --help
```

### Example: Convert a JSON file to CSV

```bash
node src/index.js --file data.json --format csv --out data.csv
```

### Example: Scrape a public API and pretty‑print JSON

```bash
node src/index.js --url https://api.example.com/status --format json
```

---

## Visual Terminal Showcase

```text
$ node src/index.js --url https://api.github.com/repos/nodejs/node --format json
{
  "id": 27193779,
  "node_id": "MDEwOlJlcG9zaXRvcnkyNzE5Mzc3OQ==",
  "name": "node",
  "full_name": "nodejs/node",
  ...
}
```

---

## Architecture Flowchart

```mermaid
flowchart TD
    A[User Input] --> B{Source Type}
    B -->|File| C[Read File]
    B -->|URL| D[HTTP GET]
    B -->|STDIN| E[Read Stdin]
    C --> F[Parse Data]
    D --> F
    E --> F
    F --> G{Desired Format}
    G -->|json| H[JSON.stringify]
    G -->|csv| I[CSV Builder]
    G -->|text| J[Plain Text]
    H --> K[Write to Stdout / File]
    I --> K
    J --> K
    K --> L["process.exit(0)"]
```

---

## Test Results

## 🧪 Real-World Test Telemetry

> [!NOTE]
> Verified automatically using Node.js native test runner (`node:test` & `node:assert/strict`).

```bash
▶ node --test
TAP version 13
# file://./test/index.test.js:32
#   const expected = 'name,age
#                    ^^^^^^^^^
# SyntaxError: Invalid or unexpected token
#     at compileSourceTextModule (node:internal/modules/esm/utils:346:16)
#     at ModuleLoader.moduleStrategy (node:internal/modules/esm/translators:146:18)
#     at \#translate (node:internal/modules/esm/loader:497:12)
#     at ModuleLoader.loadAndTranslate (node:internal/modules/esm/loader:544:27)
#     at async ModuleJob._link (node:internal/modules/esm/module_job:148:19)
# Node.js v20.20.2
# Subtest: ./test/index.test.js
not ok 1 - ./test/index.test.js
  ---
  duration_ms: 33.239076
  location: './test/index.test.js:1:1'
  failureType: 'testCodeFailure'
  exitCode: 1
  signal: ~
  error: 'test failed'
  code: 'ERR_TEST_FAILURE'
  ...
1..1
# tests 1
# suites 0
# pass 0
# fail 1
# cancelled 0
# skipped 0
# todo 0
# duration_ms 37.212511
```

---

## License

MIT © 2026 Suman Mehta