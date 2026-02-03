#!/usr/bin/env node
/**
 * Simply Seated HubSpot CRM - Fix & Enhancement Script
 * Fixes boolean properties and adds new features
 */

const ACCESS_TOKEN = process.env.HUBSPOT_ACCESS_TOKEN;
const BASE_URL = 'https://api.hubapi.com';

if (!ACCESS_TOKEN) {
  console.error('ERROR: HUBSPOT_ACCESS_TOKEN not set in environment');
  process.exit(1);
}

// ============================================================================
// BOOLEAN OPTIONS (required for HubSpot boolean properties)
// ============================================================================
const BOOL_OPTIONS = [
  { label: "Yes", value: "true", hidden: false, displayOrder: 0 },
  { label: "No", value: "false", hidden: false, displayOrder: 1 },
];

// ============================================================================
// FIX: Properties that failed (boolean options were missing)
// ============================================================================
const FIX_PROPERTIES = {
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
  tickets: [
    {
      name: "ss_ticket_priority",
      label: "SS Priority",
      type: "enumeration",
      fieldType: "select",
      groupName: "simply_seated_service",
      description: "Urgency of the service request",
      options: [
        { label: "Low", value: "low", hidden: false, displayOrder: 0 },
        { label: "Medium", value: "medium", hidden: false, displayOrder: 1 },
        { label: "High", value: "high", hidden: false, displayOrder: 2 },
        { label: "Urgent", value: "urgent", hidden: false, displayOrder: 3 },
      ],
    },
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
// NEW: Additional Contact Properties
// ============================================================================
const NEW_CONTACT_PROPERTIES = [
  {
    name: "preferred_contact_method",
    label: "Preferred Contact Method",
    type: "enumeration",
    fieldType: "select",
    groupName: "simply_seated_client",
    description: "How does the contact prefer to be reached?",
    options: [
      { label: "Email", value: "email", hidden: false, displayOrder: 0 },
      { label: "Phone", value: "phone", hidden: false, displayOrder: 1 },
      { label: "SMS", value: "sms", hidden: false, displayOrder: 2 },
      { label: "WhatsApp", value: "whatsapp", hidden: false, displayOrder: 3 },
    ],
  },
  {
    name: "vip_status",
    label: "VIP Status",
    type: "enumeration",
    fieldType: "booleancheckbox",
    groupName: "simply_seated_client",
    description: "Is this a VIP client?",
    options: BOOL_OPTIONS,
  },
  {
    name: "contact_role",
    label: "Contact Role",
    type: "enumeration",
    fieldType: "select",
    groupName: "simply_seated_client",
    description: "Role of the contact in the event",
    options: [
      { label: "Event Planner", value: "event_planner", hidden: false, displayOrder: 0 },
      { label: "Billing Contact", value: "billing_contact", hidden: false, displayOrder: 1 },
      { label: "On-Site Contact", value: "onsite_contact", hidden: false, displayOrder: 2 },
      { label: "Decision Maker", value: "decision_maker", hidden: false, displayOrder: 3 },
      { label: "Venue Contact", value: "venue_contact", hidden: false, displayOrder: 4 },
      { label: "Client", value: "client", hidden: false, displayOrder: 5 },
    ],
  },
];

// ============================================================================
// NEW: Additional Company Properties
// ============================================================================
const NEW_COMPANY_PROPERTIES = [
  {
    name: "payment_terms",
    label: "Payment Terms",
    type: "enumeration",
    fieldType: "select",
    groupName: "simply_seated_company",
    description: "Standard payment terms for this company",
    options: [
      { label: "COD", value: "cod", hidden: false, displayOrder: 0 },
      { label: "Net 7", value: "net_7", hidden: false, displayOrder: 1 },
      { label: "Net 14", value: "net_14", hidden: false, displayOrder: 2 },
      { label: "Net 30", value: "net_30", hidden: false, displayOrder: 3 },
      { label: "Net 60", value: "net_60", hidden: false, displayOrder: 4 },
      { label: "50% Deposit", value: "deposit_50", hidden: false, displayOrder: 5 },
    ],
  },
  {
    name: "credit_limit",
    label: "Credit Limit",
    type: "number",
    fieldType: "number",
    groupName: "simply_seated_company",
    description: "Credit limit for this company in AUD",
  },
  {
    name: "account_manager",
    label: "Account Manager",
    type: "string",
    fieldType: "text",
    groupName: "simply_seated_company",
    description: "Simply Seated account manager for this company",
  },
  {
    name: "company_notes",
    label: "Company Notes",
    type: "string",
    fieldType: "textarea",
    groupName: "simply_seated_company",
    description: "Internal notes about this company",
  },
];

// ============================================================================
// NEW: Additional Deal Properties
// ============================================================================
const NEW_DEAL_PROPERTIES = [
  {
    name: "guest_count",
    label: "Guest Count",
    type: "number",
    fieldType: "number",
    groupName: "simply_seated_event",
    description: "Expected number of guests",
  },
  {
    name: "event_brief",
    label: "Event Brief",
    type: "string",
    fieldType: "textarea",
    groupName: "simply_seated_event",
    description: "Summary of the event requirements",
  },
  {
    name: "catering_provider",
    label: "Catering Provider",
    type: "string",
    fieldType: "text",
    groupName: "simply_seated_logistics",
    description: "Name of the catering company",
  },
  {
    name: "av_provider",
    label: "AV Provider",
    type: "string",
    fieldType: "text",
    groupName: "simply_seated_logistics",
    description: "Audio/visual provider",
  },
  {
    name: "florist",
    label: "Florist",
    type: "string",
    fieldType: "text",
    groupName: "simply_seated_logistics",
    description: "Florist for the event",
  },
  {
    name: "photographer",
    label: "Photographer",
    type: "string",
    fieldType: "text",
    groupName: "simply_seated_logistics",
    description: "Photographer for the event",
  },
  {
    name: "quote_sent_date",
    label: "Quote Sent Date",
    type: "date",
    fieldType: "date",
    groupName: "simply_seated_commercials",
    description: "Date the quote was sent to client",
  },
  {
    name: "quote_expiry_date",
    label: "Quote Expiry Date",
    type: "date",
    fieldType: "date",
    groupName: "simply_seated_commercials",
    description: "Date the quote expires",
  },
  {
    name: "deposit_amount",
    label: "Deposit Amount",
    type: "number",
    fieldType: "number",
    groupName: "simply_seated_commercials",
    description: "Deposit amount in AUD",
  },
  {
    name: "deposit_paid",
    label: "Deposit Paid",
    type: "enumeration",
    fieldType: "booleancheckbox",
    groupName: "simply_seated_commercials",
    description: "Has the deposit been paid?",
    options: BOOL_OPTIONS,
  },
  {
    name: "assigned_stylist",
    label: "Assigned Stylist",
    type: "string",
    fieldType: "text",
    groupName: "simply_seated_internal",
    description: "Simply Seated stylist assigned to this event",
  },
  {
    name: "operations_lead",
    label: "Operations Lead",
    type: "string",
    fieldType: "text",
    groupName: "simply_seated_internal",
    description: "Operations team member leading this event",
  },
];

// ============================================================================
// ASSOCIATION LABELS
// ============================================================================
const ASSOCIATION_LABELS = [
  {
    fromObjectType: "contacts",
    toObjectType: "deals",
    labels: [
      { label: "Event Planner", name: "event_planner" },
      { label: "Billing Contact", name: "billing_contact" },
      { label: "On-Site Contact", name: "onsite_contact" },
      { label: "Decision Maker", name: "decision_maker" },
    ],
  },
  {
    fromObjectType: "companies",
    toObjectType: "deals",
    labels: [
      { label: "Client Company", name: "client_company" },
      { label: "Venue", name: "venue" },
      { label: "Agency", name: "agency" },
    ],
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

async function createAssociationLabel(fromType, toType, label) {
  const result = await apiRequest(`/crm/v4/associations/${fromType}/${toType}/labels`, 'POST', {
    label: label.label,
    name: label.name,
  });

  if (result.ok) {
    log(`  ✓ Created label: ${label.label}`);
    return { success: true };
  } else if (result.error?.includes('already exists') || result.status === 409) {
    log(`  ~ Label exists: ${label.label}`);
    return { success: true, existed: true };
  } else {
    log(`  ✗ Error ${label.label}: ${result.error}`);
    return { success: false, error: result.error };
  }
}

// ============================================================================
// MAIN EXECUTION
// ============================================================================

async function main() {
  console.log('='.repeat(60));
  log('Simply Seated HubSpot - Fix & Enhancement Deployment');
  console.log('='.repeat(60));

  const results = {
    fixes: { created: 0, existed: 0, errors: 0 },
    newProps: { created: 0, existed: 0, errors: 0 },
    labels: { created: 0, existed: 0, errors: 0 },
  };

  // Step 1: Fix failed boolean properties
  log('\nSTEP 1: Fixing Boolean Properties...');
  for (const [objectType, properties] of Object.entries(FIX_PROPERTIES)) {
    log(`\n  Fixing ${objectType} properties...`);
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

  // Step 2: Add new Contact properties
  log('\nSTEP 2: Adding New Contact Properties...');
  for (const prop of NEW_CONTACT_PROPERTIES) {
    const result = await createProperty('contacts', prop);
    if (result.success) {
      if (result.existed) results.newProps.existed++;
      else results.newProps.created++;
    } else {
      results.newProps.errors++;
    }
  }

  // Step 3: Add new Company properties
  log('\nSTEP 3: Adding New Company Properties...');
  for (const prop of NEW_COMPANY_PROPERTIES) {
    const result = await createProperty('companies', prop);
    if (result.success) {
      if (result.existed) results.newProps.existed++;
      else results.newProps.created++;
    } else {
      results.newProps.errors++;
    }
  }

  // Step 4: Add new Deal properties
  log('\nSTEP 4: Adding New Deal Properties...');
  for (const prop of NEW_DEAL_PROPERTIES) {
    const result = await createProperty('deals', prop);
    if (result.success) {
      if (result.existed) results.newProps.existed++;
      else results.newProps.created++;
    } else {
      results.newProps.errors++;
    }
  }

  // Step 5: Create Association Labels
  log('\nSTEP 5: Creating Association Labels...');
  for (const assoc of ASSOCIATION_LABELS) {
    log(`\n  ${assoc.fromObjectType} -> ${assoc.toObjectType} labels...`);
    for (const label of assoc.labels) {
      const result = await createAssociationLabel(assoc.fromObjectType, assoc.toObjectType, label);
      if (result.success) {
        if (result.existed) results.labels.existed++;
        else results.labels.created++;
      } else {
        results.labels.errors++;
      }
    }
  }

  // Summary
  console.log('\n' + '='.repeat(60));
  log('DEPLOYMENT COMPLETE');
  console.log('='.repeat(60));

  console.log(`
Summary:
  Boolean Fixes:      ${results.fixes.created} created, ${results.fixes.existed} existed, ${results.fixes.errors} errors
  New Properties:     ${results.newProps.created} created, ${results.newProps.existed} existed, ${results.newProps.errors} errors
  Association Labels: ${results.labels.created} created, ${results.labels.existed} existed, ${results.labels.errors} errors

  Total Errors: ${results.fixes.errors + results.newProps.errors + results.labels.errors}
`);

  return results;
}

main().catch(console.error);
