#!/usr/bin/env node
/**
 * Simply Seated HubSpot - Workflows Deployment v6
 * Creates workflows with MANUAL enrollment, configure triggers in UI
 */

const ACCESS_TOKEN = process.env.HUBSPOT_ACCESS_TOKEN;
const BASE_URL = 'https://api.hubapi.com';

if (!ACCESS_TOKEN) {
  console.error('ERROR: HUBSPOT_ACCESS_TOKEN not set in environment');
  process.exit(1);
}

const OBJECT_TYPES = {
  CONTACTS: '0-1',
  COMPANIES: '0-2',
  DEALS: '0-3',
  TICKETS: '0-5',
};

async function apiRequest(endpoint, method = 'GET', body = null) {
  const url = `${BASE_URL}${endpoint}`;
  const options = {
    method,
    headers: {
      'Authorization': `Bearer ${ACCESS_TOKEN}`,
      'Content-Type': 'application/json',
    },
  };
  if (body) options.body = JSON.stringify(body);

  const response = await fetch(url, options);
  const text = await response.text();
  let data;
  try { data = JSON.parse(text); } catch { data = text; }

  return { ok: response.ok, status: response.status, data };
}

function log(msg) { console.log(`[${new Date().toISOString()}] ${msg}`); }

const WORKFLOWS = [
  {
    name: "SS - Deal Created Notification",
    objectTypeId: OBJECT_TYPES.DEALS,
    description: "Notify team when new deal created",
  },
  {
    name: "SS - Quote Issued Follow-up",
    objectTypeId: OBJECT_TYPES.DEALS,
    description: "Task 3 days after quote sent",
  },
  {
    name: "SS - Booking Confirmed Actions",
    objectTypeId: OBJECT_TYPES.DEALS,
    description: "Set confirmed + create prep task",
  },
  {
    name: "SS - Event Complete Follow-up",
    objectTypeId: OBJECT_TYPES.DEALS,
    description: "Feedback request after event",
  },
  {
    name: "SS - Lost Deal Analysis",
    objectTypeId: OBJECT_TYPES.DEALS,
    description: "Analyze lost opportunities",
  },
];

async function main() {
  console.log('='.repeat(60));
  log('Simply Seated - Workflows Deployment v6');
  console.log('='.repeat(60));

  const results = { created: 0, existed: 0, errors: 0 };

  // List existing workflows
  log('\nChecking existing workflows...');
  const listResult = await apiRequest('/automation/v4/flows');
  const existingNames = new Set();
  if (listResult.ok && listResult.data?.results) {
    for (const flow of listResult.data.results) {
      existingNames.add(flow.name);
    }
    log(`  Found ${listResult.data.results.length} existing workflows`);
  }

  // Create workflows with MANUAL enrollment
  log('\nCreating workflows (MANUAL enrollment)...');
  for (const wf of WORKFLOWS) {
    if (existingNames.has(wf.name)) {
      log(`  ~ Exists: ${wf.name}`);
      results.existed++;
      continue;
    }

    const flowBody = {
      name: wf.name,
      isEnabled: false,
      objectTypeId: wf.objectTypeId,
      type: "PLATFORM_FLOW",
      flowType: "WORKFLOW",
      enrollmentCriteria: {
        type: "MANUAL",
        shouldReEnroll: false,
      },
    };

    const result = await apiRequest('/automation/v4/flows', 'POST', flowBody);

    if (result.ok) {
      log(`  ✓ Created: ${wf.name} (ID: ${result.data?.id})`);
      results.created++;
    } else {
      log(`  ✗ Error: ${wf.name} - ${result.data?.message || JSON.stringify(result.data)}`);
      results.errors++;
    }

    await new Promise(r => setTimeout(r, 300));
  }

  // Summary
  console.log('\n' + '='.repeat(60));
  log('DEPLOYMENT COMPLETE');
  console.log('='.repeat(60));

  console.log(`
Summary:
  Created: ${results.created}
  Existed: ${results.existed}
  Errors:  ${results.errors}
`);

  // List all SS workflows
  log('All Simply Seated Workflows:');
  const finalList = await apiRequest('/automation/v4/flows');
  if (finalList.ok && finalList.data?.results) {
    const ssFlows = finalList.data.results.filter(f => f.name.startsWith('SS'));
    for (const flow of ssFlows) {
      log(`  - ${flow.name} (ID: ${flow.id})`);
    }
  }

  console.log(`
NEXT STEPS - Configure in HubSpot UI:

1. SS - Deal Created Notification
   Trigger: Deal is created, Pipeline = Events Pipeline
   Action: Send internal notification

2. SS - Quote Issued Follow-up
   Trigger: Deal stage = Quote Issued
   Action: Create task "Follow up on quote" (due 3 days)

3. SS - Booking Confirmed Actions
   Trigger: Deal stage = Booking Confirmed
   Actions:
     - Set property event_confirmed = Yes
     - Create task "Prepare for event"

4. SS - Event Complete Follow-up
   Trigger: Deal stage = Event Complete
   Action: Create task "Request feedback" (due 2 days)

5. SS - Lost Deal Analysis
   Trigger: Deal stage = Lost
   Action: Create task "Analyze lost deal"

Go to: HubSpot > Automation > Workflows
`);
}

main().catch(console.error);
