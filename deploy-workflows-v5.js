#!/usr/bin/env node
/**
 * Simply Seated HubSpot - Workflows Deployment v5
 * Creates actual workflows with triggers and actions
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

// Deal stage IDs from Events Pipeline
const DEAL_STAGES = {
  INQUIRY_RECEIVED: '2516242920',
  IN_CONVERSATION: '2516242921',
  QUOTE_ISSUED: '2516242922',
  QUOTE_ACCEPTED: '2516242923',
  BOOKING_CONFIRMED: '2516242924',
  EVENT_COMPLETE: '2516242925',
  LOST: '2516242926',
};

const EVENTS_PIPELINE_ID = '1513152957';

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

// ============================================================================
// WORKFLOW DEFINITIONS
// ============================================================================

const WORKFLOWS = [
  {
    name: "SS - Deal Created Notification",
    objectTypeId: OBJECT_TYPES.DEALS,
    description: "Sends notification when a new deal is created in Events Pipeline",
    enrollmentCriteria: {
      shouldReEnroll: false,
      type: "FILTER_BRANCH",
      filterBranch: {
        filterBranchType: "AND",
        filterBranchOperator: "AND",
        filters: [
          {
            filterType: "PROPERTY",
            property: "pipeline",
            operation: {
              operationType: "ENUMERATION",
              operator: "IS_ANY_OF",
              values: [EVENTS_PIPELINE_ID]
            }
          }
        ]
      }
    }
  },
  {
    name: "SS - Quote Issued Follow-up",
    objectTypeId: OBJECT_TYPES.DEALS,
    description: "Creates follow-up task when deal reaches Quote Issued stage",
    enrollmentCriteria: {
      shouldReEnroll: false,
      type: "FILTER_BRANCH",
      filterBranch: {
        filterBranchType: "AND",
        filterBranchOperator: "AND",
        filters: [
          {
            filterType: "PROPERTY",
            property: "dealstage",
            operation: {
              operationType: "ENUMERATION",
              operator: "IS_ANY_OF",
              values: [DEAL_STAGES.QUOTE_ISSUED]
            }
          }
        ]
      }
    }
  },
  {
    name: "SS - Booking Confirmed Actions",
    objectTypeId: OBJECT_TYPES.DEALS,
    description: "Sets event_confirmed and creates prep task when booking confirmed",
    enrollmentCriteria: {
      shouldReEnroll: false,
      type: "FILTER_BRANCH",
      filterBranch: {
        filterBranchType: "AND",
        filterBranchOperator: "AND",
        filters: [
          {
            filterType: "PROPERTY",
            property: "dealstage",
            operation: {
              operationType: "ENUMERATION",
              operator: "IS_ANY_OF",
              values: [DEAL_STAGES.BOOKING_CONFIRMED]
            }
          }
        ]
      }
    }
  },
  {
    name: "SS - Event Complete Follow-up",
    objectTypeId: OBJECT_TYPES.DEALS,
    description: "Creates feedback request task after event completion",
    enrollmentCriteria: {
      shouldReEnroll: false,
      type: "FILTER_BRANCH",
      filterBranch: {
        filterBranchType: "AND",
        filterBranchOperator: "AND",
        filters: [
          {
            filterType: "PROPERTY",
            property: "dealstage",
            operation: {
              operationType: "ENUMERATION",
              operator: "IS_ANY_OF",
              values: [DEAL_STAGES.EVENT_COMPLETE]
            }
          }
        ]
      }
    }
  },
  {
    name: "SS - Lost Deal Analysis",
    objectTypeId: OBJECT_TYPES.DEALS,
    description: "Creates task to analyze lost deals",
    enrollmentCriteria: {
      shouldReEnroll: false,
      type: "FILTER_BRANCH",
      filterBranch: {
        filterBranchType: "AND",
        filterBranchOperator: "AND",
        filters: [
          {
            filterType: "PROPERTY",
            property: "dealstage",
            operation: {
              operationType: "ENUMERATION",
              operator: "IS_ANY_OF",
              values: [DEAL_STAGES.LOST]
            }
          }
        ]
      }
    }
  },
];

// ============================================================================
// MAIN EXECUTION
// ============================================================================

async function main() {
  console.log('='.repeat(60));
  log('Simply Seated - Workflows Deployment v5');
  console.log('='.repeat(60));

  const results = { created: 0, existed: 0, errors: 0 };

  // First, list existing workflows to avoid duplicates
  log('\nChecking existing workflows...');
  const listResult = await apiRequest('/automation/v4/flows');
  const existingNames = new Set();
  if (listResult.ok && listResult.data?.results) {
    for (const flow of listResult.data.results) {
      existingNames.add(flow.name);
    }
    log(`  Found ${listResult.data.results.length} existing workflows`);
  }

  // Create workflows
  log('\nCreating workflows...');
  for (const wf of WORKFLOWS) {
    if (existingNames.has(wf.name)) {
      log(`  ~ Exists: ${wf.name}`);
      results.existed++;
      continue;
    }

    const flowBody = {
      name: wf.name,
      isEnabled: false,  // Start disabled, enable after review
      objectTypeId: wf.objectTypeId,
      type: "PLATFORM_FLOW",
      flowType: "WORKFLOW",
      enrollmentCriteria: wf.enrollmentCriteria,
    };

    const result = await apiRequest('/automation/v4/flows', 'POST', flowBody);

    if (result.ok) {
      log(`  ✓ Created: ${wf.name} (ID: ${result.data?.id})`);
      results.created++;
    } else {
      log(`  ✗ Error: ${wf.name}`);
      log(`    ${result.data?.message || JSON.stringify(result.data)}`);
      results.errors++;
    }

    // Small delay between requests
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

Next Steps:
1. Go to HubSpot > Automation > Workflows
2. Open each workflow to add actions:
   - "Deal Created Notification" → Add: Send internal notification
   - "Quote Issued Follow-up" → Add: Create task (due in 3 days)
   - "Booking Confirmed Actions" → Add: Set property + Create task
   - "Event Complete Follow-up" → Add: Create task (due in 2 days)
   - "Lost Deal Analysis" → Add: Create task
3. Review enrollment criteria
4. Turn on each workflow when ready
`);

  // List all workflows
  log('\nAll Simply Seated Workflows:');
  const finalList = await apiRequest('/automation/v4/flows');
  if (finalList.ok && finalList.data?.results) {
    const ssFlows = finalList.data.results.filter(f => f.name.startsWith('SS'));
    for (const flow of ssFlows) {
      log(`  - ${flow.name} (ID: ${flow.id}) [${flow.isEnabled ? 'ENABLED' : 'DISABLED'}]`);
    }
  }
}

main().catch(console.error);
