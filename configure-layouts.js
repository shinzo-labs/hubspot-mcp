#!/usr/bin/env node
/**
 * Simply Seated - Record Layout Configuration
 * Verifies properties and documents record card/sidebar layouts
 */

import { apiRequest, delay } from './lib/hubspot-deploy.js';

const ACCESS_TOKEN = process.env.HUBSPOT_ACCESS_TOKEN;

if (!ACCESS_TOKEN) {
  console.error('ERROR: HUBSPOT_ACCESS_TOKEN not set');
  process.exit(1);
}

function log(msg) {
  console.log(`[${new Date().toISOString()}] ${msg}`);
}

// =============================================================================
// REQUIRED PROPERTIES FOR EACH LAYOUT
// =============================================================================
const LAYOUT_REQUIREMENTS = {
  deals: {
    leftSidebar: [
      'event_start_date',
      'event_end_date',
      'venue_name',
      'event_location',
      'event_type',
      'event_state',
    ],
    highlightCard: [
      'amount',           // Standard HubSpot field
      'budget_range',
      'deposit_status',
      'bond_status',
      'event_confirmed',
    ],
    middleColumn: [
      'hire_scope',
      'style_direction',
      'access_restrictions',
      'bump_in_datetime',
      'bump_out_datetime',
    ],
    projectSection: [
      'project_status',
      'project_manager',
      'warehouse_team',
      'delivery_team',
      'prep_checklist_complete',
      'items_packed',
    ],
  },
  contacts: {
    aboutSection: [
      'inquiry_source',
      'lead_source_detail',
      'category_of_interest',
      'external_system_id',
    ],
    highlightCard: [
      'total_deal_value',
      'number_of_events',
      'phone',
      'email',
    ],
  },
  companies: {
    aboutSection: [
      'client_type',
      'client_industry',
      'is_vip_client',
      'repeat_client',
      'bond_exempt',
      'has_account_terms',
      'standard_discount',
    ],
    highlightCard: [
      'is_vip_client',
      'client_type',
      'abn',
    ],
    billingSection: [
      'billing_contact_name',
      'accounts_email',
    ],
  },
  tickets: {
    aboutSection: [
      'issue_type',
      'ss_ticket_priority',
      'related_deal_id',
      'ticket_event_date',
    ],
    highlightCard: [
      'damage_cost',
      'resolution_type',
      'client_at_fault',
      'sla_status',
    ],
    resolutionSection: [
      'items_affected',
      'resolution_type',
      'escalation_level',
    ],
  },
};

async function checkProperties(objectType, properties) {
  const result = await apiRequest(ACCESS_TOKEN, `/crm/v3/properties/${objectType}`);
  if (!result.ok) {
    return { found: [], missing: properties };
  }

  const existingProps = new Set(result.data?.results?.map(p => p.name) || []);
  const found = properties.filter(p => existingProps.has(p));
  const missing = properties.filter(p => !existingProps.has(p));

  return { found, missing };
}

async function main() {
  console.log('='.repeat(60));
  log('Simply Seated - Record Layout Configuration');
  console.log('='.repeat(60));

  // Check all required properties exist
  log('\n🔍 Verifying Required Properties...\n');

  const allMissing = {};

  for (const [objectType, sections] of Object.entries(LAYOUT_REQUIREMENTS)) {
    const allProps = [...new Set(Object.values(sections).flat())];
    const { found, missing } = await checkProperties(objectType, allProps);

    log(`${objectType.toUpperCase()}:`);
    log(`  ✓ Found: ${found.length} properties`);
    if (missing.length > 0) {
      log(`  ✗ Missing: ${missing.join(', ')}`);
      allMissing[objectType] = missing;
    }
    await delay(300);
  }

  // Output layout configuration instructions
  console.log('\n' + '='.repeat(60));
  log('RECORD LAYOUT CONFIGURATION');
  console.log('='.repeat(60));

  console.log(`
📋 HOW TO CONFIGURE RECORD LAYOUTS IN HUBSPOT
=============================================

Go to: Settings ⚙️ > Data Management > Objects > [Object Type] > Record Customization

Or directly edit a record and click "Customize record" in the top right.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🎯 DEAL RECORD LAYOUT
━━━━━━━━━━━━━━━━━━━━━

LEFT SIDEBAR - "Key Event Details" card:
┌─────────────────────────────────┐
│ EVENT DETAILS                   │
├─────────────────────────────────┤
│ Event Start Date                │
│ Event End Date                  │
│ Venue Name                      │
│ Event Location                  │
│ Event Type                      │
│ Event State                     │
└─────────────────────────────────┘

HIGHLIGHT CARD (top of middle column):
┌─────────────────────────────────┐
│ Deal Amount    │ Budget Range   │
│ Deposit Status │ Bond Status    │
│ Event Confirmed                 │
└─────────────────────────────────┘

MIDDLE COLUMN - "Styling & Logistics" section:
  • Hire Scope
  • Theme/Style Direction
  • Access Restrictions
  • Bump-In Date/Time
  • Bump-Out Date/Time

MIDDLE COLUMN - "Project Status" section:
  • Project Status
  • Project Manager
  • Warehouse Team / Delivery Team
  • Prep Checklist Complete
  • Items Packed

RIGHT SIDEBAR:
  • Associated Contacts (with role labels)
  • Associated Company
  • Associated Tickets
  • Activity Timeline

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

👤 CONTACT RECORD LAYOUT
━━━━━━━━━━━━━━━━━━━━━━━━

LEFT SIDEBAR - "About" section:
┌─────────────────────────────────┐
│ ABOUT THIS CONTACT              │
├─────────────────────────────────┤
│ Inquiry Source                  │
│ Lead Source Detail              │
│ Category of Interest            │
│ External System ID              │
└─────────────────────────────────┘

HIGHLIGHT CARD:
┌─────────────────────────────────┐
│ Total Deal Value │ # of Events  │
│ Phone            │ Email        │
└─────────────────────────────────┘

RIGHT SIDEBAR:
  • Associated Deals (PROMINENT - show deal name + amount)
  • Associated Company
  • Recent Activity

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🏢 COMPANY RECORD LAYOUT
━━━━━━━━━━━━━━━━━━━━━━━━

LEFT SIDEBAR - "Client Details" section:
┌─────────────────────────────────┐
│ CLIENT PROFILE                  │
├─────────────────────────────────┤
│ Client Type                     │
│ Client Industry                 │
│ ⭐ VIP Client                   │
│ Repeat Client                   │
│ Bond Exempt                     │
│ Has Account Terms               │
│ Standard Discount %             │
└─────────────────────────────────┘

LEFT SIDEBAR - "Billing" section:
┌─────────────────────────────────┐
│ BILLING INFORMATION             │
├─────────────────────────────────┤
│ ABN                             │
│ Billing Contact Name            │
│ Accounts Email                  │
└─────────────────────────────────┘

HIGHLIGHT CARD:
┌─────────────────────────────────┐
│ ⭐ VIP Status  │ Client Type    │
│ ABN                             │
└─────────────────────────────────┘

RIGHT SIDEBAR:
  • Associated Deals (show ALL with amounts)
  • Associated Contacts (with role labels)
  • Recent Activity

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🎫 TICKET RECORD LAYOUT
━━━━━━━━━━━━━━━━━━━━━━━━

LEFT SIDEBAR - "Issue Details" section:
┌─────────────────────────────────┐
│ ISSUE DETAILS                   │
├─────────────────────────────────┤
│ Issue Type                      │
│ SS Priority                     │
│ Related Deal ID                 │
│ Event Date                      │
│ SLA Status                      │
└─────────────────────────────────┘

HIGHLIGHT CARD:
┌─────────────────────────────────┐
│ Damage Cost    │ SLA Status     │
│ Resolution Type│ Client Fault   │
└─────────────────────────────────┘

MIDDLE COLUMN - "Resolution" section:
  • Items Affected
  • Resolution Type
  • Escalation Level
  • Resolution Notes

RIGHT SIDEBAR:
  • Associated Deal (LINKED - click to open)
  • Associated Contact
  • Activity Timeline

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🔧 STEPS TO CONFIGURE
━━━━━━━━━━━━━━━━━━━━━━

1. Go to Settings > Objects > Deals > Record Customization
2. Click "Customize the middle column"
3. Add sections and drag properties into them
4. Click "Customize the left sidebar"
5. Create cards for "Event Details", "Project Status"
6. Click "Customize the right sidebar"
7. Ensure associations are visible

Repeat for Contacts, Companies, and Tickets.

💡 PRO TIPS
━━━━━━━━━━━

• Use conditional formatting for VIP clients (gold star)
• Set up quick filters on deals by event_type
• Create saved views for each pipeline stage
• Enable association labels in sidebar settings
• Consider creating a custom "Deal Summary" CRM card
`);

  // Check if any properties are missing
  const totalMissing = Object.values(allMissing).flat().length;
  if (totalMissing > 0) {
    console.log(`
⚠️  MISSING PROPERTIES
━━━━━━━━━━━━━━━━━━━━━━
Some properties need to be created first:`);

    for (const [objectType, props] of Object.entries(allMissing)) {
      if (props.length > 0) {
        console.log(`\n${objectType}:`);
        props.forEach(p => console.log(`  - ${p}`));
      }
    }

    console.log(`
Run the main deployment script to create missing properties:
  node deploy.js portals/simply-seated.js
`);
  }

  console.log('\n' + '='.repeat(60));
  log('CONFIGURATION GUIDE COMPLETE');
  console.log('='.repeat(60));
}

main().catch(console.error);
