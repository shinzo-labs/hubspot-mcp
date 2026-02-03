#!/usr/bin/env node
/**
 * Simply Seated HubSpot - Forms Deployment (v6)
 * Uses exact structure from successful test
 */

const ACCESS_TOKEN = process.env.HUBSPOT_ACCESS_TOKEN;
const BASE_URL = 'https://api.hubapi.com';

if (!ACCESS_TOKEN) {
  console.error('ERROR: HUBSPOT_ACCESS_TOKEN not set in environment');
  process.exit(1);
}

// ============================================================================
// FORMS CONFIGURATION - Using exact structure that worked in test
// ============================================================================
const FORMS = [
  {
    name: "Simply Seated - Product Inquiry",
    submitText: "Submit Inquiry",
    inlineMessage: "Thank you for your inquiry! Our team will be in touch within 24 hours.",
    formFieldGroups: [
      {
        fields: [
          { name: "firstname", label: "First Name", type: "string", fieldType: "text", required: true },
        ]
      },
      {
        fields: [
          { name: "lastname", label: "Last Name", type: "string", fieldType: "text", required: true },
        ]
      },
      {
        fields: [
          { name: "email", label: "Email", type: "string", fieldType: "text", required: true },
        ]
      },
      {
        fields: [
          { name: "phone", label: "Phone", type: "string", fieldType: "phonenumber", required: true },
        ]
      },
      {
        fields: [
          { name: "message", label: "Message", type: "string", fieldType: "textarea", required: false },
        ]
      }
    ]
  },
  {
    name: "Simply Seated - Contact Us",
    submitText: "Contact Us",
    inlineMessage: "Thank you for contacting Simply Seated! We'll respond shortly.",
    formFieldGroups: [
      {
        fields: [
          { name: "firstname", label: "First Name", type: "string", fieldType: "text", required: true },
        ]
      },
      {
        fields: [
          { name: "lastname", label: "Last Name", type: "string", fieldType: "text", required: true },
        ]
      },
      {
        fields: [
          { name: "email", label: "Email", type: "string", fieldType: "text", required: true },
        ]
      },
      {
        fields: [
          { name: "phone", label: "Phone", type: "string", fieldType: "phonenumber", required: true },
        ]
      },
      {
        fields: [
          { name: "message", label: "Message", type: "string", fieldType: "textarea", required: true },
        ]
      }
    ]
  },
  {
    name: "Simply Seated - Event Design & Styling",
    submitText: "Submit",
    inlineMessage: "Thank you for your styling inquiry! Our design team will be in touch soon.",
    formFieldGroups: [
      {
        fields: [
          { name: "firstname", label: "First Name", type: "string", fieldType: "text", required: true },
        ]
      },
      {
        fields: [
          { name: "lastname", label: "Last Name", type: "string", fieldType: "text", required: true },
        ]
      },
      {
        fields: [
          { name: "email", label: "Email", type: "string", fieldType: "text", required: true },
        ]
      },
      {
        fields: [
          { name: "phone", label: "Phone", type: "string", fieldType: "phonenumber", required: true },
        ]
      },
      {
        fields: [
          { name: "company", label: "Company", type: "string", fieldType: "text", required: false },
        ]
      },
      {
        fields: [
          { name: "message", label: "Event Details", type: "string", fieldType: "textarea", required: true },
        ]
      }
    ]
  },
  {
    name: "Simply Seated - Exhibitions",
    submitText: "Submit",
    inlineMessage: "Thank you for your exhibition inquiry! Our events team will contact you shortly.",
    formFieldGroups: [
      {
        fields: [
          { name: "firstname", label: "First Name", type: "string", fieldType: "text", required: true },
        ]
      },
      {
        fields: [
          { name: "lastname", label: "Last Name", type: "string", fieldType: "text", required: true },
        ]
      },
      {
        fields: [
          { name: "email", label: "Email", type: "string", fieldType: "text", required: true },
        ]
      },
      {
        fields: [
          { name: "phone", label: "Phone", type: "string", fieldType: "phonenumber", required: true },
        ]
      },
      {
        fields: [
          { name: "company", label: "Company/Brand", type: "string", fieldType: "text", required: true },
        ]
      },
      {
        fields: [
          { name: "message", label: "Project Brief", type: "string", fieldType: "textarea", required: false },
        ]
      }
    ]
  },
  {
    name: "Simply Seated - Print & Signage",
    submitText: "Submit",
    inlineMessage: "Thank you for your print & signage inquiry!",
    formFieldGroups: [
      {
        fields: [
          { name: "firstname", label: "First Name", type: "string", fieldType: "text", required: true },
        ]
      },
      {
        fields: [
          { name: "lastname", label: "Last Name", type: "string", fieldType: "text", required: true },
        ]
      },
      {
        fields: [
          { name: "email", label: "Email", type: "string", fieldType: "text", required: true },
        ]
      },
      {
        fields: [
          { name: "phone", label: "Phone", type: "string", fieldType: "phonenumber", required: true },
        ]
      },
      {
        fields: [
          { name: "company", label: "Company", type: "string", fieldType: "text", required: false },
        ]
      },
      {
        fields: [
          { name: "message", label: "Project Details", type: "string", fieldType: "textarea", required: true },
        ]
      }
    ]
  },
  {
    name: "Simply Seated - Draping",
    submitText: "Submit",
    inlineMessage: "Thank you for your draping inquiry! Our team will be in touch.",
    formFieldGroups: [
      {
        fields: [
          { name: "firstname", label: "First Name", type: "string", fieldType: "text", required: true },
        ]
      },
      {
        fields: [
          { name: "lastname", label: "Last Name", type: "string", fieldType: "text", required: true },
        ]
      },
      {
        fields: [
          { name: "email", label: "Email", type: "string", fieldType: "text", required: true },
        ]
      },
      {
        fields: [
          { name: "phone", label: "Phone", type: "string", fieldType: "phonenumber", required: true },
        ]
      },
      {
        fields: [
          { name: "message", label: "Draping Requirements", type: "string", fieldType: "textarea", required: true },
        ]
      }
    ]
  },
];

// ============================================================================
// API HELPERS
// ============================================================================

async function apiRequest(endpoint, method = 'GET', body = null) {
  const url = `${BASE_URL}${endpoint}`;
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

  return {
    ok: response.ok,
    status: response.status,
    data,
    error: !response.ok ? (data?.message || JSON.stringify(data) || `HTTP ${response.status}`) : null
  };
}

function log(message) {
  console.log(`[${new Date().toISOString()}] ${message}`);
}

async function createFormV2(form) {
  const result = await apiRequest('/forms/v2/forms', 'POST', form);

  if (result.ok) {
    log(`  ✓ Created form: ${form.name} (GUID: ${result.data?.guid})`);
    return { success: true, name: form.name, guid: result.data?.guid };
  } else if (result.error?.includes('already exists') || result.status === 409) {
    log(`  ~ Form exists: ${form.name}`);
    return { success: true, name: form.name, existed: true };
  } else {
    log(`  ✗ Error ${form.name}: ${result.error}`);
    return { success: false, name: form.name, error: result.error };
  }
}

async function listExistingForms() {
  const result = await apiRequest('/forms/v2/forms');
  if (result.ok && result.data) {
    return result.data;
  }
  return [];
}

// ============================================================================
// MAIN EXECUTION
// ============================================================================

async function main() {
  console.log('='.repeat(60));
  log('Simply Seated HubSpot - Forms Deployment (v6)');
  log('Using Legacy Forms API v2 with verified structure');
  console.log('='.repeat(60));

  const results = {
    forms: { created: 0, existed: 0, errors: 0 },
  };

  // First, check existing forms
  log('\nChecking existing forms...');
  const existingForms = await listExistingForms();
  const existingNames = new Set(existingForms.map(f => f.name));
  log(`  Found ${existingForms.length} existing forms`);

  // Create Forms with delay between each to avoid rate limits
  log('\nCreating Website Forms...');
  for (const form of FORMS) {
    if (existingNames.has(form.name)) {
      log(`  ~ Form exists: ${form.name}`);
      results.forms.existed++;
      continue;
    }

    const result = await createFormV2(form);
    if (result.success) {
      if (result.existed) results.forms.existed++;
      else results.forms.created++;
    } else {
      results.forms.errors++;
    }

    // Small delay between requests to avoid rate limits
    await new Promise(resolve => setTimeout(resolve, 500));
  }

  // Summary
  console.log('\n' + '='.repeat(60));
  log('DEPLOYMENT COMPLETE');
  console.log('='.repeat(60));

  console.log(`
Summary:
  Forms: ${results.forms.created} created, ${results.forms.existed} existed, ${results.forms.errors} errors
`);

  // List all Simply Seated forms with their GUIDs
  log('\nRetrieving Simply Seated form GUIDs...');
  const allForms = await listExistingForms();
  const ssForms = allForms.filter(f => f.name.startsWith('Simply Seated'));

  if (ssForms.length > 0) {
    log('\nSimply Seated Forms:');
    for (const form of ssForms) {
      log(`  - ${form.name}`);
      log(`    GUID: ${form.guid}`);
    }
  }

  return results;
}

main().catch(console.error);
