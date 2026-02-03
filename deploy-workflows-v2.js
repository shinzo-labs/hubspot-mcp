#!/usr/bin/env node
/**
 * Simply Seated HubSpot - Workflows Deployment v2
 * Creates automated workflows with correct API structure
 */

const ACCESS_TOKEN = process.env.HUBSPOT_ACCESS_TOKEN;
const BASE_URL = 'https://api.hubapi.com';

if (!ACCESS_TOKEN) {
  console.error('ERROR: HUBSPOT_ACCESS_TOKEN not set in environment');
  process.exit(1);
}

// Object Type IDs
const OBJECT_TYPES = {
  CONTACTS: '0-1',
  COMPANIES: '0-2',
  DEALS: '0-3',
  TICKETS: '0-5',
};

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

// Events Pipeline ID
const EVENTS_PIPELINE_ID = '1513152957';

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
  } else if (method === 'GET') {
    console.log('Data:', typeof data === 'string' ? data : JSON.stringify(data, null, 2).substring(0, 500) + '...');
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
// MAIN EXECUTION
// ============================================================================

async function main() {
  console.log('='.repeat(60));
  log('Simply Seated HubSpot - Workflows Deployment v2');
  console.log('='.repeat(60));

  // Step 1: List existing workflows to understand the structure
  log('\nSTEP 1: Fetching existing workflows to understand structure...');
  const listResult = await apiRequest('/automation/v4/flows');

  if (listResult.ok && listResult.data?.results?.length > 0) {
    log('\nExample workflow structure from existing workflows:');
    const example = listResult.data.results[0];
    console.log(JSON.stringify(example, null, 2));
  }

  // Step 2: Try creating a minimal workflow with required fields
  log('\nSTEP 2: Testing minimal workflow creation...');

  // Based on the error, we need: isEnabled, objectTypeId, flowType
  const minimalWorkflow = {
    name: "SS Test Workflow " + Date.now(),
    isEnabled: false,  // Start disabled for safety
    objectTypeId: OBJECT_TYPES.DEALS,
    flowType: "WORKFLOW",
  };

  const createResult = await apiRequest('/automation/v4/flows', 'POST', minimalWorkflow);

  if (createResult.ok) {
    log('\n✓ Minimal workflow created successfully!');
    log('Now we know the correct structure.');

    // Try to fetch it to see full structure
    if (createResult.data?.id) {
      log('\nFetching created workflow details...');
      await apiRequest(`/automation/v4/flows/${createResult.data.id}`);
    }
  } else {
    log('\n✗ Minimal workflow failed. Trying alternative structures...');

    // Try with additional fields
    const altWorkflow = {
      name: "SS Test Workflow Alt " + Date.now(),
      isEnabled: false,
      objectTypeId: OBJECT_TYPES.DEALS,
      flowType: "DRIP_DELAY",  // Try different flow types
      enrollmentCriteria: {
        filterBranch: {
          filterBranchOperator: "AND",
          filterBranchType: "OBJECT",
          filters: []
        }
      }
    };

    const altResult = await apiRequest('/automation/v4/flows', 'POST', altWorkflow);

    if (!altResult.ok) {
      // Try another structure
      const alt2Workflow = {
        name: "SS Test Workflow Alt2 " + Date.now(),
        isEnabled: false,
        objectTypeId: OBJECT_TYPES.DEALS,
        type: "DRIP_DELAY",
      };

      await apiRequest('/automation/v4/flows', 'POST', alt2Workflow);
    }
  }

  // Step 3: Check what flow types are available
  log('\nSTEP 3: Checking available workflow configuration...');

  // Try to get workflow schema or documentation
  await apiRequest('/automation/v4/flows/definitions');

  console.log('\n' + '='.repeat(60));
  log('DIAGNOSTIC COMPLETE');
  console.log('='.repeat(60));

  console.log(`
Based on results, the workflow API requires specific structure.
The required fields are: isEnabled, objectTypeId, flowType

If workflows still fail via API, create them manually in HubSpot:
1. Go to Automation > Workflows
2. Create "Deal-based" workflows
3. Set triggers for deal stage changes
4. Add actions (tasks, notifications, property updates)
`);
}

main().catch(console.error);
