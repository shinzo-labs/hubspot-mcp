#!/usr/bin/env node
/**
 * Test HubSpot Forms API - Diagnostic Script
 * Tests different API endpoints and form structures
 */

const ACCESS_TOKEN = process.env.HUBSPOT_ACCESS_TOKEN;
const BASE_URL = 'https://api.hubapi.com';

if (!ACCESS_TOKEN) {
  console.error('ERROR: HUBSPOT_ACCESS_TOKEN not set in environment');
  process.exit(1);
}

async function apiRequest(endpoint, method = 'GET', body = null) {
  const url = `${BASE_URL}${endpoint}`;
  console.log(`\n>> ${method} ${url}`);
  if (body) {
    console.log('Request body:', JSON.stringify(body, null, 2));
  }

  const options = {
    method,
    headers: {
      'Authorization': `Bearer ${ACCESS_TOKEN}`,
      'Content-Type': 'application/json',
    },
  };
  if (body) {
    options.body = JSON.stringify(body);
  }

  const response = await fetch(url, options);
  const text = await response.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    data = text;
  }

  console.log(`\n<< Response ${response.status}:`);
  console.log(typeof data === 'string' ? data : JSON.stringify(data, null, 2));

  return { ok: response.ok, status: response.status, data };
}

async function main() {
  console.log('='.repeat(60));
  console.log('HubSpot Forms API Diagnostic Test');
  console.log('='.repeat(60));

  // Test 1: Check what scopes we have
  console.log('\n\n--- TEST 1: Check Access Token Info ---');
  await apiRequest('/oauth/v1/access-tokens/' + ACCESS_TOKEN);

  // Test 2: List existing forms (v2)
  console.log('\n\n--- TEST 2: List Forms (v2 API) ---');
  const v2List = await apiRequest('/forms/v2/forms');

  // Test 3: List existing forms (v3)
  console.log('\n\n--- TEST 3: List Forms (v3 API) ---');
  await apiRequest('/marketing/v3/forms/');

  // Test 4: Try creating a minimal form with v2
  console.log('\n\n--- TEST 4: Create Minimal Form (v2 API) ---');
  const minimalFormV2 = {
    name: "Test Form " + Date.now(),
    submitText: "Submit",
    formFieldGroups: [
      {
        fields: [
          { name: "email", label: "Email", type: "string", fieldType: "text", required: true }
        ]
      }
    ]
  };
  await apiRequest('/forms/v2/forms', 'POST', minimalFormV2);

  // Test 5: Try creating with v3 Marketing API (minimal)
  console.log('\n\n--- TEST 5: Create Minimal Form (v3 Marketing API) ---');
  const minimalFormV3 = {
    name: "Test Form v3 " + Date.now(),
    formType: "hubspot",
    fieldGroups: [
      {
        groupType: "default_group",
        richTextType: "text",
        fields: [
          { objectTypeId: "0-1", name: "email", label: "Email", fieldType: "single_line_text", required: true }
        ]
      }
    ],
    configuration: {
      language: "en",
      createNewContactForNewEmail: true
    },
    legalConsentOptions: { type: "none" }
  };
  await apiRequest('/marketing/v3/forms/', 'POST', minimalFormV3);

  // Test 6: Check if portal has forms enabled
  console.log('\n\n--- TEST 6: Get Portal Info ---');
  await apiRequest('/integrations/v1/me');

  console.log('\n\n='.repeat(60));
  console.log('Diagnostic tests complete');
  console.log('='.repeat(60));
}

main().catch(console.error);
