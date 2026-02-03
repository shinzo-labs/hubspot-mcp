#!/usr/bin/env node
/**
 * Simply Seated HubSpot - Workflows Deployment v4
 * Using correct types: CONTACT_FLOW, PLATFORM_FLOW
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
    console.log('Body:', JSON.stringify(body, null, 2));
  }

  const response = await fetch(url, options);
  const text = await response.text();
  let data;
  try { data = JSON.parse(text); } catch { data = text; }

  console.log(`<< ${response.status}:`, JSON.stringify(data, null, 2));
  return { ok: response.ok, status: response.status, data };
}

function log(msg) { console.log(`[${new Date().toISOString()}] ${msg}`); }

async function main() {
  console.log('='.repeat(60));
  log('Workflows Deployment v4 - Using PLATFORM_FLOW');
  console.log('='.repeat(60));

  // Test 1: PLATFORM_FLOW with deals
  log('\nTest 1: PLATFORM_FLOW for deals...');
  let result = await apiRequest('/automation/v4/flows', 'POST', {
    name: "SS Test PF " + Date.now(),
    isEnabled: false,
    objectTypeId: OBJECT_TYPES.DEALS,
    type: "PLATFORM_FLOW",
    flowType: "WORKFLOW",
  });

  // Test 2: CONTACT_FLOW with contacts
  if (!result.ok) {
    log('\nTest 2: CONTACT_FLOW for contacts...');
    result = await apiRequest('/automation/v4/flows', 'POST', {
      name: "SS Test CF " + Date.now(),
      isEnabled: false,
      objectTypeId: OBJECT_TYPES.CONTACTS,
      type: "CONTACT_FLOW",
      flowType: "WORKFLOW",
    });
  }

  // Test 3: v3 API with DRIP_DELAY
  if (!result.ok) {
    log('\nTest 3: v3 API with DRIP_DELAY...');
    result = await apiRequest('/automation/v3/workflows', 'POST', {
      name: "SS Test v3 " + Date.now(),
      type: "DRIP_DELAY",
      enabled: false,
      insertedAt: 0,
      enrollOnCriteriaUpdate: false,
      onlyExecOnBizDays: false,
      listening: false,
      nurtureTimeRange: { enabled: false },
      enrollmentCriteria: {
        listId: 0,
        type: "CONTACT_PROPERTY_UPDATE"
      }
    });
  }

  if (result.ok) {
    log('\n✓ SUCCESS! Workflow created.');
    log('Structure found - now creating Simply Seated workflows...');
  } else {
    log('\n✗ All attempts failed.');
    log('\nThe workflow API may require:');
    log('  - Marketing Hub Professional or higher');
    log('  - Additional scopes on the private app');
    log('\nPlease create workflows manually in HubSpot UI.');
  }

  console.log('\n' + '='.repeat(60));
}

main().catch(console.error);
