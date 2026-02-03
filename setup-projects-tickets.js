#!/usr/bin/env node
/**
 * Simply Seated - Projects & Tickets Setup
 * Sets up project tracking, ticket assignment, and SLA configuration
 */

import { apiRequest, createProperty, createWorkflow, delay, BOOL_OPTIONS, OBJECT_TYPE_IDS } from './lib/hubspot-deploy.js';

const ACCESS_TOKEN = process.env.HUBSPOT_ACCESS_TOKEN;

if (!ACCESS_TOKEN) {
  console.error('ERROR: HUBSPOT_ACCESS_TOKEN not set');
  process.exit(1);
}

function log(msg) {
  console.log(`[${new Date().toISOString()}] ${msg}`);
}

// =============================================================================
// PROJECT TRACKING PROPERTIES (on Deals)
// =============================================================================
const PROJECT_PROPERTIES = {
  deals: [
    {
      name: "project_status",
      label: "Project Status",
      type: "enumeration",
      fieldType: "select",
      groupName: "simply_seated_internal",
      description: "Current project preparation status",
      options: [
        { label: "Not Started", value: "not_started", hidden: false, displayOrder: 0 },
        { label: "Planning", value: "planning", hidden: false, displayOrder: 1 },
        { label: "In Preparation", value: "in_preparation", hidden: false, displayOrder: 2 },
        { label: "Ready for Delivery", value: "ready_for_delivery", hidden: false, displayOrder: 3 },
        { label: "Delivered", value: "delivered", hidden: false, displayOrder: 4 },
        { label: "Event Day", value: "event_day", hidden: false, displayOrder: 5 },
        { label: "Collection Pending", value: "collection_pending", hidden: false, displayOrder: 6 },
        { label: "Complete", value: "complete", hidden: false, displayOrder: 7 },
      ],
    },
    {
      name: "project_manager",
      label: "Project Manager",
      type: "string",
      fieldType: "text",
      groupName: "simply_seated_internal",
      description: "Team member managing this event project",
    },
    {
      name: "warehouse_team",
      label: "Warehouse Team",
      type: "string",
      fieldType: "text",
      groupName: "simply_seated_internal",
      description: "Warehouse team assigned for packing",
    },
    {
      name: "delivery_team",
      label: "Delivery Team",
      type: "string",
      fieldType: "text",
      groupName: "simply_seated_internal",
      description: "Delivery/setup team assigned",
    },
    {
      name: "prep_checklist_complete",
      label: "Prep Checklist Complete",
      type: "enumeration",
      fieldType: "booleancheckbox",
      groupName: "simply_seated_internal",
      description: "Has the preparation checklist been completed?",
      options: BOOL_OPTIONS,
    },
    {
      name: "items_packed",
      label: "Items Packed",
      type: "enumeration",
      fieldType: "booleancheckbox",
      groupName: "simply_seated_internal",
      description: "Have all items been packed for this event?",
      options: BOOL_OPTIONS,
    },
    {
      name: "delivery_confirmed",
      label: "Delivery Confirmed",
      type: "enumeration",
      fieldType: "booleancheckbox",
      groupName: "simply_seated_internal",
      description: "Has delivery been confirmed with the client?",
      options: BOOL_OPTIONS,
    },
    {
      name: "collection_confirmed",
      label: "Collection Confirmed",
      type: "enumeration",
      fieldType: "booleancheckbox",
      groupName: "simply_seated_internal",
      description: "Has collection been confirmed with the client?",
      options: BOOL_OPTIONS,
    },
  ],
};

// =============================================================================
// TICKET SLA & ASSIGNMENT PROPERTIES
// =============================================================================
const TICKET_PROPERTIES = {
  tickets: [
    {
      name: "sla_status",
      label: "SLA Status",
      type: "enumeration",
      fieldType: "select",
      groupName: "simply_seated_service",
      description: "Service Level Agreement status",
      options: [
        { label: "Within SLA", value: "within_sla", hidden: false, displayOrder: 0 },
        { label: "At Risk", value: "at_risk", hidden: false, displayOrder: 1 },
        { label: "Breached", value: "breached", hidden: false, displayOrder: 2 },
        { label: "N/A", value: "na", hidden: false, displayOrder: 3 },
      ],
    },
    {
      name: "first_response_time",
      label: "First Response Time (hours)",
      type: "number",
      fieldType: "number",
      groupName: "simply_seated_service",
      description: "Hours until first response",
    },
    {
      name: "resolution_target_hours",
      label: "Resolution Target (hours)",
      type: "number",
      fieldType: "number",
      groupName: "simply_seated_service",
      description: "Target resolution time based on priority",
    },
    {
      name: "escalation_level",
      label: "Escalation Level",
      type: "enumeration",
      fieldType: "select",
      groupName: "simply_seated_service",
      description: "Current escalation level",
      options: [
        { label: "None", value: "none", hidden: false, displayOrder: 0 },
        { label: "Level 1 - Team Lead", value: "level_1", hidden: false, displayOrder: 1 },
        { label: "Level 2 - Manager", value: "level_2", hidden: false, displayOrder: 2 },
        { label: "Level 3 - Director", value: "level_3", hidden: false, displayOrder: 3 },
      ],
    },
    {
      name: "assigned_ops_team",
      label: "Assigned Ops Team",
      type: "enumeration",
      fieldType: "select",
      groupName: "simply_seated_service",
      description: "Operations team responsible",
      options: [
        { label: "Sydney Ops", value: "sydney_ops", hidden: false, displayOrder: 0 },
        { label: "Melbourne Ops", value: "melbourne_ops", hidden: false, displayOrder: 1 },
        { label: "Brisbane Ops", value: "brisbane_ops", hidden: false, displayOrder: 2 },
        { label: "Central Support", value: "central_support", hidden: false, displayOrder: 3 },
      ],
    },
    {
      name: "related_deal_id",
      label: "Related Deal ID",
      type: "string",
      fieldType: "text",
      groupName: "simply_seated_service",
      description: "Associated deal/event ID",
    },
  ],
};

// =============================================================================
// WORKFLOWS FOR AUTOMATION
// =============================================================================
const WORKFLOWS = [
  // Project workflows
  {
    name: "SS - Project: Set Status on Booking",
    objectTypeId: OBJECT_TYPE_IDS.deals,
    description: "Set project_status to 'Planning' when deal confirmed",
  },
  {
    name: "SS - Project: Prep Reminder",
    objectTypeId: OBJECT_TYPE_IDS.deals,
    description: "Create task 14 days before event_start_date",
  },
  {
    name: "SS - Project: Delivery Reminder",
    objectTypeId: OBJECT_TYPE_IDS.deals,
    description: "Create task 3 days before bump_in_datetime",
  },
  {
    name: "SS - Project: Collection Reminder",
    objectTypeId: OBJECT_TYPE_IDS.deals,
    description: "Create task 1 day before bump_out_datetime",
  },

  // Ticket workflows
  {
    name: "SS - Ticket: Auto-Assign by Issue Type",
    objectTypeId: OBJECT_TYPE_IDS.tickets,
    description: "Route tickets based on issue_type",
  },
  {
    name: "SS - Ticket: Set SLA Targets",
    objectTypeId: OBJECT_TYPE_IDS.tickets,
    description: "Set resolution_target_hours based on priority",
  },
  {
    name: "SS - Ticket: Escalation Alert",
    objectTypeId: OBJECT_TYPE_IDS.tickets,
    description: "Escalate if not resolved within target",
  },
  {
    name: "SS - Ticket: Link to Deal Owner",
    objectTypeId: OBJECT_TYPE_IDS.tickets,
    description: "Notify deal owner when related ticket created",
  },
];

// =============================================================================
// TASK TEMPLATES (Create as tasks on deals)
// =============================================================================
const EVENT_PREP_CHECKLIST = [
  { title: "Confirm final item list with client", daysBeforeEvent: 14 },
  { title: "Check stock availability", daysBeforeEvent: 14 },
  { title: "Assign warehouse packing team", daysBeforeEvent: 10 },
  { title: "Begin item picking and packing", daysBeforeEvent: 7 },
  { title: "Quality check packed items", daysBeforeEvent: 5 },
  { title: "Confirm delivery address and access", daysBeforeEvent: 5 },
  { title: "Assign delivery team", daysBeforeEvent: 3 },
  { title: "Load truck for delivery", daysBeforeEvent: 1 },
  { title: "Complete delivery and setup", daysBeforeEvent: 0 },
  { title: "Post-event: Schedule collection", daysBeforeEvent: -1 },
  { title: "Complete collection", daysBeforeEvent: -1 },
  { title: "Inspect returned items", daysBeforeEvent: -2 },
  { title: "Process damages (if any)", daysBeforeEvent: -3 },
  { title: "Close out event in system", daysBeforeEvent: -5 },
];

// =============================================================================
// SLA CONFIGURATION
// =============================================================================
const SLA_TARGETS = {
  urgent: { firstResponse: 1, resolution: 4 },    // hours
  high: { firstResponse: 2, resolution: 8 },
  medium: { firstResponse: 4, resolution: 24 },
  low: { firstResponse: 8, resolution: 48 },
};

async function main() {
  console.log('='.repeat(60));
  log('Simply Seated - Projects & Tickets Setup');
  console.log('='.repeat(60));

  // 1. Create project tracking properties
  log('\n📁 Creating Project Tracking Properties...');
  for (const [objectType, properties] of Object.entries(PROJECT_PROPERTIES)) {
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

  // 2. Create ticket SLA properties
  log('\n🎫 Creating Ticket SLA Properties...');
  for (const [objectType, properties] of Object.entries(TICKET_PROPERTIES)) {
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

  // 3. Create workflows
  log('\n⚡ Creating Automation Workflows...');
  const existingWorkflows = await apiRequest(ACCESS_TOKEN, '/automation/v4/flows');
  const existingNames = new Set(existingWorkflows.ok ? existingWorkflows.data?.results?.map(w => w.name) || [] : []);

  for (const wf of WORKFLOWS) {
    if (existingNames.has(wf.name)) {
      log(`  ~ ${wf.name} (exists)`);
      continue;
    }
    const result = await createWorkflow(ACCESS_TOKEN, wf);
    if (result.success) {
      log(`  ${result.created ? '✓' : '~'} ${wf.name}`);
    } else {
      log(`  ✗ ${wf.name}: ${result.error}`);
    }
    await delay(300);
  }

  // Summary
  console.log('\n' + '='.repeat(60));
  log('SETUP COMPLETE');
  console.log('='.repeat(60));

  console.log(`
📋 PROJECT TRACKING SETUP
=========================
Properties created on Deals:
  - project_status (Not Started → Complete)
  - project_manager
  - warehouse_team / delivery_team
  - prep_checklist_complete
  - items_packed
  - delivery_confirmed / collection_confirmed

Configure in HubSpot UI:
1. Edit deal record layout to show project fields
2. Configure workflow "SS - Project: Set Status on Booking"
   Trigger: Deal stage = Booking Confirmed
   Action: Set project_status = Planning

3. Configure "SS - Project: Prep Reminder"
   Trigger: 14 days before event_start_date
   Action: Create task "Begin event preparation"

📋 EVENT PREP CHECKLIST TEMPLATE
================================
Create these tasks via workflow when deal reaches "Booking Confirmed":
`);

  for (const task of EVENT_PREP_CHECKLIST) {
    const timing = task.daysBeforeEvent > 0
      ? `${task.daysBeforeEvent} days before`
      : task.daysBeforeEvent < 0
        ? `${Math.abs(task.daysBeforeEvent)} days after`
        : 'Event day';
    console.log(`  ${timing}: "${task.title}"`);
  }

  console.log(`
🎫 TICKET ASSIGNMENT RULES
==========================
Configure in HubSpot UI (Automation > Workflows):

Option A: Auto-assign to Deal Owner
  - Trigger: Ticket created with related_deal_id set
  - Action: Set ticket owner = deal owner

Option B: Route to Central Ops
  - Trigger: Ticket created
  - Action: Set assigned_ops_team based on issue_type:
    - Damage Report → Central Support
    - Delivery Issue → Location-based Ops
    - Billing Query → Central Support

📊 SLA CONFIGURATION
====================
Configure "SS - Ticket: Set SLA Targets" workflow:

Priority → First Response → Resolution Target
Urgent   →    1 hour     →    4 hours
High     →    2 hours    →    8 hours
Medium   →    4 hours    →   24 hours
Low      →    8 hours    →   48 hours

Escalation Rules (configure in "SS - Ticket: Escalation Alert"):
  - Level 1: 50% of resolution time exceeded
  - Level 2: 75% of resolution time exceeded
  - Level 3: SLA breached

💡 DISCOVERY QUESTIONS FOR CLIENT
=================================
Before finalizing ticket assignment, confirm with client:

1. Who should own tickets - deal owner or central ops team?
2. What are acceptable SLA targets for each priority level?
3. Who are the escalation contacts for Levels 1-3?
4. Should damage reports auto-create charges on deals?
5. Which team handles each issue type?
`);
}

main().catch(console.error);
