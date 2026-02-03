#!/usr/bin/env node
/**
 * Simply Seated HubSpot - Forms & Fixes Deployment (v4)
 * Creates forms, fixes failed properties, retrieves pipeline IDs
 */

const ACCESS_TOKEN = process.env.HUBSPOT_ACCESS_TOKEN;
const BASE_URL = 'https://api.hubapi.com';

if (!ACCESS_TOKEN) {
  console.error('ERROR: HUBSPOT_ACCESS_TOKEN not set in environment');
  process.exit(1);
}

// ============================================================================
// BOOLEAN OPTIONS
// ============================================================================
const BOOL_OPTIONS = [
  { label: "Yes", value: "true", hidden: false, displayOrder: 0 },
  { label: "No", value: "false", hidden: false, displayOrder: 1 },
];

// ============================================================================
// FIX: Failed Boolean Properties
// ============================================================================
const FIX_BOOLEAN_PROPERTIES = {
  companies: [
    {
      name: "repeat_client",
      label: "Repeat Client",
      type: "enumeration",
      fieldType: "booleancheckbox",
      groupName: "simply_seated_company",
      description: "Has this company booked with Simply Seated before?",
      options: BOOL_OPTIONS,
    },
  ],
  deals: [
    {
      name: "brand_guidelines_provided",
      label: "Brand Guidelines Provided",
      type: "enumeration",
      fieldType: "booleancheckbox",
      groupName: "simply_seated_styling",
      description: "Has the client provided brand guidelines?",
      options: BOOL_OPTIONS,
    },
    {
      name: "floor_plan_supplied",
      label: "Floor Plan Supplied",
      type: "enumeration",
      fieldType: "booleancheckbox",
      groupName: "simply_seated_styling",
      description: "Has the client provided a floor plan?",
      options: BOOL_OPTIONS,
    },
    {
      name: "deposit_required",
      label: "Deposit Required",
      type: "enumeration",
      fieldType: "booleancheckbox",
      groupName: "simply_seated_commercials",
      description: "Is a deposit required for this booking?",
      options: BOOL_OPTIONS,
    },
    {
      name: "po_required",
      label: "PO Required",
      type: "enumeration",
      fieldType: "booleancheckbox",
      groupName: "simply_seated_commercials",
      description: "Does the client require a PO?",
      options: BOOL_OPTIONS,
    },
    {
      name: "event_confirmed",
      label: "Event Confirmed",
      type: "enumeration",
      fieldType: "booleancheckbox",
      groupName: "simply_seated_commercials",
      description: "Has the event been confirmed/booked?",
      options: BOOL_OPTIONS,
    },
  ],
  tickets: [
    {
      name: "client_at_fault",
      label: "Client at Fault",
      type: "enumeration",
      fieldType: "booleancheckbox",
      groupName: "simply_seated_service",
      description: "Is the client responsible for the damage/issue?",
      options: BOOL_OPTIONS,
    },
  ],
};

// ============================================================================
// UPDATE: Event Type with additional options
// ============================================================================
const EVENT_TYPE_UPDATE = {
  name: "event_type",
  label: "Event Type",
  type: "enumeration",
  fieldType: "select",
  groupName: "simply_seated_event",
  description: "Type of event",
  options: [
    { label: "Wedding", value: "wedding", hidden: false, displayOrder: 0 },
    { label: "Corporate", value: "corporate", hidden: false, displayOrder: 1 },
    { label: "Major Event", value: "major_event", hidden: false, displayOrder: 2 },
    { label: "Private", value: "private", hidden: false, displayOrder: 3 },
    { label: "Dry Hire", value: "dry_hire", hidden: false, displayOrder: 4 },
    { label: "Brand Activation", value: "brand_activation", hidden: false, displayOrder: 5 },
    { label: "Exhibition", value: "exhibition", hidden: false, displayOrder: 6 },
    { label: "Expo", value: "expo", hidden: false, displayOrder: 7 },
  ],
};

// ============================================================================
// FORMS CONFIGURATION
// ============================================================================
const FORMS = [
  {
    name: "Simply Seated - Product Inquiry",
    formType: "hubspot",
    targetObjectTypeId: "0-1",
    configuration: {
      language: "en",
      createNewContactForNewEmail: true,
      postSubmitAction: {
        type: "thank_you",
        value: "Thank you for your inquiry! Our team will be in touch within 24 hours."
      }
    },
    fieldGroups: [
      {
        groupType: "default_group",
        richTextType: "text",
        fields: [
          { name: "firstname", label: "First Name", fieldType: "single_line_text", required: true },
          { name: "lastname", label: "Last Name", fieldType: "single_line_text", required: true },
          { name: "email", label: "Email", fieldType: "single_line_text", required: true },
          { name: "phone", label: "Phone", fieldType: "phone", required: true },
          { name: "event_location", label: "Event Address", fieldType: "single_line_text", required: true },
          { name: "event_start_date", label: "Event Date", fieldType: "date", required: true },
          { name: "event_state", label: "State", fieldType: "dropdown", required: true },
          { name: "event_type", label: "Event Type", fieldType: "dropdown", required: true },
          { name: "form_submission_notes", label: "Message", fieldType: "multi_line_text", required: false },
        ]
      }
    ],
    legalConsentOptions: { type: "none" }
  },
  {
    name: "Simply Seated - Contact Us",
    formType: "hubspot",
    targetObjectTypeId: "0-1",
    configuration: {
      language: "en",
      createNewContactForNewEmail: true,
      postSubmitAction: {
        type: "thank_you",
        value: "Thank you for contacting Simply Seated! We'll respond shortly."
      }
    },
    fieldGroups: [
      {
        groupType: "default_group",
        richTextType: "text",
        fields: [
          { name: "firstname", label: "First Name", fieldType: "single_line_text", required: true },
          { name: "lastname", label: "Last Name", fieldType: "single_line_text", required: true },
          { name: "email", label: "Email", fieldType: "single_line_text", required: true },
          { name: "phone", label: "Phone", fieldType: "phone", required: true },
          { name: "form_submission_notes", label: "Message", fieldType: "multi_line_text", required: true },
        ]
      }
    ],
    legalConsentOptions: { type: "none" }
  },
  {
    name: "Simply Seated - Event Design & Styling",
    formType: "hubspot",
    targetObjectTypeId: "0-1",
    configuration: {
      language: "en",
      createNewContactForNewEmail: true,
      postSubmitAction: {
        type: "thank_you",
        value: "Thank you for your styling inquiry! Our design team will be in touch soon."
      }
    },
    fieldGroups: [
      {
        groupType: "default_group",
        richTextType: "text",
        fields: [
          { name: "firstname", label: "First Name", fieldType: "single_line_text", required: true },
          { name: "lastname", label: "Last Name", fieldType: "single_line_text", required: true },
          { name: "email", label: "Email", fieldType: "single_line_text", required: true },
          { name: "phone", label: "Phone", fieldType: "phone", required: true },
          { name: "company", label: "Company", fieldType: "single_line_text", required: false },
          { name: "event_location", label: "Event Venue/Address", fieldType: "single_line_text", required: true },
          { name: "event_start_date", label: "Event Date", fieldType: "date", required: true },
          { name: "event_type", label: "Event Type", fieldType: "dropdown", required: true },
          { name: "guest_count", label: "Guest Count", fieldType: "number", required: true },
          { name: "budget_range", label: "Budget Range", fieldType: "dropdown", required: false },
          { name: "style_direction", label: "Style/Theme Direction", fieldType: "multi_line_text", required: false },
          { name: "form_submission_notes", label: "Additional Details", fieldType: "multi_line_text", required: false },
        ]
      }
    ],
    legalConsentOptions: { type: "none" }
  },
  {
    name: "Simply Seated - Exhibitions",
    formType: "hubspot",
    targetObjectTypeId: "0-1",
    configuration: {
      language: "en",
      createNewContactForNewEmail: true,
      postSubmitAction: {
        type: "thank_you",
        value: "Thank you for your exhibition inquiry! Our events team will contact you shortly."
      }
    },
    fieldGroups: [
      {
        groupType: "default_group",
        richTextType: "text",
        fields: [
          { name: "firstname", label: "First Name", fieldType: "single_line_text", required: true },
          { name: "lastname", label: "Last Name", fieldType: "single_line_text", required: true },
          { name: "email", label: "Email", fieldType: "single_line_text", required: true },
          { name: "phone", label: "Phone", fieldType: "phone", required: true },
          { name: "company", label: "Company/Brand", fieldType: "single_line_text", required: true },
          { name: "event_location", label: "Exhibition Venue", fieldType: "single_line_text", required: true },
          { name: "event_start_date", label: "Event Start Date", fieldType: "date", required: true },
          { name: "event_end_date", label: "Event End Date", fieldType: "date", required: true },
          { name: "form_submission_notes", label: "Project Brief", fieldType: "multi_line_text", required: false },
        ]
      }
    ],
    legalConsentOptions: { type: "none" }
  },
  {
    name: "Simply Seated - Print & Signage",
    formType: "hubspot",
    targetObjectTypeId: "0-1",
    configuration: {
      language: "en",
      createNewContactForNewEmail: true,
      postSubmitAction: {
        type: "thank_you",
        value: "Thank you for your print & signage inquiry!"
      }
    },
    fieldGroups: [
      {
        groupType: "default_group",
        richTextType: "text",
        fields: [
          { name: "firstname", label: "First Name", fieldType: "single_line_text", required: true },
          { name: "lastname", label: "Last Name", fieldType: "single_line_text", required: true },
          { name: "email", label: "Email", fieldType: "single_line_text", required: true },
          { name: "phone", label: "Phone", fieldType: "phone", required: true },
          { name: "company", label: "Company", fieldType: "single_line_text", required: false },
          { name: "event_start_date", label: "Required By Date", fieldType: "date", required: true },
          { name: "form_submission_notes", label: "Project Details", fieldType: "multi_line_text", required: true },
        ]
      }
    ],
    legalConsentOptions: { type: "none" }
  },
  {
    name: "Simply Seated - Draping",
    formType: "hubspot",
    targetObjectTypeId: "0-1",
    configuration: {
      language: "en",
      createNewContactForNewEmail: true,
      postSubmitAction: {
        type: "thank_you",
        value: "Thank you for your draping inquiry! Our team will be in touch."
      }
    },
    fieldGroups: [
      {
        groupType: "default_group",
        richTextType: "text",
        fields: [
          { name: "firstname", label: "First Name", fieldType: "single_line_text", required: true },
          { name: "lastname", label: "Last Name", fieldType: "single_line_text", required: true },
          { name: "email", label: "Email", fieldType: "single_line_text", required: true },
          { name: "phone", label: "Phone", fieldType: "phone", required: true },
          { name: "event_location", label: "Venue/Address", fieldType: "single_line_text", required: true },
          { name: "event_start_date", label: "Event Date", fieldType: "date", required: true },
          { name: "event_type", label: "Event Type", fieldType: "dropdown", required: true },
          { name: "form_submission_notes", label: "Draping Requirements", fieldType: "multi_line_text", required: false },
        ]
      }
    ],
    legalConsentOptions: { type: "none" }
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
  const data = await response.json().catch(() => null);

  return {
    ok: response.ok,
    status: response.status,
    data,
    error: !response.ok ? (data?.message || data?.errors?.[0]?.message || `HTTP ${response.status}`) : null
  };
}

function log(message) {
  console.log(`[${new Date().toISOString()}] ${message}`);
}

async function createProperty(objectType, property) {
  const result = await apiRequest(`/crm/v3/properties/${objectType}`, 'POST', property);

  if (result.ok) {
    log(`  ✓ Created: ${property.name}`);
    return { success: true, name: property.name };
  } else if (result.error?.includes('already exists') || result.status === 409) {
    log(`  ~ Exists: ${property.name}`);
    return { success: true, name: property.name, existed: true };
  } else {
    log(`  ✗ Error ${property.name}: ${result.error}`);
    return { success: false, name: property.name, error: result.error };
  }
}

async function updateProperty(objectType, propertyName, property) {
  const result = await apiRequest(`/crm/v3/properties/${objectType}/${propertyName}`, 'PATCH', property);

  if (result.ok) {
    log(`  ✓ Updated: ${propertyName}`);
    return { success: true, name: propertyName };
  } else {
    log(`  ✗ Error updating ${propertyName}: ${result.error}`);
    return { success: false, name: propertyName, error: result.error };
  }
}

async function createForm(form) {
  const result = await apiRequest('/marketing/v3/forms', 'POST', form);

  if (result.ok) {
    log(`  ✓ Created form: ${form.name} (ID: ${result.data?.id})`);
    return { success: true, name: form.name, id: result.data?.id };
  } else if (result.error?.includes('already exists') || result.status === 409) {
    log(`  ~ Form exists: ${form.name}`);
    return { success: true, name: form.name, existed: true };
  } else {
    log(`  ✗ Error ${form.name}: ${result.error}`);
    return { success: false, name: form.name, error: result.error };
  }
}

async function getPipelines(objectType) {
  const result = await apiRequest(`/crm/v3/pipelines/${objectType}`);
  return result;
}

// ============================================================================
// MAIN EXECUTION
// ============================================================================

async function main() {
  console.log('='.repeat(60));
  log('Simply Seated HubSpot - Forms & Fixes Deployment (v4)');
  console.log('='.repeat(60));

  const results = {
    fixes: { created: 0, existed: 0, errors: 0 },
    updates: { success: 0, errors: 0 },
    forms: { created: 0, existed: 0, errors: 0 },
  };

  // Step 1: Fix failed boolean properties
  log('\nSTEP 1: Fixing Failed Boolean Properties...');
  for (const [objectType, properties] of Object.entries(FIX_BOOLEAN_PROPERTIES)) {
    log(`\n  ${objectType}:`);
    for (const prop of properties) {
      const result = await createProperty(objectType, prop);
      if (result.success) {
        if (result.existed) results.fixes.existed++;
        else results.fixes.created++;
      } else {
        results.fixes.errors++;
      }
    }
  }

  // Step 2: Update event_type with additional options
  log('\nSTEP 2: Updating Event Type Options...');
  const updateResult = await updateProperty('deals', 'event_type', {
    options: EVENT_TYPE_UPDATE.options
  });
  if (updateResult.success) {
    results.updates.success++;
  } else {
    results.updates.errors++;
  }

  // Step 3: Create Forms
  log('\nSTEP 3: Creating Website Forms...');
  for (const form of FORMS) {
    const result = await createForm(form);
    if (result.success) {
      if (result.existed) results.forms.existed++;
      else results.forms.created++;
    } else {
      results.forms.errors++;
    }
  }

  // Step 4: Retrieve Pipeline Stage IDs
  log('\nSTEP 4: Retrieving Pipeline Stage IDs...');

  log('\n  Deals Pipelines:');
  const dealPipelines = await getPipelines('deals');
  if (dealPipelines.ok && dealPipelines.data?.results) {
    for (const pipeline of dealPipelines.data.results) {
      log(`\n  Pipeline: ${pipeline.label} (ID: ${pipeline.id})`);
      for (const stage of pipeline.stages) {
        log(`    - ${stage.label}: ${stage.id}`);
      }
    }
  }

  log('\n  Tickets Pipelines:');
  const ticketPipelines = await getPipelines('tickets');
  if (ticketPipelines.ok && ticketPipelines.data?.results) {
    for (const pipeline of ticketPipelines.data.results) {
      log(`\n  Pipeline: ${pipeline.label} (ID: ${pipeline.id})`);
      for (const stage of pipeline.stages) {
        log(`    - ${stage.label}: ${stage.id}`);
      }
    }
  }

  // Summary
  console.log('\n' + '='.repeat(60));
  log('DEPLOYMENT COMPLETE');
  console.log('='.repeat(60));

  console.log(`
Summary:
  Boolean Fixes:    ${results.fixes.created} created, ${results.fixes.existed} existed, ${results.fixes.errors} errors
  Property Updates: ${results.updates.success} success, ${results.updates.errors} errors
  Forms:            ${results.forms.created} created, ${results.forms.existed} existed, ${results.forms.errors} errors

  Total Errors: ${results.fixes.errors + results.updates.errors + results.forms.errors}
`);

  return results;
}

main().catch(console.error);
