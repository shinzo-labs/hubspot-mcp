#!/usr/bin/env node
/**
 * Simply Seated - Reporting Setup
 * Creates lists, calculated properties, and tests reporting APIs
 */

import { apiRequest, createProperty, delay, BOOL_OPTIONS } from './lib/hubspot-deploy.js';

const ACCESS_TOKEN = process.env.HUBSPOT_ACCESS_TOKEN;

if (!ACCESS_TOKEN) {
  console.error('ERROR: HUBSPOT_ACCESS_TOKEN not set');
  process.exit(1);
}

function log(msg) {
  console.log(`[${new Date().toISOString()}] ${msg}`);
}

// Additional properties needed for reporting
const REPORTING_PROPERTIES = {
  deals: [
    {
      name: "days_in_current_stage",
      label: "Days in Current Stage",
      type: "number",
      fieldType: "number",
      groupName: "simply_seated_internal",
      description: "Number of days deal has been in current stage",
      calculated: true,
    },
    {
      name: "days_to_close",
      label: "Days to Close",
      type: "number",
      fieldType: "number",
      groupName: "simply_seated_internal",
      description: "Total days from creation to close",
    },
    {
      name: "inquiry_to_quote_days",
      label: "Days: Inquiry to Quote",
      type: "number",
      fieldType: "number",
      groupName: "simply_seated_internal",
      description: "Days from inquiry to quote issued",
    },
    {
      name: "quote_to_booking_days",
      label: "Days: Quote to Booking",
      type: "number",
      fieldType: "number",
      groupName: "simply_seated_internal",
      description: "Days from quote to booking confirmed",
    },
    {
      name: "assigned_consultant",
      label: "Assigned Consultant",
      type: "string",
      fieldType: "text",
      groupName: "simply_seated_internal",
      description: "Sales consultant assigned to this deal",
    },
  ],
  contacts: [
    {
      name: "total_deal_value",
      label: "Total Deal Value",
      type: "number",
      fieldType: "number",
      groupName: "simply_seated_client",
      description: "Sum of all associated deal values",
    },
    {
      name: "number_of_events",
      label: "Number of Events",
      type: "number",
      fieldType: "number",
      groupName: "simply_seated_client",
      description: "Count of events booked",
    },
  ],
};

// Lists for reporting segments
const LISTS = [
  {
    name: "SS - Hot Leads (Quote Issued)",
    objectTypeId: "0-3",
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
            values: ["2516242922"] // Quote Issued stage
          }
        }
      ]
    },
    dynamic: true
  },
  {
    name: "SS - Upcoming Events (Next 30 Days)",
    objectTypeId: "0-3",
    filterBranch: {
      filterBranchType: "AND",
      filterBranchOperator: "AND",
      filters: [
        {
          filterType: "PROPERTY",
          property: "event_start_date",
          operation: {
            operationType: "TIME_RANGED",
            operator: "IS_BETWEEN",
            lowerBoundTimePoint: { timeType: "TODAY" },
            upperBoundTimePoint: { timeType: "OFFSET", offset: { amount: 30, unit: "DAY" } }
          }
        }
      ]
    },
    dynamic: true
  },
  {
    name: "SS - VIP Clients",
    objectTypeId: "0-2",
    filterBranch: {
      filterBranchType: "AND",
      filterBranchOperator: "AND",
      filters: [
        {
          filterType: "PROPERTY",
          property: "is_vip_client",
          operation: {
            operationType: "ENUMERATION",
            operator: "IS_ANY_OF",
            values: ["true"]
          }
        }
      ]
    },
    dynamic: true
  },
  {
    name: "SS - Repeat Clients",
    objectTypeId: "0-2",
    filterBranch: {
      filterBranchType: "AND",
      filterBranchOperator: "AND",
      filters: [
        {
          filterType: "PROPERTY",
          property: "repeat_client",
          operation: {
            operationType: "ENUMERATION",
            operator: "IS_ANY_OF",
            values: ["true"]
          }
        }
      ]
    },
    dynamic: true
  },
  {
    name: "SS - Website Inquiries",
    objectTypeId: "0-1",
    filterBranch: {
      filterBranchType: "AND",
      filterBranchOperator: "AND",
      filters: [
        {
          filterType: "PROPERTY",
          property: "inquiry_source",
          operation: {
            operationType: "ENUMERATION",
            operator: "IS_ANY_OF",
            values: ["website_form"]
          }
        }
      ]
    },
    dynamic: true
  },
  {
    name: "SS - Open Service Tickets",
    objectTypeId: "0-5",
    filterBranch: {
      filterBranchType: "AND",
      filterBranchOperator: "AND",
      filters: [
        {
          filterType: "PROPERTY",
          property: "hs_pipeline_stage",
          operation: {
            operationType: "ENUMERATION",
            operator: "IS_ANY_OF",
            values: ["2516058596", "2516058597", "2516058598"] // New, In Progress, Waiting
          }
        }
      ]
    },
    dynamic: true
  },
];

async function createList(list) {
  const result = await apiRequest(ACCESS_TOKEN, '/crm/v3/lists/', 'POST', list);
  return result;
}

async function listExistingLists() {
  const result = await apiRequest(ACCESS_TOKEN, '/crm/v3/lists/');
  return result.ok ? result.data?.lists || [] : [];
}

async function checkReportingAPIs() {
  log('\n🔍 Checking Available Reporting APIs...\n');

  // Check Analytics API
  const analyticsEndpoints = [
    '/analytics/v2/reports',
    '/analytics/v2/views',
    '/reports/v3/reports',
  ];

  for (const endpoint of analyticsEndpoints) {
    const result = await apiRequest(ACCESS_TOKEN, endpoint);
    log(`  ${endpoint}: ${result.ok ? '✓ Available' : `✗ ${result.status}`}`);
    await delay(300);
  }
}

async function main() {
  console.log('='.repeat(60));
  log('Simply Seated - Reporting Setup');
  console.log('='.repeat(60));

  // 1. Check reporting APIs
  await checkReportingAPIs();

  // 2. Create reporting properties
  log('\n📊 Creating Reporting Properties...');
  for (const [objectType, properties] of Object.entries(REPORTING_PROPERTIES)) {
    log(`\n  ${objectType}:`);
    for (const prop of properties) {
      const result = await createProperty(ACCESS_TOKEN, objectType, prop);
      if (result.success) {
        log(`    ${result.created ? '✓' : '~'} ${prop.name}`);
      } else {
        log(`    ✗ ${prop.name}: ${result.error}`);
      }
      await delay(300);
    }
  }

  // 3. Create lists
  log('\n📋 Creating Reporting Lists...');
  const existingLists = await listExistingLists();
  const existingNames = new Set(existingLists.map(l => l.name));

  for (const list of LISTS) {
    if (existingNames.has(list.name)) {
      log(`  ~ ${list.name} (exists)`);
      continue;
    }

    const result = await createList(list);
    if (result.ok) {
      log(`  ✓ ${list.name}`);
    } else {
      log(`  ✗ ${list.name}: ${result.error}`);
    }
    await delay(500);
  }

  // Summary and manual report instructions
  console.log('\n' + '='.repeat(60));
  log('SETUP COMPLETE');
  console.log('='.repeat(60));

  console.log(`
📊 REPORTS TO CREATE IN HUBSPOT UI
==================================

Go to: Reports > Reports > Create Report

1. PIPELINE OVERVIEW DASHBOARD
   - Report Type: Deal funnel report
   - Breakdown by: dealstage
   - Metrics: Deal count, Amount, Conversion rate
   - Filter: Pipeline = Events Pipeline

2. ACTIVITY LEADERBOARD
   - Report Type: Activities by rep
   - Metrics: Calls, Emails, Meetings
   - Group by: HubSpot owner
   - Date range: This week/month

3. DEAL VELOCITY REPORT
   - Report Type: Custom report on Deals
   - Show: days_to_close, inquiry_to_quote_days, quote_to_booking_days
   - Group by: event_type or dealstage
   - Note: Populate velocity fields via workflow

4. REVENUE BY EVENT TYPE
   - Report Type: Deals breakdown
   - Metrics: Amount (sum)
   - Breakdown by: event_type
   - Filter: Pipeline = Events Pipeline, Stage = Event Complete

5. INQUIRY SOURCE TRACKING
   - Report Type: Contact report
   - Breakdown by: inquiry_source
   - Show: Count of contacts
   - Can link to associated deal values

6. SERVICE TICKET METRICS
   - Report Type: Ticket report
   - Breakdown by: issue_type
   - Metrics: Count, Time to close
   - Filter by: Pipeline = Service Pipeline

📋 LISTS CREATED
================
- SS - Hot Leads (Quote Issued)
- SS - Upcoming Events (Next 30 Days)
- SS - VIP Clients
- SS - Repeat Clients
- SS - Website Inquiries
- SS - Open Service Tickets

💡 TIP: Create a Dashboard in HubSpot
=====================================
1. Go to Reports > Dashboards > Create dashboard
2. Name: "Simply Seated - Overview"
3. Add reports from above
4. Set permissions for team access
`);
}

main().catch(console.error);
