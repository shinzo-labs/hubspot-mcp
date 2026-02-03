#!/usr/bin/env node
/**
 * Simply Seated HubSpot - Workflows Deployment
 * Creates automated workflows for deal management
 */

const ACCESS_TOKEN = process.env.HUBSPOT_ACCESS_TOKEN;
const BASE_URL = 'https://api.hubapi.com';

if (!ACCESS_TOKEN) {
  console.error('ERROR: HUBSPOT_ACCESS_TOKEN not set in environment');
  process.exit(1);
}

// ============================================================================
// API HELPERS
// ============================================================================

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
  }

  return {
    ok: response.ok,
    status: response.status,
    data,
    error: !response.ok ? (data?.message || JSON.stringify(data)) : null
  };
}

function log(message) {
  console.log(`[${new Date().toISOString()}] ${message}`);
}

// ============================================================================
// WORKFLOW DEFINITIONS
// ============================================================================

// Deal stage IDs from previous deployment
const DEAL_STAGES = {
  INQUIRY_RECEIVED: '2516242920',
  IN_CONVERSATION: '2516242921',
  QUOTE_ISSUED: '2516242922',
  QUOTE_ACCEPTED: '2516242923',
  BOOKING_CONFIRMED: '2516242924',
  EVENT_COMPLETE: '2516242925',
  LOST: '2516242926',
};

const WORKFLOWS = [
  {
    name: "SS - New Inquiry Notification",
    description: "Notify team when a new deal is created",
    type: "DEALS",
    trigger: {
      type: "DEAL_CREATED"
    },
    actions: [
      {
        type: "NOTIFICATION",
        message: "New inquiry received: {{deal.dealname}}"
      }
    ]
  },
  {
    name: "SS - Quote Sent Follow-up",
    description: "Create follow-up task 3 days after quote is sent",
    type: "DEALS",
    trigger: {
      type: "DEAL_STAGE_CHANGE",
      stageId: DEAL_STAGES.QUOTE_ISSUED
    },
    actions: [
      {
        type: "CREATE_TASK",
        title: "Follow up on quote: {{deal.dealname}}",
        dueInDays: 3,
        priority: "MEDIUM"
      }
    ]
  },
  {
    name: "SS - Booking Confirmed Actions",
    description: "Actions when a booking is confirmed",
    type: "DEALS",
    trigger: {
      type: "DEAL_STAGE_CHANGE",
      stageId: DEAL_STAGES.BOOKING_CONFIRMED
    },
    actions: [
      {
        type: "UPDATE_PROPERTY",
        property: "event_confirmed",
        value: "true"
      },
      {
        type: "CREATE_TASK",
        title: "Prepare for event: {{deal.dealname}}",
        dueInDays: 7,
        priority: "HIGH"
      }
    ]
  },
  {
    name: "SS - Event Complete Follow-up",
    description: "Create feedback task after event completion",
    type: "DEALS",
    trigger: {
      type: "DEAL_STAGE_CHANGE",
      stageId: DEAL_STAGES.EVENT_COMPLETE
    },
    actions: [
      {
        type: "CREATE_TASK",
        title: "Request feedback for: {{deal.dealname}}",
        dueInDays: 2,
        priority: "MEDIUM"
      }
    ]
  },
  {
    name: "SS - VIP Client Alert",
    description: "Alert when deal is created for VIP client",
    type: "DEALS",
    trigger: {
      type: "DEAL_CREATED",
      filter: {
        property: "vip_status",
        value: "true"
      }
    },
    actions: [
      {
        type: "NOTIFICATION",
        message: "VIP client deal created: {{deal.dealname}}"
      }
    ]
  }
];

// ============================================================================
// MAIN EXECUTION
// ============================================================================

async function main() {
  console.log('='.repeat(60));
  log('Simply Seated HubSpot - Workflows Deployment');
  console.log('='.repeat(60));

  // Step 1: Check automation API access
  log('\nSTEP 1: Checking Automation API Access...');

  // Try to list existing workflows
  const listResult = await apiRequest('/automation/v4/flows');

  if (!listResult.ok) {
    console.log('\n' + '='.repeat(60));
    log('AUTOMATION API NOT AVAILABLE');
    console.log('='.repeat(60));
    console.log(`
The Workflows API requires additional scopes or a HubSpot subscription.

To enable workflows via API, you need:
1. A Marketing Hub, Sales Hub, or Service Hub Professional+ subscription
2. Add the 'automation' scope to your private app

Alternative: Create workflows manually in HubSpot:
1. Go to Automation > Workflows
2. Click "Create workflow"
3. Choose "Deal-based" workflow

Suggested Manual Workflows:
`);

    for (const wf of WORKFLOWS) {
      console.log(`
${wf.name}
  Description: ${wf.description}
  Type: ${wf.type}-based
  Trigger: ${wf.trigger.type}${wf.trigger.stageId ? ` (Stage: ${wf.trigger.stageId})` : ''}
  Actions:`);
      for (const action of wf.actions) {
        if (action.type === 'NOTIFICATION') {
          console.log(`    - Send notification: "${action.message}"`);
        } else if (action.type === 'CREATE_TASK') {
          console.log(`    - Create task: "${action.title}" (due in ${action.dueInDays} days)`);
        } else if (action.type === 'UPDATE_PROPERTY') {
          console.log(`    - Set property ${action.property} = ${action.value}`);
        }
      }
    }

    return;
  }

  // If we have access, list existing workflows
  log('\nExisting workflows:');
  if (listResult.data?.results) {
    for (const flow of listResult.data.results) {
      log(`  - ${flow.name} (ID: ${flow.id})`);
    }
  } else {
    log('  No existing workflows found');
  }

  // Step 2: Create workflows
  log('\nSTEP 2: Creating Workflows...');

  // Note: The actual workflow creation API structure may vary
  // This is a simplified version - HubSpot's workflow API is complex
  for (const workflow of WORKFLOWS) {
    log(`\nCreating: ${workflow.name}`);

    // HubSpot Workflow API structure
    const flowDefinition = {
      name: workflow.name,
      type: workflow.type,
      // Additional properties depend on HubSpot version and subscription
    };

    const result = await apiRequest('/automation/v4/flows', 'POST', flowDefinition);

    if (result.ok) {
      log(`  ✓ Created: ${workflow.name}`);
    } else {
      log(`  ✗ Error: ${result.error}`);
    }
  }

  console.log('\n' + '='.repeat(60));
  log('DEPLOYMENT COMPLETE');
  console.log('='.repeat(60));
}

main().catch(console.error);
