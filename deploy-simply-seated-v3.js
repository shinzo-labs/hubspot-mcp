#!/usr/bin/env node
/**
 * Simply Seated HubSpot CRM - Wueyo Integration Properties
 * Deploys all properties needed for Wueyo data migration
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
// CONTACT PROPERTIES - Wueyo Integration (7 new)
// ============================================================================
const WUEYO_CONTACT_PROPERTIES = [
  {
    name: "phone_landline",
    label: "Landline Phone",
    type: "string",
    fieldType: "phonenumber",
    groupName: "simply_seated_client",
    description: "Secondary phone number from Wueyo",
  },
  {
    name: "is_primary_contact",
    label: "Primary Contact",
    type: "enumeration",
    fieldType: "booleancheckbox",
    groupName: "simply_seated_client",
    description: "Primary contact flag on company",
    options: BOOL_OPTIONS,
  },
  {
    name: "wueyo_contact_created_date",
    label: "Wueyo Created Date",
    type: "date",
    fieldType: "date",
    groupName: "simply_seated_client",
    description: "Original creation date in Wueyo",
  },
  {
    name: "wueyo_contact_updated_date",
    label: "Wueyo Updated Date",
    type: "date",
    fieldType: "date",
    groupName: "simply_seated_client",
    description: "Last sync date from Wueyo",
  },
  {
    name: "products_of_interest",
    label: "Products of Interest",
    type: "string",
    fieldType: "textarea",
    groupName: "simply_seated_client",
    description: "JSON array of products from form",
  },
  {
    name: "form_attachment_url",
    label: "Form Attachment URL",
    type: "string",
    fieldType: "text",
    groupName: "simply_seated_client",
    description: "URL to uploaded form attachment",
  },
  {
    name: "form_submission_notes",
    label: "Form Submission Notes",
    type: "string",
    fieldType: "textarea",
    groupName: "simply_seated_client",
    description: "Notes from form submissions",
  },
];

// ============================================================================
// COMPANY PROPERTIES - Wueyo Integration (7 new)
// ============================================================================
const WUEYO_COMPANY_PROPERTIES = [
  {
    name: "standard_discount",
    label: "Standard Discount",
    type: "number",
    fieldType: "number",
    groupName: "simply_seated_company",
    description: "Default client discount percentage",
  },
  {
    name: "has_account_terms",
    label: "Has Account Terms",
    type: "enumeration",
    fieldType: "booleancheckbox",
    groupName: "simply_seated_company",
    description: "On-account customer flag",
    options: BOOL_OPTIONS,
  },
  {
    name: "abn",
    label: "ABN",
    type: "string",
    fieldType: "text",
    groupName: "simply_seated_company",
    description: "Australian Business Number",
  },
  {
    name: "is_vip_client",
    label: "VIP Client",
    type: "enumeration",
    fieldType: "booleancheckbox",
    groupName: "simply_seated_company",
    description: "VIP customer indicator",
    options: BOOL_OPTIONS,
  },
  {
    name: "bond_exempt",
    label: "Bond Exempt",
    type: "enumeration",
    fieldType: "booleancheckbox",
    groupName: "simply_seated_company",
    description: "Client exempt from bond requirements",
    options: BOOL_OPTIONS,
  },
  {
    name: "wueyo_company_created_date",
    label: "Wueyo Created Date",
    type: "date",
    fieldType: "date",
    groupName: "simply_seated_company",
    description: "Original creation date in Wueyo",
  },
  {
    name: "wueyo_company_updated_date",
    label: "Wueyo Updated Date",
    type: "date",
    fieldType: "date",
    groupName: "simply_seated_company",
    description: "Last modified date from Wueyo",
  },
];

// ============================================================================
// DEAL PROPERTIES - Core (8 new)
// ============================================================================
const WUEYO_DEAL_CORE_PROPERTIES = [
  {
    name: "quote_reference",
    label: "Quote Reference",
    type: "string",
    fieldType: "text",
    groupName: "simply_seated_commercials",
    description: "Quote number e.g. QSYD10822",
  },
  {
    name: "invoice_number",
    label: "Invoice Number",
    type: "string",
    fieldType: "text",
    groupName: "simply_seated_commercials",
    description: "Invoice reference number",
  },
  {
    name: "client_po_number",
    label: "Client PO Number",
    type: "string",
    fieldType: "text",
    groupName: "simply_seated_commercials",
    description: "Client purchase order number",
  },
  {
    name: "venue_reference",
    label: "Venue Reference",
    type: "string",
    fieldType: "text",
    groupName: "simply_seated_logistics",
    description: "Reference to venue record",
  },
  {
    name: "warehouse_location",
    label: "Warehouse Location",
    type: "enumeration",
    fieldType: "select",
    groupName: "simply_seated_logistics",
    description: "Source warehouse for stock",
    options: [
      { label: "Sydney", value: "sydney", hidden: false, displayOrder: 0 },
      { label: "Melbourne", value: "melbourne", hidden: false, displayOrder: 1 },
      { label: "Brisbane", value: "brisbane", hidden: false, displayOrder: 2 },
    ],
  },
  {
    name: "delivery_window",
    label: "Delivery Window",
    type: "string",
    fieldType: "text",
    groupName: "simply_seated_logistics",
    description: "Delivery time window e.g. 9am - 3pm",
  },
  {
    name: "pickup_window",
    label: "Pickup Window",
    type: "string",
    fieldType: "text",
    groupName: "simply_seated_logistics",
    description: "Collection time window e.g. 9am - 3pm",
  },
  {
    name: "hire_period_days",
    label: "Hire Period (Days)",
    type: "number",
    fieldType: "number",
    groupName: "simply_seated_logistics",
    description: "Duration of hire in days",
  },
];

// ============================================================================
// DEAL PROPERTIES - Financial (13 new)
// ============================================================================
const WUEYO_DEAL_FINANCIAL_PROPERTIES = [
  {
    name: "amount_paid",
    label: "Amount Paid",
    type: "number",
    fieldType: "number",
    groupName: "simply_seated_commercials",
    description: "Amount paid to date in AUD",
  },
  {
    name: "balance_outstanding",
    label: "Balance Outstanding",
    type: "number",
    fieldType: "number",
    groupName: "simply_seated_commercials",
    description: "Amount still owing in AUD",
  },
  {
    name: "deposit_status",
    label: "Deposit Status",
    type: "enumeration",
    fieldType: "select",
    groupName: "simply_seated_commercials",
    description: "Status of deposit payment",
    options: [
      { label: "Unpaid", value: "unpaid", hidden: false, displayOrder: 0 },
      { label: "Paid", value: "paid", hidden: false, displayOrder: 1 },
      { label: "Partial", value: "partial", hidden: false, displayOrder: 2 },
      { label: "Waived", value: "waived", hidden: false, displayOrder: 3 },
    ],
  },
  {
    name: "bond_status",
    label: "Bond Status",
    type: "enumeration",
    fieldType: "select",
    groupName: "simply_seated_commercials",
    description: "Status of bond/security deposit",
    options: [
      { label: "Unpaid", value: "unpaid", hidden: false, displayOrder: 0 },
      { label: "Paid", value: "paid", hidden: false, displayOrder: 1 },
      { label: "Released", value: "released", hidden: false, displayOrder: 2 },
      { label: "Retained", value: "retained", hidden: false, displayOrder: 3 },
      { label: "Waived", value: "waived", hidden: false, displayOrder: 4 },
    ],
  },
  {
    name: "payment_status",
    label: "Payment Status",
    type: "enumeration",
    fieldType: "select",
    groupName: "simply_seated_commercials",
    description: "Overall payment status",
    options: [
      { label: "Unpaid", value: "unpaid", hidden: false, displayOrder: 0 },
      { label: "Partial", value: "partial", hidden: false, displayOrder: 1 },
      { label: "Paid", value: "paid", hidden: false, displayOrder: 2 },
      { label: "Overdue", value: "overdue", hidden: false, displayOrder: 3 },
      { label: "Refunded", value: "refunded", hidden: false, displayOrder: 4 },
    ],
  },
  {
    name: "discount_amount",
    label: "Discount Amount",
    type: "number",
    fieldType: "number",
    groupName: "simply_seated_commercials",
    description: "Dollar discount applied",
  },
  {
    name: "discount_percentage",
    label: "Discount Percentage",
    type: "number",
    fieldType: "number",
    groupName: "simply_seated_commercials",
    description: "Percentage discount applied",
  },
  {
    name: "gst_amount",
    label: "GST Amount",
    type: "number",
    fieldType: "number",
    groupName: "simply_seated_commercials",
    description: "GST component of total",
  },
  {
    name: "bond_amount",
    label: "Bond Amount",
    type: "number",
    fieldType: "number",
    groupName: "simply_seated_commercials",
    description: "Bond amount held",
  },
  {
    name: "delivery_fee",
    label: "Delivery Fee",
    type: "number",
    fieldType: "number",
    groupName: "simply_seated_commercials",
    description: "Delivery charge in AUD",
  },
  {
    name: "pickup_fee",
    label: "Pickup Fee",
    type: "number",
    fieldType: "number",
    groupName: "simply_seated_commercials",
    description: "Collection charge in AUD",
  },
  {
    name: "labour_fee",
    label: "Labour Fee",
    type: "number",
    fieldType: "number",
    groupName: "simply_seated_commercials",
    description: "Labour/setup charges in AUD",
  },
  {
    name: "handling_fee",
    label: "Handling Fee",
    type: "number",
    fieldType: "number",
    groupName: "simply_seated_commercials",
    description: "Handling charges in AUD",
  },
];

// ============================================================================
// DEAL PROPERTIES - Logistics (10 new)
// ============================================================================
const WUEYO_DEAL_LOGISTICS_PROPERTIES = [
  {
    name: "is_dry_hire",
    label: "Dry Hire",
    type: "enumeration",
    fieldType: "booleancheckbox",
    groupName: "simply_seated_logistics",
    description: "Dry hire (no setup/styling) flag",
    options: BOOL_OPTIONS,
  },
  {
    name: "is_courier_delivery",
    label: "Courier Delivery",
    type: "enumeration",
    fieldType: "booleancheckbox",
    groupName: "simply_seated_logistics",
    description: "Delivery via courier method",
    options: BOOL_OPTIONS,
  },
  {
    name: "delivery_distance_km",
    label: "Delivery Distance (km)",
    type: "number",
    fieldType: "number",
    groupName: "simply_seated_logistics",
    description: "Distance in kilometres",
  },
  {
    name: "delivery_duration_mins",
    label: "Delivery Duration (mins)",
    type: "number",
    fieldType: "number",
    groupName: "simply_seated_logistics",
    description: "Estimated drive time in minutes",
  },
  {
    name: "delivery_vehicles",
    label: "Delivery Vehicles",
    type: "number",
    fieldType: "number",
    groupName: "simply_seated_logistics",
    description: "Number of vehicles for delivery",
  },
  {
    name: "pickup_vehicles",
    label: "Pickup Vehicles",
    type: "number",
    fieldType: "number",
    groupName: "simply_seated_logistics",
    description: "Number of vehicles for pickup",
  },
  {
    name: "after_hours_delivery",
    label: "After Hours Delivery",
    type: "enumeration",
    fieldType: "booleancheckbox",
    groupName: "simply_seated_logistics",
    description: "After hours delivery flag",
    options: BOOL_OPTIONS,
  },
  {
    name: "after_hours_pickup",
    label: "After Hours Pickup",
    type: "enumeration",
    fieldType: "booleancheckbox",
    groupName: "simply_seated_logistics",
    description: "After hours pickup flag",
    options: BOOL_OPTIONS,
  },
  {
    name: "has_multiple_jobs",
    label: "Multiple Jobs",
    type: "enumeration",
    fieldType: "booleancheckbox",
    groupName: "simply_seated_logistics",
    description: "Multi-job booking indicator",
    options: BOOL_OPTIONS,
  },
  {
    name: "bond_exempt_deal",
    label: "Bond Exempt (Deal)",
    type: "enumeration",
    fieldType: "booleancheckbox",
    groupName: "simply_seated_logistics",
    description: "Bond waived for this specific deal",
    options: BOOL_OPTIONS,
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

// ============================================================================
// MAIN EXECUTION
// ============================================================================

async function main() {
  console.log('='.repeat(60));
  log('Simply Seated HubSpot - Wueyo Integration Properties');
  console.log('='.repeat(60));

  const results = {
    contacts: { created: 0, existed: 0, errors: 0 },
    companies: { created: 0, existed: 0, errors: 0 },
    deals: { created: 0, existed: 0, errors: 0 },
  };

  // Contact Properties
  log('\nSTEP 1: Wueyo Contact Properties (7)...');
  for (const prop of WUEYO_CONTACT_PROPERTIES) {
    const result = await createProperty('contacts', prop);
    if (result.success) {
      if (result.existed) results.contacts.existed++;
      else results.contacts.created++;
    } else {
      results.contacts.errors++;
    }
  }

  // Company Properties
  log('\nSTEP 2: Wueyo Company Properties (7)...');
  for (const prop of WUEYO_COMPANY_PROPERTIES) {
    const result = await createProperty('companies', prop);
    if (result.success) {
      if (result.existed) results.companies.existed++;
      else results.companies.created++;
    } else {
      results.companies.errors++;
    }
  }

  // Deal Core Properties
  log('\nSTEP 3: Wueyo Deal Core Properties (8)...');
  for (const prop of WUEYO_DEAL_CORE_PROPERTIES) {
    const result = await createProperty('deals', prop);
    if (result.success) {
      if (result.existed) results.deals.existed++;
      else results.deals.created++;
    } else {
      results.deals.errors++;
    }
  }

  // Deal Financial Properties
  log('\nSTEP 4: Wueyo Deal Financial Properties (13)...');
  for (const prop of WUEYO_DEAL_FINANCIAL_PROPERTIES) {
    const result = await createProperty('deals', prop);
    if (result.success) {
      if (result.existed) results.deals.existed++;
      else results.deals.created++;
    } else {
      results.deals.errors++;
    }
  }

  // Deal Logistics Properties
  log('\nSTEP 5: Wueyo Deal Logistics Properties (10)...');
  for (const prop of WUEYO_DEAL_LOGISTICS_PROPERTIES) {
    const result = await createProperty('deals', prop);
    if (result.success) {
      if (result.existed) results.deals.existed++;
      else results.deals.created++;
    } else {
      results.deals.errors++;
    }
  }

  // Summary
  console.log('\n' + '='.repeat(60));
  log('DEPLOYMENT COMPLETE');
  console.log('='.repeat(60));

  const totalContacts = WUEYO_CONTACT_PROPERTIES.length;
  const totalCompanies = WUEYO_COMPANY_PROPERTIES.length;
  const totalDeals = WUEYO_DEAL_CORE_PROPERTIES.length +
                     WUEYO_DEAL_FINANCIAL_PROPERTIES.length +
                     WUEYO_DEAL_LOGISTICS_PROPERTIES.length;

  console.log(`
Summary:
  Contact Properties: ${results.contacts.created} created, ${results.contacts.existed} existed, ${results.contacts.errors} errors (${totalContacts} total)
  Company Properties: ${results.companies.created} created, ${results.companies.existed} existed, ${results.companies.errors} errors (${totalCompanies} total)
  Deal Properties:    ${results.deals.created} created, ${results.deals.existed} existed, ${results.deals.errors} errors (${totalDeals} total)

  Total New Properties: ${totalContacts + totalCompanies + totalDeals}
  Total Errors: ${results.contacts.errors + results.companies.errors + results.deals.errors}
`);

  return results;
}

main().catch(console.error);
