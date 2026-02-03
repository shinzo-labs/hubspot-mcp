#!/usr/bin/env node
/**
 * Simply Seated HubSpot - Workflows Deployment v3
 * Testing with both type and flowType fields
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

const DEAL_STAGES = {
  INQUIRY_RECEIVED: '2516242920',
  IN_CONVERSATION: '2516242921',
  QUOTE_ISSUED: '2516242922',
  QUOTE_ACCEPTED: '2516242923',
  BOOKING_CONFIRMED: '2516242924',
  EVENT_COMPLETE: '2516242925',
  LOST: '2516242926',
};

async function apiRequest(endpoint, method = 'GET', body = null) {
  const url = `${BASE_URL}${endpoint}`;
  console.log(`\n>> ${method} ${url}`);

  const options = {
    method,
    headers: {
      'Authorization': `Bearer ${ACCESS_TOKEN}`,
      'Content-Type': 'application/json',
    },
  };
  if (body) {
    options.body = JSON.stringify(body);
    console.log('Request body:', JSON.stringify(body, null, 2));
  }

  const response = await fetch(url, options);
  const text = await response.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    data = text;
  }

  console.log(`<< Response ${response.status}`);
  if (!response.ok) {
    console.log('Error:', typeof data === 'string' ? data : JSON.stringify(data, null, 2));
  } else {
    console.log('Success:', typeof data === 'string' ? data : JSON.stringify(data, null, 2));
  }

  return { ok: response.ok, status: response.status, data };
}

function log(message) {
  console.log(`[${new Date().toISOString()}] ${message}`);
}

async function main() {
  console.log('='.repeat(60));
  log('Simply Seated HubSpot - Workflows Deployment v3');
  console.log('='.repeat(60));

  // Test with both type and flowType
  log('\nTesting with both type and flowType...');

  const testWorkflow = {
    name: "SS Test " + Date.now(),
    isEnabled: false,
    objectTypeId: OBJECT_TYPES.DEALS,
    type: "DRIP_DELAY",
    flowType: "WORKFLOW",
  };

  let result = await apiRequest('/automation/v4/flows', 'POST', testWorkflow);

  if (!result.ok) {
    // Try different type values
    log('\nTrying type: PROPERTY_VALUE...');
    testWorkflow.name = "SS Test PV " + Date.now();
    testWorkflow.type = "PROPERTY_VALUE";
    result = await apiRequest('/automation/v4/flows', 'POST', testWorkflow);
  }

  if (!result.ok) {
    log('\nTrying type: CONTACT_CREATE...');
    testWorkflow.name = "SS Test CC " + Date.now();
    testWorkflow.type = "CONTACT_CREATE";
    testWorkflow.objectTypeId = OBJECT_TYPES.CONTACTS;
    result = await apiRequest('/automation/v4/flows', 'POST', testWorkflow);
  }

  if (!result.ok) {
    // Try with actions array
    log('\nTrying with actions array...');
    const workflowWithActions = {
      name: "SS Test Actions " + Date.now(),
      isEnabled: false,
      objectTypeId: OBJECT_TYPES.DEALS,
      type: "DRIP_DELAY",
      flowType: "WORKFLOW",
      actions: []
    };
    result = await apiRequest('/automation/v4/flows', 'POST', workflowWithActions);
  }

  if (!result.ok) {
    // Try the v3 API instead
    log('\nTrying automation v3 API...');
    const v3Workflow = {
      name: "SS Test v3 " + Date.now(),
      type: "DEALS",
      enabled: false,
    };
    result = await apiRequest('/automation/v3/workflows', 'POST', v3Workflow);
  }

  // If successful, create the actual workflows
  if (result.ok) {
    log('\n✓ Found working structure! Creating Simply Seated workflows...');

    const workflows = [
      {
        name: "SS - New Inquiry Notification",
        description: "Notify team when new deal created",
      },
      {
        name: "SS - Quote Follow-up Task",
        description: "Create task 3 days after quote sent",
      },
      {
        name: "SS - Booking Confirmed",
        description: "Actions when booking confirmed",
      },
      {
        name: "SS - Event Complete Follow-up",
        description: "Create feedback task after event",
      },
    ];

    for (const wf of workflows) {
      const fullWorkflow = {
        ...result.data, // Use the structure that worked
        name: wf.name,
        isEnabled: false,
      };
      delete fullWorkflow.id;
      delete fullWorkflow.createdAt;
      delete fullWorkflow.updatedAt;

      await apiRequest('/automation/v4/flows', 'POST', fullWorkflow);
    }
  } else {
    console.log(`
============================================================
WORKFLOW API REQUIRES ADDITIONAL CONFIGURATION

The HubSpot Workflows API has strict requirements that may need
additional scopes or subscription level.

MANUAL WORKFLOW SETUP:
Go to HubSpot > Automation > Workflows and create these:

1. "SS - New Inquiry Notification"
   - Trigger: Deal is created
   - Filter: Pipeline = Events Pipeline
   - Action: Send internal notification

2. "SS - Quote Follow-up Task"
   - Trigger: Deal stage becomes "Quote Issued"
   - Action: Create task "Follow up on quote"
   - Task due: 3 days later

3. "SS - Booking Confirmed"
   - Trigger: Deal stage becomes "Booking Confirmed"
   - Actions:
     - Set property "event_confirmed" = Yes
     - Create task "Prepare for event" (due 7 days before event_date)

4. "SS - Event Complete Follow-up"
   - Trigger: Deal stage becomes "Event Complete"
   - Action: Create task "Request feedback" (due 2 days later)

5. "SS - Lost Deal Follow-up"
   - Trigger: Deal stage becomes "Lost"
   - Action: Create task "Follow up on lost deal reason"
============================================================
`);
  }

  console.log('\n' + '='.repeat(60));
  log('COMPLETE');
  console.log('='.repeat(60));
}

main().catch(console.error);
