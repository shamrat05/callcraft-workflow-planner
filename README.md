# CallCraft Studio workflow planner

A free workflow planner by CallCraft Studio, led by Shamrat. Map a business request to its owner and next action, test a failed handover, and export a Markdown brief for the team. No dependencies, account or network connection.

Use the [browser planner](https://callcraftstudio.com/tools/workflow-planner/) or run the same planning model locally with Node.js 20 or later.

## Run it

```sh
git clone https://github.com/shamrat05/callcraft-workflow-planner.git
cd callcraft-workflow-planner
node cli.mjs examples/approval.json > workflow-brief.md
node cli.mjs examples/approval.json --test-failure
npm test
```

Edit the example JSON to name the request, source, destination, owner, next action and reply for review. Supported request types are `enquiry`, `approval` and `support`. Use `-` as the filename to read JSON from standard input. `--json` prints a prepared planning record.

## Use the model

```js
import { createPlanRunner, planMarkdown } from './src/workflow-plan.mjs';

const plan = {
  type: 'approval',
  request: 'Supplier onboarding',
  source: 'Supplier request form',
  destination: 'Approval queue',
  owner: 'Purchasing',
  nextAction: 'Check the documents and approve or return the request',
  reply: 'Purchasing will review the request and confirm the decision.'
};

const runner = createPlanRunner();
runner.run(plan, { failConnection: true });
runner.retry();
runner.run(plan); // The existing record is returned; no second task.
const brief = planMarkdown(plan);
```

## What the planning states mean

A valid request starts as `ready` or `failed`. Retrying a failed connection prepares one task. Repeating identical plan data keeps the existing record, including a stopped or completed state. `stop()` removes the queued task; `complete()` closes a ready task. Returned snapshots cannot mutate the runner. `reset()` clears the current plan.

The model keeps one record in memory. It does not send messages, authenticate accounts, persist events or deduplicate a production event stream. For a real integration, agree the source event identifier, durable state, permissions, message approval and recovery owner. The exported brief includes these checks.

## Record the current workload

Use the CallCraft Studio [workflow cost calculator](https://callcraftstudio.com/tools/workflow-cost/) to record handling time and staff cost before changing a process. For a wider build, the [software decision guide](https://callcraftstudio.com/guides/customize-integrate-or-build-software/) compares native configuration, customization, integration and custom software.

When the brief is ready to build, [workflow automation](https://callcraftstudio.com/services/automation/) connects the route you mapped. If requests need their own queue and permissions, see [custom software and internal tools](https://callcraftstudio.com/services/internal-tools/) by CallCraft Studio.

Maintained by [Shamrat at CallCraft Studio](https://callcraftstudio.com/about/). Original planner code is released under the MIT license. This repository contains no client records, website source, artwork or fonts.
