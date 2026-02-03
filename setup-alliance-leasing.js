#!/usr/bin/env node
/**
 * Alliance Leasing - Additional Setup Script
 * Deploys additional properties and outputs team/integration setup guide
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

async function main() {
  console.log('='.repeat(60));
  log('Alliance Leasing - Additional Setup');
  console.log('='.repeat(60));

  // Output comprehensive setup guide
  console.log(`
================================================================================
                        ALLIANCE LEASING SETUP GUIDE
================================================================================

This guide covers manual configuration steps required after running deploy.js.

================================================================================
1. TEAM STRUCTURE
================================================================================

Create the following teams in HubSpot:
Settings > Users & Teams > Teams

TEAM 1: Sales Team
├── Purpose: B2C consultants handling individual lease inquiries
├── Lead Assignment: Round-robin from website leads
└── Members:
    - Michael Thompson (Sales Manager)
    - Sarah Chen
    - David Park
    - Emma Wilson
    - James Liu

TEAM 2: B2B Team
├── Purpose: Employer partnership development
├── Lead Assignment: Territory-based
└── Members:
    - Rachel Green (B2B Manager)
    - Tom Harris
    - Lisa Wang

TEAM 3: Operations Team
├── Purpose: Settlement, vehicle ordering, handover
├── Pipeline Assignment: Handover Pipeline
└── Members:
    - Amanda Foster (Operations Manager)
    - Chris Brown
    - Katie Smith

TEAM 4: Customer Service
├── Purpose: Post-delivery support, account queries
└── Members:
    - Daniel Lee (CS Manager)
    - Michelle Taylor

TEAM 5: Management
├── Purpose: Oversight and reporting
└── Members:
    - John Alliance (Director)
    - Rebecca Stone (General Manager)

================================================================================
2. USER PERMISSIONS
================================================================================

ROLE: Sales Consultant
- Access: Contacts, Deals (B2C Pipeline)
- Create: Deals, Contacts
- Edit: Own deals only
- View: All deals in B2C Pipeline
- Reports: Sales dashboard

ROLE: B2B Manager
- Access: Contacts, Companies, Deals (B2B Pipeline)
- Create: Companies, Deals
- Edit: All B2B deals
- View: All employer data
- Reports: Partnership dashboard

ROLE: Operations
- Access: Deals (Handover Pipeline)
- Create: Tasks
- Edit: Handover pipeline deals
- View: Vehicle and delivery data
- Reports: Operations dashboard

ROLE: Manager
- Access: All objects
- Create: All
- Edit: All
- View: All
- Reports: All dashboards

================================================================================
3. PIPELINE ASSIGNMENT RULES
================================================================================

B2C PIPELINE (Sales Team)
- New Inquiry → Round-robin assign to Sales Team
- Stages: New Inquiry → Quote Sent → Quote Accepted → Credit Check →
         Finance Approval → Contract Signing → Closed Won/Lost

B2B PIPELINE (B2B Team)
- Lead → Assigned by territory/employer size
- Stages: Lead → Meeting Scheduled → Proposal Sent →
         Agreement Negotiation → Agreement Signed

HANDOVER PIPELINE (Operations Team)
- Auto-created from Closed Won B2C deals
- Stages: Settlement Complete → Vehicle Ordered → Vehicle In Transit →
         Ready for Delivery → Delivery Scheduled → Delivered

================================================================================
4. WORKFLOW CONFIGURATION
================================================================================

After running deploy.js, configure these workflows in HubSpot UI:

WORKFLOW 1: AL - Closed Won to Handover
├── Trigger: Deal stage = "Closed Won" in B2C Pipeline
├── Actions:
│   ├── Create new deal in Handover Pipeline (stage: Settlement Complete)
│   ├── Copy properties: vehicle details, customer contact
│   ├── Assign to Operations Team
│   └── Create task: "Begin settlement process"
└── Notes: Requires deal copy action (Operations Hub Pro)

WORKFLOW 2: AL - Website Lead Routing
├── Trigger: Contact created from website form
├── Actions:
│   ├── Rotate assign to Sales Team
│   ├── Create deal in B2C Pipeline (stage: New Inquiry)
│   └── Create task: "Initial consultation call"
└── Notes: Use round-robin assignment

WORKFLOW 3: AL - Unknown Employer Routing
├── Trigger: Contact created AND employer_name doesn't match existing company
├── Actions:
│   ├── Assign contact to B2B Team
│   ├── Create task: "Check employer eligibility"
│   └── Send internal notification: "New employer needs verification"
└── Notes: May need custom automation logic

WORKFLOW 4: AL - Credit Check Reminder
├── Trigger: Deal in "Credit Check" stage for 48+ hours
├── Actions:
│   ├── Create task: "Follow up on credit check status"
│   └── Send notification to deal owner
└── Notes: Use date-based enrollment

WORKFLOW 5: AL - Employer Verification Task
├── Trigger: Deal stage = "Quote Accepted" AND employer_verified = No
├── Actions:
│   ├── Create task: "Verify employer offers salary sacrifice"
│   └── Assign task to B2B Team
└── Notes: Prevents finance delays

================================================================================
5. INTEGRATION REQUIREMENTS
================================================================================

INTEGRATION 1: Website Calculator
├── Type: Form submission integration
├── Data Flow: Calculator → HubSpot Form → Contact/Deal
├── Fields to Map:
│   ├── firstname, lastname, email, phone → Contact
│   ├── employer_name → Contact.employer_name
│   ├── vehicle_price → Contact.calculator_vehicle_price
│   ├── lease_term → Contact.calculator_lease_term
│   ├── annual_kms → Contact.calculator_kms
│   └── estimated_savings → Contact.calculator_savings
├── Form: "Alliance - Website Calculator Lead"
├── Implementation:
│   └── POST to HubSpot Forms API after calculator completion
└── Notes: Calculator lives on Alliance website, submits to HubSpot

INTEGRATION 2: RingCentral (Phone System)
├── Type: Native HubSpot integration
├── Setup: Settings > Integrations > RingCentral
├── Features:
│   ├── Click-to-call from HubSpot
│   ├── Call logging to timeline
│   ├── Call recording links
│   └── Missed call notifications
├── Configuration:
│   ├── Enable call logging
│   ├── Enable call recording (if licensed)
│   └── Map RingCentral users to HubSpot users
└── Notes: Requires RingCentral account connected to HubSpot

INTEGRATION 3: Microsoft Outlook
├── Type: Native HubSpot integration
├── Setup: HubSpot Sales Extension for Outlook
├── Features:
│   ├── Email tracking in HubSpot
│   ├── Log emails to contacts/deals
│   ├── Use templates from Outlook
│   ├── Schedule meetings from Outlook
│   └── CRM sidebar in Outlook
├── Installation:
│   ├── Users install Outlook add-in
│   ├── Connect Office 365 account
│   └── Enable email logging
└── Notes: Each user installs individually

INTEGRATION 4: Credit Check API (Future)
├── Type: Custom webhook integration
├── Purpose: Automate credit check process
├── Flow:
│   ├── Deal reaches "Credit Check" stage
│   ├── Webhook triggers credit provider API
│   ├── Response updates credit_check_result property
│   └── Workflow advances deal stage
└── Notes: Requires custom development

INTEGRATION 5: Finance Provider APIs (Future)
├── Type: Custom integration per financier
├── Purpose: Submit applications, receive approvals
├── Financiers:
│   ├── Macquarie
│   ├── Toyota Finance
│   ├── BOQ
│   └── Others
└── Notes: Each has different API requirements

================================================================================
6. RECORD LAYOUTS
================================================================================

CONTACT RECORD LAYOUT
─────────────────────
LEFT SIDEBAR - "Lead Details":
┌─────────────────────────────────┐
│ LEAD INFORMATION                │
├─────────────────────────────────┤
│ Lead Source                     │
│ Eligibility Status              │
│ Calculator Vehicle Price        │
│ Calculator Estimated Savings    │
└─────────────────────────────────┘

LEFT SIDEBAR - "Employment":
┌─────────────────────────────────┐
│ EMPLOYMENT DETAILS              │
├─────────────────────────────────┤
│ Employer Name                   │
│ Employment Type                 │
│ Years with Employer             │
│ Annual Salary                   │
│ Payroll Cycle                   │
└─────────────────────────────────┘

RIGHT SIDEBAR:
- Associated Deals (show all with amounts)
- Associated Company (employer)
- Activity Timeline

DEAL RECORD LAYOUT (B2C Pipeline)
─────────────────────────────────
LEFT SIDEBAR - "Vehicle":
┌─────────────────────────────────┐
│ VEHICLE DETAILS                 │
├─────────────────────────────────┤
│ Make / Model / Variant          │
│ Year / Condition                │
│ Vehicle Price                   │
│ Total Vehicle Cost              │
│ Dealer Name                     │
└─────────────────────────────────┘

LEFT SIDEBAR - "Lease Terms":
┌─────────────────────────────────┐
│ LEASE CONFIGURATION             │
├─────────────────────────────────┤
│ Lease Term (Months)             │
│ Annual Kilometres               │
│ Pre-Tax Deduction               │
│ Post-Tax Deduction              │
│ Estimated Annual Savings        │
│ Financier                       │
└─────────────────────────────────┘

MIDDLE COLUMN - "Check Status":
┌─────────────────────────────────┐
│ ☐ Credit Check Complete         │
│   → Result: [Pending/Approved]  │
│ ☐ Employer Verified             │
│ ☐ Payroll Confirmed             │
│ ☐ Documents Received            │
│ ☐ Finance Approved              │
│ ☐ Contract Signed               │
└─────────────────────────────────┘

RIGHT SIDEBAR:
- Associated Contact (lessee)
- Associated Company (employer)
- Activity Timeline

COMPANY RECORD LAYOUT (Employers)
─────────────────────────────────
LEFT SIDEBAR - "Employer Profile":
┌─────────────────────────────────┐
│ EMPLOYER DETAILS                │
├─────────────────────────────────┤
│ Employer Type                   │
│ Total Employees                 │
│ Agreement Status                │
│ Partnership Tier                │
└─────────────────────────────────┘

LEFT SIDEBAR - "Contacts":
┌─────────────────────────────────┐
│ KEY CONTACTS                    │
├─────────────────────────────────┤
│ Payroll Contact Name            │
│ Payroll Contact Email           │
│ HR Contact Name                 │
│ HR Contact Email                │
└─────────────────────────────────┘

RIGHT SIDEBAR:
- Associated Contacts (employees)
- Associated Deals (employee leases)

================================================================================
7. DASHBOARDS TO CREATE
================================================================================

DASHBOARD 1: Sales Overview
├── Pipeline funnel (B2C)
├── Deals by stage
├── Monthly closed value
├── Conversion rates
└── Leaderboard by consultant

DASHBOARD 2: Operations
├── Handover pipeline status
├── Vehicles pending delivery
├── Average days to delivery
└── Deliveries this week

DASHBOARD 3: B2B Partnerships
├── Employers by agreement status
├── Employees per employer
├── Pipeline by employer
└── Partnership tier breakdown

DASHBOARD 4: Lead Sources
├── Leads by source
├── Calculator conversions
├── Website form submissions
└── Employer referral tracking

================================================================================
8. DEPLOYMENT COMMANDS
================================================================================

# Deploy main configuration
HUBSPOT_ACCESS_TOKEN="your-access-token" node deploy.js portals/alliance-leasing.js

# Run this script for additional setup guidance
HUBSPOT_ACCESS_TOKEN="your-access-token" node setup-alliance-leasing.js

================================================================================
9. POST-DEPLOYMENT CHECKLIST
================================================================================

☐ Property groups created
☐ Properties created (contacts, companies, deals)
☐ Pipelines created (B2C, B2B, Handover)
☐ Forms created
☐ Workflows created (configure triggers manually)
☐ Teams created manually in HubSpot
☐ Users invited to HubSpot
☐ User permissions configured
☐ Record layouts customized
☐ RingCentral integration connected
☐ Outlook integration enabled for users
☐ Website calculator form submission configured
☐ Dashboards created
☐ Test full workflow: Calculator → Lead → Deal → Handover

`);
}

main().catch(console.error);
