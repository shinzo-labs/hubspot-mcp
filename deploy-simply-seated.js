#!/usr/bin/env node
/**
 * Simply Seated HubSpot CRM Configuration Deployment
 * Deploys property groups, custom properties, and pipelines
 */

import 'dotenv/config';

const ACCESS_TOKEN = process.env.HUBSPOT_ACCESS_TOKEN;
const BASE_URL = 'https://api.hubapi.com';

if (!ACCESS_TOKEN) {
  console.error('ERROR: HUBSPOT_ACCESS_TOKEN not set in environment');
  process.exit(1);
}

// ============================================================================
// CONFIGURATION DATA
// ============================================================================

const PROPERTY_GROUPS = {
  contacts: [
    { name: "simply_seated_client", label: "Simply Seated - Client Details" },
  ],
  companies: [
    { name: "simply_seated_company", label: "Simply Seated - Company Details" },
  ],
  deals: [
    { name: "simply_seated_event", label: "Simply Seated - Event Details" },
    { name: "simply_seated_logistics", label: "Simply Seated - Event Logistics" },
    { name: "simply_seated_styling", label: "Simply Seated - Styling & Hire" },
    { name: "simply_seated_commercials", label: "Simply Seated - Commercials" },
    { name: "simply_seated_internal", label: "Simply Seated - Internal" },
  ],
  tickets: [
    { name: "simply_seated_service", label: "Simply Seated - Service Details" },
  ],
};

const EVENTS_PIPELINE = {
  label: "Events Pipeline",
  displayOrder: 0,
  stages: [
    { label: "Inquiry Received", displayOrder: 0, metadata: { probability: "0.1" } },
    { label: "In Conversation", displayOrder: 1, metadata: { probability: "0.2" } },
    { label: "Quote Issued", displayOrder: 2, metadata: { probability: "0.4" } },
    { label: "Quote Accepted", displayOrder: 3, metadata: { probability: "0.7" } },
    { label: "Booking Confirmed", displayOrder: 4, metadata: { probability: "0.9" } },
    { label: "Event Complete", displayOrder: 5, metadata: { probability: "1.0", isClosed: "true" } },
    { label: "Lost", displayOrder: 6, metadata: { probability: "0.0", isClosed: "true" } },
  ],
};

const TICKET_PIPELINE = {
  label: "Service Pipeline",
  displayOrder: 0,
  stages: [
    { label: "New", displayOrder: 0, metadata: { ticketState: "OPEN" } },
    { label: "In Progress", displayOrder: 1, metadata: { ticketState: "OPEN" } },
    { label: "Waiting on Customer", displayOrder: 2, metadata: { ticketState: "OPEN" } },
    { label: "Resolved", displayOrder: 3, metadata: { ticketState: "OPEN" } },
    { label: "Closed", displayOrder: 4, metadata: { ticketState: "CLOSED" } },
  ],
};

// Contact Properties
const CONTACT_PROPERTIES = [
  {
    name: "inquiry_source",
    label: "Inquiry Source",
    type: "enumeration",
    fieldType: "select",
    groupName: "simply_seated_client",
    description: "How the client first contacted Simply Seated",
    options: [
      { label: "Website Form", value: "website_form", hidden: false, displayOrder: 0 },
      { label: "Phone Call", value: "phone_call", hidden: false, displayOrder: 1 },
      { label: "Email", value: "email", hidden: false, displayOrder: 2 },
      { label: "Referral", value: "referral", hidden: false, displayOrder: 3 },
      { label: "Social Media", value: "social_media", hidden: false, displayOrder: 4 },
      { label: "Event/Expo", value: "event_expo", hidden: false, displayOrder: 5 },
      { label: "Venue Partner", value: "venue_partner", hidden: false, displayOrder: 6 },
      { label: "Returning Client", value: "returning_client", hidden: false, displayOrder: 7 },
    ],
  },
  {
    name: "lead_source_detail",
    label: "Lead Source Detail",
    type: "enumeration",
    fieldType: "select",
    groupName: "simply_seated_client",
    description: "Detailed source of the lead",
    options: [
      { label: "Google Search", value: "google_search", hidden: false, displayOrder: 0 },
      { label: "Instagram", value: "instagram", hidden: false, displayOrder: 1 },
      { label: "Facebook", value: "facebook", hidden: false, displayOrder: 2 },
      { label: "LinkedIn", value: "linkedin", hidden: false, displayOrder: 3 },
      { label: "Word of Mouth", value: "word_of_mouth", hidden: false, displayOrder: 4 },
      { label: "Venue Referral", value: "venue_referral", hidden: false, displayOrder: 5 },
      { label: "Industry Event", value: "industry_event", hidden: false, displayOrder: 6 },
      { label: "Direct Outreach", value: "direct_outreach", hidden: false, displayOrder: 7 },
      { label: "Repeat Client", value: "repeat_client", hidden: false, displayOrder: 8 },
    ],
  },
  {
    name: "external_system_id",
    label: "External System ID",
    type: "string",
    fieldType: "text",
    groupName: "simply_seated_client",
    description: "ID from external systems (e.g., Wueyo)",
  },
  {
    name: "category_of_interest",
    label: "Category of Interest",
    type: "enumeration",
    fieldType: "checkbox",
    groupName: "simply_seated_client",
    description: "Hire categories the contact is interested in",
    options: [
      { label: "Furniture", value: "furniture", hidden: false, displayOrder: 0 },
      { label: "Tableware", value: "tableware", hidden: false, displayOrder: 1 },
      { label: "Lighting", value: "lighting", hidden: false, displayOrder: 2 },
      { label: "Styling Props", value: "styling_props", hidden: false, displayOrder: 3 },
      { label: "Bars & Servery", value: "bars_servery", hidden: false, displayOrder: 4 },
      { label: "Flooring", value: "flooring", hidden: false, displayOrder: 5 },
      { label: "Structures & Marquees", value: "structures_marquees", hidden: false, displayOrder: 6 },
      { label: "Catering Equipment", value: "catering_equipment", hidden: false, displayOrder: 7 },
      { label: "Linens", value: "linens", hidden: false, displayOrder: 8 },
    ],
  },
];

// Company Properties
const COMPANY_PROPERTIES = [
  {
    name: "client_type",
    label: "Client Type",
    type: "enumeration",
    fieldType: "select",
    groupName: "simply_seated_company",
    description: "Type of client organisation",
    options: [
      { label: "Individual/Private", value: "individual_private", hidden: false, displayOrder: 0 },
      { label: "Corporate (Direct)", value: "corporate_direct", hidden: false, displayOrder: 1 },
      { label: "Event Agency/PCO", value: "event_agency_pco", hidden: false, displayOrder: 2 },
      { label: "Brand/Marketing Agency", value: "brand_marketing_agency", hidden: false, displayOrder: 3 },
      { label: "Venue", value: "venue", hidden: false, displayOrder: 4 },
      { label: "Not-for-Profit/Charity", value: "nfp_charity", hidden: false, displayOrder: 5 },
      { label: "Government", value: "government", hidden: false, displayOrder: 6 },
    ],
  },
  {
    name: "billing_contact_name",
    label: "Billing Contact Name",
    type: "string",
    fieldType: "text",
    groupName: "simply_seated_company",
    description: "Name of the billing contact at the company",
  },
  {
    name: "accounts_email",
    label: "Accounts Email",
    type: "string",
    fieldType: "text",
    groupName: "simply_seated_company",
    description: "Email address for invoices and accounts",
  },
  {
    name: "repeat_client",
    label: "Repeat Client",
    type: "bool",
    fieldType: "booleancheckbox",
    groupName: "simply_seated_company",
    description: "Has this company booked with Simply Seated before?",
  },
  {
    name: "client_industry",
    label: "Client Industry",
    type: "enumeration",
    fieldType: "select",
    groupName: "simply_seated_company",
    description: "Industry sector of the client",
    options: [
      { label: "Finance & Banking", value: "finance_banking", hidden: false, displayOrder: 0 },
      { label: "Technology", value: "technology", hidden: false, displayOrder: 1 },
      { label: "Healthcare", value: "healthcare", hidden: false, displayOrder: 2 },
      { label: "Professional Services", value: "professional_services", hidden: false, displayOrder: 3 },
      { label: "Retail", value: "retail", hidden: false, displayOrder: 4 },
      { label: "Hospitality", value: "hospitality", hidden: false, displayOrder: 5 },
      { label: "Education", value: "education", hidden: false, displayOrder: 6 },
      { label: "Government", value: "government", hidden: false, displayOrder: 7 },
      { label: "Non-Profit", value: "non_profit", hidden: false, displayOrder: 8 },
      { label: "Entertainment", value: "entertainment", hidden: false, displayOrder: 9 },
      { label: "Manufacturing", value: "manufacturing", hidden: false, displayOrder: 10 },
    ],
  },
];

// Deal Properties
const DEAL_PROPERTIES = [
  // Event Classification
  {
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
    ],
  },
  {
    name: "business_group",
    label: "Business Group",
    type: "enumeration",
    fieldType: "select",
    groupName: "simply_seated_event",
    description: "Simply Seated business group",
    options: [
      { label: "General Hire", value: "general_hire", hidden: false, displayOrder: 0 },
      { label: "Expo & Events", value: "expo_events", hidden: false, displayOrder: 1 },
      { label: "Activations & Experiential", value: "activations_experiential", hidden: false, displayOrder: 2 },
      { label: "Major Events", value: "major_events", hidden: false, displayOrder: 3 },
      { label: "Parties & Weddings", value: "parties_weddings", hidden: false, displayOrder: 4 },
    ],
  },
  {
    name: "event_scale",
    label: "Event Scale",
    type: "enumeration",
    fieldType: "select",
    groupName: "simply_seated_event",
    description: "Expected guest count range",
    options: [
      { label: "Intimate (Under 50)", value: "intimate_under_50", hidden: false, displayOrder: 0 },
      { label: "Small (50-100)", value: "small_50_100", hidden: false, displayOrder: 1 },
      { label: "Medium (100-250)", value: "medium_100_250", hidden: false, displayOrder: 2 },
      { label: "Large (250-500)", value: "large_250_500", hidden: false, displayOrder: 3 },
      { label: "Major (500+)", value: "major_500_plus", hidden: false, displayOrder: 4 },
    ],
  },
  // Event Logistics
  {
    name: "event_start_date",
    label: "Event Start Date",
    type: "date",
    fieldType: "date",
    groupName: "simply_seated_logistics",
    description: "Event start date",
  },
  {
    name: "event_end_date",
    label: "Event End Date",
    type: "date",
    fieldType: "date",
    groupName: "simply_seated_logistics",
    description: "Event end date",
  },
  {
    name: "event_location",
    label: "Event Location",
    type: "string",
    fieldType: "text",
    groupName: "simply_seated_logistics",
    description: "Address or location of the event",
  },
  {
    name: "venue_name",
    label: "Venue Name",
    type: "string",
    fieldType: "text",
    groupName: "simply_seated_logistics",
    description: "Name of the venue",
  },
  {
    name: "event_state",
    label: "Event State",
    type: "enumeration",
    fieldType: "select",
    groupName: "simply_seated_logistics",
    description: "Australian state where event is held",
    options: [
      { label: "NSW", value: "nsw", hidden: false, displayOrder: 0 },
      { label: "VIC", value: "vic", hidden: false, displayOrder: 1 },
      { label: "QLD", value: "qld", hidden: false, displayOrder: 2 },
      { label: "SA", value: "sa", hidden: false, displayOrder: 3 },
      { label: "WA", value: "wa", hidden: false, displayOrder: 4 },
      { label: "TAS", value: "tas", hidden: false, displayOrder: 5 },
      { label: "NT", value: "nt", hidden: false, displayOrder: 6 },
      { label: "ACT", value: "act", hidden: false, displayOrder: 7 },
    ],
  },
  {
    name: "bump_in_datetime",
    label: "Bump-In Date/Time",
    type: "datetime",
    fieldType: "date",
    groupName: "simply_seated_logistics",
    description: "When setup/delivery occurs",
  },
  {
    name: "bump_out_datetime",
    label: "Bump-Out Date/Time",
    type: "datetime",
    fieldType: "date",
    groupName: "simply_seated_logistics",
    description: "When collection/packdown occurs",
  },
  {
    name: "access_restrictions",
    label: "Access Restrictions",
    type: "enumeration",
    fieldType: "checkbox",
    groupName: "simply_seated_logistics",
    description: "Site access limitations",
    options: [
      { label: "Limited Vehicle Access", value: "limited_vehicle_access", hidden: false, displayOrder: 0 },
      { label: "Lift Access Only", value: "lift_access_only", hidden: false, displayOrder: 1 },
      { label: "Stairs Only", value: "stairs_only", hidden: false, displayOrder: 2 },
      { label: "Time-Restricted Bump-In", value: "time_restricted_bump_in", hidden: false, displayOrder: 3 },
      { label: "Overnight Bump-In", value: "overnight_bump_in", hidden: false, displayOrder: 4 },
      { label: "Heritage Site", value: "heritage_site", hidden: false, displayOrder: 5 },
      { label: "Venue Rules Apply", value: "venue_rules_apply", hidden: false, displayOrder: 6 },
      { label: "Union Site", value: "union_site", hidden: false, displayOrder: 7 },
    ],
  },
  // Styling & Hire
  {
    name: "hire_scope",
    label: "Hire Scope",
    type: "enumeration",
    fieldType: "checkbox",
    groupName: "simply_seated_styling",
    description: "Categories included in the hire",
    options: [
      { label: "Furniture", value: "furniture", hidden: false, displayOrder: 0 },
      { label: "Tableware", value: "tableware", hidden: false, displayOrder: 1 },
      { label: "Glassware", value: "glassware", hidden: false, displayOrder: 2 },
      { label: "Lighting", value: "lighting", hidden: false, displayOrder: 3 },
      { label: "Styling Props", value: "styling_props", hidden: false, displayOrder: 4 },
      { label: "Bars", value: "bars", hidden: false, displayOrder: 5 },
      { label: "Flooring", value: "flooring", hidden: false, displayOrder: 6 },
      { label: "Structures", value: "structures", hidden: false, displayOrder: 7 },
      { label: "Catering Equipment", value: "catering_equipment", hidden: false, displayOrder: 8 },
      { label: "Linens", value: "linens", hidden: false, displayOrder: 9 },
      { label: "Full Event Package", value: "full_event_package", hidden: false, displayOrder: 10 },
    ],
  },
  {
    name: "style_direction",
    label: "Theme/Style Direction",
    type: "string",
    fieldType: "textarea",
    groupName: "simply_seated_styling",
    description: "Client's style preferences and theme direction",
  },
  {
    name: "brand_guidelines_provided",
    label: "Brand Guidelines Provided",
    type: "bool",
    fieldType: "booleancheckbox",
    groupName: "simply_seated_styling",
    description: "Has the client provided brand guidelines?",
  },
  {
    name: "floor_plan_supplied",
    label: "Floor Plan Supplied",
    type: "bool",
    fieldType: "booleancheckbox",
    groupName: "simply_seated_styling",
    description: "Has the client provided a floor plan?",
  },
  // Commercials
  {
    name: "external_booking_id",
    label: "External Booking ID",
    type: "string",
    fieldType: "text",
    groupName: "simply_seated_commercials",
    description: "Booking ID from Wueyo or external system",
  },
  {
    name: "quote_value",
    label: "Quote Value",
    type: "number",
    fieldType: "number",
    groupName: "simply_seated_commercials",
    description: "Total quote value in AUD",
  },
  {
    name: "budget_range",
    label: "Indicative Budget",
    type: "enumeration",
    fieldType: "select",
    groupName: "simply_seated_commercials",
    description: "Client's budget range",
    options: [
      { label: "Under $5,000", value: "under_5000", hidden: false, displayOrder: 0 },
      { label: "$5,000 - $15,000", value: "5000_15000", hidden: false, displayOrder: 1 },
      { label: "$15,000 - $30,000", value: "15000_30000", hidden: false, displayOrder: 2 },
      { label: "$30,000 - $50,000", value: "30000_50000", hidden: false, displayOrder: 3 },
      { label: "$50,000 - $100,000", value: "50000_100000", hidden: false, displayOrder: 4 },
      { label: "$100,000+", value: "100000_plus", hidden: false, displayOrder: 5 },
    ],
  },
  {
    name: "deposit_required",
    label: "Deposit Required",
    type: "bool",
    fieldType: "booleancheckbox",
    groupName: "simply_seated_commercials",
    description: "Is a deposit required for this booking?",
  },
  {
    name: "po_required",
    label: "PO Required",
    type: "bool",
    fieldType: "booleancheckbox",
    groupName: "simply_seated_commercials",
    description: "Does the client require a PO?",
  },
  {
    name: "decision_deadline",
    label: "Decision Deadline",
    type: "date",
    fieldType: "date",
    groupName: "simply_seated_commercials",
    description: "Date by which client needs to confirm",
  },
  {
    name: "event_confirmed",
    label: "Event Confirmed",
    type: "bool",
    fieldType: "booleancheckbox",
    groupName: "simply_seated_commercials",
    description: "Has the event been confirmed/booked?",
  },
  // Internal
  {
    name: "styling_complexity",
    label: "Styling Complexity",
    type: "enumeration",
    fieldType: "select",
    groupName: "simply_seated_internal",
    description: "Internal assessment of job complexity",
    options: [
      { label: "Standard", value: "standard", hidden: false, displayOrder: 0 },
      { label: "Complex", value: "complex", hidden: false, displayOrder: 1 },
      { label: "Premium/Bespoke", value: "premium_bespoke", hidden: false, displayOrder: 2 },
    ],
  },
  {
    name: "risk_level",
    label: "Risk Level",
    type: "enumeration",
    fieldType: "select",
    groupName: "simply_seated_internal",
    description: "Internal risk assessment",
    options: [
      { label: "Low", value: "low", hidden: false, displayOrder: 0 },
      { label: "Medium", value: "medium", hidden: false, displayOrder: 1 },
      { label: "High", value: "high", hidden: false, displayOrder: 2 },
    ],
  },
  {
    name: "deal_notes",
    label: "Deal Notes",
    type: "string",
    fieldType: "textarea",
    groupName: "simply_seated_internal",
    description: "Internal notes about the deal",
  },
];

// Ticket Properties
const TICKET_PROPERTIES = [
  {
    name: "issue_type",
    label: "Issue Type",
    type: "enumeration",
    fieldType: "select",
    groupName: "simply_seated_service",
    description: "Category of service issue",
    options: [
      { label: "Damage Report", value: "damage_report", hidden: false, displayOrder: 0 },
      { label: "Missing/Lost Items", value: "missing_lost_items", hidden: false, displayOrder: 1 },
      { label: "Delivery Issue", value: "delivery_issue", hidden: false, displayOrder: 2 },
      { label: "Collection Issue", value: "collection_issue", hidden: false, displayOrder: 3 },
      { label: "Quality Complaint", value: "quality_complaint", hidden: false, displayOrder: 4 },
      { label: "Billing Query", value: "billing_query", hidden: false, displayOrder: 5 },
      { label: "Change Request", value: "change_request", hidden: false, displayOrder: 6 },
      { label: "Stock Availability", value: "stock_availability", hidden: false, displayOrder: 7 },
      { label: "General Inquiry", value: "general_inquiry", hidden: false, displayOrder: 8 },
    ],
  },
  {
    name: "ss_priority",
    label: "Priority",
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
    name: "event_date",
    label: "Event Date",
    type: "date",
    fieldType: "date",
    groupName: "simply_seated_service",
    description: "Date of the related event (for prioritisation)",
  },
  {
    name: "damage_cost",
    label: "Damage Cost",
    type: "number",
    fieldType: "number",
    groupName: "simply_seated_service",
    description: "Cost of damages in AUD",
  },
  {
    name: "items_affected",
    label: "Items Affected",
    type: "string",
    fieldType: "textarea",
    groupName: "simply_seated_service",
    description: "List of items damaged/missing (for Wueyo reconciliation)",
  },
  {
    name: "resolution_type",
    label: "Resolution Type",
    type: "enumeration",
    fieldType: "select",
    groupName: "simply_seated_service",
    description: "How the issue was resolved",
    options: [
      { label: "Refund", value: "refund", hidden: false, displayOrder: 0 },
      { label: "Credit", value: "credit", hidden: false, displayOrder: 1 },
      { label: "Replacement", value: "replacement", hidden: false, displayOrder: 2 },
      { label: "Charge Client", value: "charge_client", hidden: false, displayOrder: 3 },
      { label: "No Action Required", value: "no_action", hidden: false, displayOrder: 4 },
    ],
  },
  {
    name: "client_at_fault",
    label: "Client at Fault",
    type: "bool",
    fieldType: "booleancheckbox",
    groupName: "simply_seated_service",
    description: "Is the client responsible for the damage/issue?",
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

// ============================================================================
// DEPLOYMENT FUNCTIONS
// ============================================================================

async function createPropertyGroup(objectType, group, displayOrder) {
  const result = await apiRequest(`/crm/v3/properties/${objectType}/groups`, 'POST', {
    name: group.name,
    label: group.label,
    displayOrder,
  });

  if (result.ok) {
    log(`  ✓ Created group: ${group.name}`);
    return { success: true, name: group.name };
  } else if (result.error?.includes('already exists') || result.status === 409) {
    log(`  ~ Group exists: ${group.name}`);
    return { success: true, name: group.name, existed: true };
  } else {
    log(`  ✗ Error creating group ${group.name}: ${result.error}`);
    return { success: false, name: group.name, error: result.error };
  }
}

async function createProperty(objectType, property) {
  const result = await apiRequest(`/crm/v3/properties/${objectType}`, 'POST', property);

  if (result.ok) {
    log(`  ✓ Created property: ${property.name}`);
    return { success: true, name: property.name };
  } else if (result.error?.includes('already exists') || result.status === 409) {
    log(`  ~ Property exists: ${property.name}`);
    return { success: true, name: property.name, existed: true };
  } else {
    log(`  ✗ Error creating property ${property.name}: ${result.error}`);
    return { success: false, name: property.name, error: result.error };
  }
}

async function createPipeline(objectType, pipeline) {
  const result = await apiRequest(`/crm/v3/pipelines/${objectType}`, 'POST', pipeline);

  if (result.ok) {
    log(`  ✓ Created pipeline: ${pipeline.label}`);
    return { success: true, label: pipeline.label, id: result.data?.id };
  } else if (result.error?.includes('already exists') || result.status === 409) {
    log(`  ~ Pipeline may exist: ${pipeline.label}`);
    return { success: true, label: pipeline.label, existed: true };
  } else {
    log(`  ✗ Error creating pipeline ${pipeline.label}: ${result.error}`);
    return { success: false, label: pipeline.label, error: result.error };
  }
}

// ============================================================================
// MAIN EXECUTION
// ============================================================================

async function main() {
  console.log('='.repeat(60));
  log('Starting Simply Seated HubSpot Configuration Deployment');
  log('Configuration Document Version: 1.3');
  console.log('='.repeat(60));

  const results = {
    groups: { created: 0, existed: 0, errors: 0 },
    properties: { created: 0, existed: 0, errors: 0 },
    pipelines: { created: 0, existed: 0, errors: 0 },
  };

  // Step 1: Create Property Groups
  log('\nSTEP 1: Creating Property Groups...');
  for (const [objectType, groups] of Object.entries(PROPERTY_GROUPS)) {
    log(`\n  Creating groups for ${objectType}...`);
    for (let i = 0; i < groups.length; i++) {
      const result = await createPropertyGroup(objectType, groups[i], i);
      if (result.success) {
        if (result.existed) results.groups.existed++;
        else results.groups.created++;
      } else {
        results.groups.errors++;
      }
    }
  }

  // Step 2: Create Properties
  log('\nSTEP 2: Creating Custom Properties...');

  log('\n  Creating Contact properties...');
  for (const prop of CONTACT_PROPERTIES) {
    const result = await createProperty('contacts', prop);
    if (result.success) {
      if (result.existed) results.properties.existed++;
      else results.properties.created++;
    } else {
      results.properties.errors++;
    }
  }

  log('\n  Creating Company properties...');
  for (const prop of COMPANY_PROPERTIES) {
    const result = await createProperty('companies', prop);
    if (result.success) {
      if (result.existed) results.properties.existed++;
      else results.properties.created++;
    } else {
      results.properties.errors++;
    }
  }

  log('\n  Creating Deal properties...');
  for (const prop of DEAL_PROPERTIES) {
    const result = await createProperty('deals', prop);
    if (result.success) {
      if (result.existed) results.properties.existed++;
      else results.properties.created++;
    } else {
      results.properties.errors++;
    }
  }

  log('\n  Creating Ticket properties...');
  for (const prop of TICKET_PROPERTIES) {
    const result = await createProperty('tickets', prop);
    if (result.success) {
      if (result.existed) results.properties.existed++;
      else results.properties.created++;
    } else {
      results.properties.errors++;
    }
  }

  // Step 3: Create Pipelines
  log('\nSTEP 3: Creating Pipelines...');

  log('\n  Creating Events Pipeline (Deals)...');
  let pipelineResult = await createPipeline('deals', EVENTS_PIPELINE);
  if (pipelineResult.success) {
    if (pipelineResult.existed) results.pipelines.existed++;
    else results.pipelines.created++;
  } else {
    results.pipelines.errors++;
  }

  log('\n  Creating Service Pipeline (Tickets)...');
  pipelineResult = await createPipeline('tickets', TICKET_PIPELINE);
  if (pipelineResult.success) {
    if (pipelineResult.existed) results.pipelines.existed++;
    else results.pipelines.created++;
  } else {
    results.pipelines.errors++;
  }

  // Summary
  console.log('\n' + '='.repeat(60));
  log('DEPLOYMENT COMPLETE');
  console.log('='.repeat(60));

  const totalGroups = Object.values(PROPERTY_GROUPS).reduce((sum, g) => sum + g.length, 0);
  const totalProps = CONTACT_PROPERTIES.length + COMPANY_PROPERTIES.length +
                     DEAL_PROPERTIES.length + TICKET_PROPERTIES.length;
  const totalPipelines = 2;

  console.log(`
Summary:
  Property Groups: ${results.groups.created} created, ${results.groups.existed} existed, ${results.groups.errors} errors (${totalGroups} total)
  Properties:      ${results.properties.created} created, ${results.properties.existed} existed, ${results.properties.errors} errors (${totalProps} total)
  Pipelines:       ${results.pipelines.created} created, ${results.pipelines.existed} existed, ${results.pipelines.errors} errors (${totalPipelines} total)

  Total Errors: ${results.groups.errors + results.properties.errors + results.pipelines.errors}
`);

  return results;
}

main().catch(console.error);
