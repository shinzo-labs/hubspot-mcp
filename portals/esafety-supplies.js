/**
 * eSafety Supplies HubSpot Portal Configuration
 * Portal ID: 245099662
 * Portal Type: Sales Hub Professional
 *
 * Safety equipment supplier
 * Three-pipeline architecture: Lead, Sales, Tender
 * Integrations: Odoo, Shopify, AirCall
 */

import { BOOL_OPTIONS } from '../lib/hubspot-deploy.js';

export default {
  portalName: "eSafety Supplies",
  portalId: "245099662",

  // ==========================================================================
  // PROPERTY GROUPS
  // ==========================================================================
  propertyGroups: {
    contacts: [
      { name: "esafety_lead_info", label: "eSafety - Lead Info", displayOrder: 1 },
      { name: "esafety_customer_info", label: "eSafety - Customer Info", displayOrder: 2 },
    ],
    companies: [
      { name: "esafety_account_info", label: "eSafety - Account Info", displayOrder: 1 },
    ],
    deals: [
      { name: "esafety_quote_info", label: "eSafety - Quote Info", displayOrder: 1 },
      { name: "esafety_tender_info", label: "eSafety - Tender Info", displayOrder: 2 },
      { name: "esafety_integration", label: "eSafety - Integration", displayOrder: 3 },
    ],
  },

  // ==========================================================================
  // PROPERTIES
  // ==========================================================================
  properties: {
    contacts: [
      // Lead Pipeline Properties
      {
        name: "lead_source",
        label: "Lead Source",
        type: "enumeration",
        fieldType: "select",
        groupName: "esafety_lead_info",
        description: "Source of the lead",
        options: [
          { label: "Inbound", value: "inbound", hidden: false, displayOrder: 0 },
          { label: "Outbound", value: "outbound", hidden: false, displayOrder: 1 },
          { label: "Referral", value: "referral", hidden: false, displayOrder: 2 },
          { label: "Shopify", value: "shopify", hidden: false, displayOrder: 3 },
          { label: "Odoo", value: "odoo", hidden: false, displayOrder: 4 },
          { label: "Event", value: "event", hidden: false, displayOrder: 5 },
          { label: "Website", value: "website", hidden: false, displayOrder: 6 },
          { label: "AirCall", value: "aircall", hidden: false, displayOrder: 7 },
        ],
      },
      {
        name: "follow_up_count",
        label: "Follow Up Count",
        type: "number",
        fieldType: "number",
        groupName: "esafety_lead_info",
        description: "Count of follow-up activities logged",
      },
      {
        name: "disqualified_reason",
        label: "Disqualified Reason",
        type: "enumeration",
        fieldType: "select",
        groupName: "esafety_lead_info",
        description: "Reason for disqualification",
        options: [
          { label: "No Budget", value: "no_budget", hidden: false, displayOrder: 0 },
          { label: "Wrong Fit", value: "wrong_fit", hidden: false, displayOrder: 1 },
          { label: "No Response", value: "no_response", hidden: false, displayOrder: 2 },
          { label: "Competitor", value: "competitor", hidden: false, displayOrder: 3 },
          { label: "Other", value: "other", hidden: false, displayOrder: 4 },
        ],
      },
      {
        name: "original_pipedrive_stage",
        label: "Original Pipedrive Stage",
        type: "enumeration",
        fieldType: "select",
        groupName: "esafety_lead_info",
        description: "Migration reference - original stage at import",
        options: [
          { label: "Quoted", value: "quoted", hidden: false, displayOrder: 0 },
          { label: "1st Follow Up", value: "1st_follow_up", hidden: false, displayOrder: 1 },
          { label: "2nd Follow Up", value: "2nd_follow_up", hidden: false, displayOrder: 2 },
          { label: "3rd Follow Up", value: "3rd_follow_up", hidden: false, displayOrder: 3 },
          { label: "Due Next Month", value: "due_next_month", hidden: false, displayOrder: 4 },
          { label: "Due Next 3 Months", value: "due_next_3_months", hidden: false, displayOrder: 5 },
          { label: "Waiting on Payment", value: "waiting_on_payment", hidden: false, displayOrder: 6 },
          { label: "Tenders", value: "tenders", hidden: false, displayOrder: 7 },
        ],
      },
      // Customer Info
      {
        name: "customer_tier",
        label: "Customer Tier",
        type: "enumeration",
        fieldType: "select",
        groupName: "esafety_customer_info",
        description: "Customer tier based on annual revenue",
        options: [
          { label: "Tier 1 (Premium) - >$100K", value: "tier_1", hidden: false, displayOrder: 0 },
          { label: "Tier 2 (Growth) - $20K-$100K", value: "tier_2", hidden: false, displayOrder: 1 },
          { label: "Tier 3 (Standard) - <$20K", value: "tier_3", hidden: false, displayOrder: 2 },
        ],
      },
      { name: "odoo_customer_id", label: "Odoo Customer ID", type: "string", fieldType: "text", groupName: "esafety_customer_info", description: "Integration key - synced from Odoo" },
      { name: "shopify_customer_id", label: "Shopify Customer ID", type: "string", fieldType: "text", groupName: "esafety_customer_info", description: "Integration key - synced from Shopify" },
    ],
    companies: [
      {
        name: "account_type",
        label: "Account Type",
        type: "enumeration",
        fieldType: "select",
        groupName: "esafety_account_info",
        description: "Type of business account",
        options: [
          { label: "End User", value: "end_user", hidden: false, displayOrder: 0 },
          { label: "Reseller", value: "reseller", hidden: false, displayOrder: 1 },
          { label: "Government", value: "government", hidden: false, displayOrder: 2 },
          { label: "Education", value: "education", hidden: false, displayOrder: 3 },
          { label: "Healthcare", value: "healthcare", hidden: false, displayOrder: 4 },
          { label: "Construction", value: "construction", hidden: false, displayOrder: 5 },
          { label: "Mining", value: "mining", hidden: false, displayOrder: 6 },
          { label: "Manufacturing", value: "manufacturing", hidden: false, displayOrder: 7 },
        ],
      },
      {
        name: "company_tier",
        label: "Company Tier",
        type: "enumeration",
        fieldType: "select",
        groupName: "esafety_account_info",
        description: "Account tier based on annual revenue",
        options: [
          { label: "Tier 1 (Premium) - >$100K", value: "tier_1", hidden: false, displayOrder: 0 },
          { label: "Tier 2 (Growth) - $20K-$100K", value: "tier_2", hidden: false, displayOrder: 1 },
          { label: "Tier 3 (Standard) - <$20K", value: "tier_3", hidden: false, displayOrder: 2 },
        ],
      },
      { name: "annual_revenue_actual", label: "Annual Revenue (Actual)", type: "number", fieldType: "number", groupName: "esafety_account_info", description: "Actual annual revenue from Odoo" },
      { name: "odoo_partner_id", label: "Odoo Partner ID", type: "string", fieldType: "text", groupName: "esafety_account_info", description: "Integration key - res.partner ID in Odoo" },
      { name: "payment_terms", label: "Payment Terms", type: "string", fieldType: "text", groupName: "esafety_account_info", description: "Agreed payment terms" },
      { name: "credit_limit", label: "Credit Limit", type: "number", fieldType: "number", groupName: "esafety_account_info", description: "Approved credit limit" },
    ],
    deals: [
      // Quote Info
      { name: "quote_number", label: "Quote Number", type: "string", fieldType: "text", groupName: "esafety_quote_info", description: "Quote reference (e.g., Q21023)" },
      { name: "quote_sent_date", label: "Quote Sent Date", type: "date", fieldType: "date", groupName: "esafety_quote_info", description: "When quote was sent" },
      {
        name: "deal_source",
        label: "Deal Source",
        type: "enumeration",
        fieldType: "select",
        groupName: "esafety_quote_info",
        description: "Source of the deal",
        options: [
          { label: "Qualified Lead", value: "qualified_lead", hidden: false, displayOrder: 0 },
          { label: "Existing Customer", value: "existing_customer", hidden: false, displayOrder: 1 },
          { label: "Referral", value: "referral", hidden: false, displayOrder: 2 },
          { label: "Inbound Direct", value: "inbound_direct", hidden: false, displayOrder: 3 },
          { label: "Abandoned Cart", value: "abandoned_cart", hidden: false, displayOrder: 4 },
        ],
      },
      {
        name: "customer_type",
        label: "Customer Type",
        type: "enumeration",
        fieldType: "select",
        groupName: "esafety_quote_info",
        description: "Type of customer for this deal",
        options: [
          { label: "New Customer", value: "new_customer", hidden: false, displayOrder: 0 },
          { label: "Existing Customer", value: "existing_customer", hidden: false, displayOrder: 1 },
          { label: "Reactivation", value: "reactivation", hidden: false, displayOrder: 2 },
        ],
      },
      {
        name: "lost_reason",
        label: "Lost Reason",
        type: "enumeration",
        fieldType: "select",
        groupName: "esafety_quote_info",
        description: "Reason deal was lost",
        options: [
          { label: "Price", value: "price", hidden: false, displayOrder: 0 },
          { label: "Timing", value: "timing", hidden: false, displayOrder: 1 },
          { label: "Competitor", value: "competitor", hidden: false, displayOrder: 2 },
          { label: "No Budget", value: "no_budget", hidden: false, displayOrder: 3 },
          { label: "No Response", value: "no_response", hidden: false, displayOrder: 4 },
          { label: "Cancelled", value: "cancelled", hidden: false, displayOrder: 5 },
        ],
      },
      {
        name: "competitor",
        label: "Competitor",
        type: "enumeration",
        fieldType: "select",
        groupName: "esafety_quote_info",
        description: "Competitor if lost to competition",
        options: [
          { label: "Blackwoods", value: "blackwoods", hidden: false, displayOrder: 0 },
          { label: "Total Tools", value: "total_tools", hidden: false, displayOrder: 1 },
          { label: "SafetyQuip", value: "safetyquip", hidden: false, displayOrder: 2 },
          { label: "RSEA", value: "rsea", hidden: false, displayOrder: 3 },
          { label: "Other", value: "other", hidden: false, displayOrder: 4 },
        ],
      },
      // Tender Info
      { name: "tender_reference", label: "Tender Reference", type: "string", fieldType: "text", groupName: "esafety_tender_info", description: "Customer's tender/RFQ reference number" },
      { name: "tender_close_date", label: "Tender Close Date", type: "date", fieldType: "date", groupName: "esafety_tender_info", description: "Submission deadline" },
      {
        name: "tender_portal",
        label: "Tender Portal",
        type: "enumeration",
        fieldType: "select",
        groupName: "esafety_tender_info",
        description: "Source portal for the tender",
        options: [
          { label: "AusTender", value: "austender", hidden: false, displayOrder: 0 },
          { label: "TendersNSW", value: "tendersnsw", hidden: false, displayOrder: 1 },
          { label: "VendorPanel", value: "vendorpanel", hidden: false, displayOrder: 2 },
          { label: "Direct", value: "direct", hidden: false, displayOrder: 3 },
          { label: "Other", value: "other", hidden: false, displayOrder: 4 },
        ],
      },
      {
        name: "go_no_go_decision",
        label: "Go/No-Go Decision",
        type: "enumeration",
        fieldType: "select",
        groupName: "esafety_tender_info",
        description: "Decision to bid on tender",
        options: [
          { label: "Go", value: "go", hidden: false, displayOrder: 0 },
          { label: "No-Go", value: "no_go", hidden: false, displayOrder: 1 },
          { label: "Pending", value: "pending", hidden: false, displayOrder: 2 },
        ],
      },
      {
        name: "tender_type",
        label: "Tender Type",
        type: "enumeration",
        fieldType: "select",
        groupName: "esafety_tender_info",
        description: "Type of tender process",
        options: [
          { label: "Open", value: "open", hidden: false, displayOrder: 0 },
          { label: "Selective", value: "selective", hidden: false, displayOrder: 1 },
          { label: "Panel", value: "panel", hidden: false, displayOrder: 2 },
          { label: "Standing Offer", value: "standing_offer", hidden: false, displayOrder: 3 },
        ],
      },
      { name: "contract_value_annual", label: "Contract Value (Annual)", type: "number", fieldType: "number", groupName: "esafety_tender_info", description: "Estimated annual contract value" },
      {
        name: "contract_term",
        label: "Contract Term",
        type: "enumeration",
        fieldType: "select",
        groupName: "esafety_tender_info",
        description: "Length of contract",
        options: [
          { label: "1 Year", value: "1_year", hidden: false, displayOrder: 0 },
          { label: "2 Years", value: "2_years", hidden: false, displayOrder: 1 },
          { label: "3 Years", value: "3_years", hidden: false, displayOrder: 2 },
          { label: "3+1+1", value: "3_plus_1_plus_1", hidden: false, displayOrder: 3 },
        ],
      },
      { name: "debrief_notes", label: "Debrief Notes", type: "string", fieldType: "textarea", groupName: "esafety_tender_info", description: "Feedback from customer on outcome" },
      // Integration
      { name: "odoo_sales_order_id", label: "Odoo Sales Order ID", type: "string", fieldType: "text", groupName: "esafety_integration", description: "Integration sync key" },
      { name: "shopify_order_id", label: "Shopify Order ID", type: "string", fieldType: "text", groupName: "esafety_integration", description: "Shopify order reference" },
      { name: "pipedrive_deal_id", label: "Pipedrive Deal ID", type: "string", fieldType: "text", groupName: "esafety_integration", description: "Original Pipedrive deal ID for migration" },
    ],
  },

  // ==========================================================================
  // PIPELINES
  // ==========================================================================
  pipelines: {
    deals: [
      // Sales Pipeline
      {
        label: "Sales Pipeline",
        displayOrder: 0,
        stages: [
          { label: "New Enquiry", displayOrder: 0, metadata: { probability: "0.1" } },
          { label: "Quote Sent", displayOrder: 1, metadata: { probability: "0.25" } },
          { label: "Engaged", displayOrder: 2, metadata: { probability: "0.4" } },
          { label: "Verbal Commit", displayOrder: 3, metadata: { probability: "0.7" } },
          { label: "PO Received", displayOrder: 4, metadata: { probability: "0.9" } },
          { label: "Closed Won", displayOrder: 5, metadata: { probability: "1.0", isClosed: "true" } },
          { label: "Closed Lost", displayOrder: 6, metadata: { probability: "0.0", isClosed: "true" } },
        ],
      },
      // Tender Pipeline
      {
        label: "Tender Pipeline",
        displayOrder: 1,
        stages: [
          { label: "Tender Identified", displayOrder: 0, metadata: { probability: "0.05" } },
          { label: "Preparing Response", displayOrder: 1, metadata: { probability: "0.15" } },
          { label: "Submitted", displayOrder: 2, metadata: { probability: "0.25" } },
          { label: "Shortlisted", displayOrder: 3, metadata: { probability: "0.5" } },
          { label: "Awarded", displayOrder: 4, metadata: { probability: "0.9" } },
          { label: "Contract Signed", displayOrder: 5, metadata: { probability: "1.0", isClosed: "true" } },
          { label: "Not Awarded", displayOrder: 6, metadata: { probability: "0.0", isClosed: "true" } },
        ],
      },
    ],
  },

  // ==========================================================================
  // FORMS
  // ==========================================================================
  forms: [
    {
      name: "eSafety - Contact Us",
      submitText: "Submit Enquiry",
      inlineMessage: "Thank you for your enquiry! Our team will be in touch within 24 hours.",
      formFieldGroups: [
        { fields: [{ name: "firstname", label: "First Name", type: "string", fieldType: "text", required: true }] },
        { fields: [{ name: "lastname", label: "Last Name", type: "string", fieldType: "text", required: true }] },
        { fields: [{ name: "email", label: "Email", type: "string", fieldType: "text", required: true }] },
        { fields: [{ name: "phone", label: "Phone", type: "string", fieldType: "phonenumber", required: true }] },
        { fields: [{ name: "company", label: "Company", type: "string", fieldType: "text", required: false }] },
        { fields: [{ name: "message", label: "How can we help?", type: "string", fieldType: "textarea", required: true }] },
      ],
    },
    {
      name: "eSafety - Quote Request",
      submitText: "Request Quote",
      inlineMessage: "Thanks! We'll prepare your quote and be in touch soon.",
      formFieldGroups: [
        { fields: [{ name: "firstname", label: "First Name", type: "string", fieldType: "text", required: true }] },
        { fields: [{ name: "lastname", label: "Last Name", type: "string", fieldType: "text", required: true }] },
        { fields: [{ name: "email", label: "Email", type: "string", fieldType: "text", required: true }] },
        { fields: [{ name: "phone", label: "Phone", type: "string", fieldType: "phonenumber", required: true }] },
        { fields: [{ name: "company", label: "Company", type: "string", fieldType: "text", required: true }] },
        { fields: [{ name: "message", label: "What products are you interested in?", type: "string", fieldType: "textarea", required: true }] },
      ],
    },
  ],

  // ==========================================================================
  // WORKFLOWS (Deal-based - can be deployed via API)
  // ==========================================================================
  workflows: [
    // Sales Pipeline Workflows
    { name: "ES - New Enquiry Task", objectTypeId: "0-3", description: "Create task to prepare and send quote" },
    { name: "ES - Quote Sent Follow-up", objectTypeId: "0-3", description: "Tasks at 2, 7, 14 days after quote sent" },
    { name: "ES - Stale Deal Alert", objectTypeId: "0-3", description: "Alert if deal in stage 14+ days" },
    { name: "ES - Verbal Commit PO Follow-up", objectTypeId: "0-3", description: "Follow up on PO after verbal commit" },
    { name: "ES - PO Received Processing", objectTypeId: "0-3", description: "Create Odoo SO, send confirmation" },
    { name: "ES - Lost Deal Intelligence", objectTypeId: "0-3", description: "Capture lost reason and competitor" },
    { name: "ES - Win Process", objectTypeId: "0-3", description: "Confirm quote in Odoo, update lifecycle" },
    // Tender Pipeline Workflows
    { name: "ES - Tender Go/No-Go Task", objectTypeId: "0-3", description: "Create Go/No-Go assessment task" },
    { name: "ES - Tender Deadline 14 Days", objectTypeId: "0-3", description: "High-priority task 14 days before deadline" },
    { name: "ES - Tender Deadline 7 Days", objectTypeId: "0-3", description: "Email reminder 7 days before deadline" },
    { name: "ES - Tender Deadline 2 Days", objectTypeId: "0-3", description: "Urgent notification 2 days before" },
    { name: "ES - Tender Submitted Confirmation", objectTypeId: "0-3", description: "Notify stakeholders on submission" },
    { name: "ES - Tender Awarded Contract Task", objectTypeId: "0-3", description: "Finalise contract terms task" },
    { name: "ES - Tender Not Awarded Debrief", objectTypeId: "0-3", description: "Request debrief from customer" },
  ],

  // ==========================================================================
  // MANUAL WORKFLOWS (Contact-based - create in HubSpot UI)
  // ==========================================================================
  manualWorkflows: [
    // Lead Pipeline Workflows (Contact-based)
    { name: "ES - New Lead Task", objectType: "contacts", description: "Create initial outreach task", trigger: "Lead enters New Lead stage" },
    { name: "ES - Auto-Progress on Activity", objectType: "contacts", description: "Move to next stage on activity", trigger: "Call/email logged on lead" },
    { name: "ES - Follow-Up Reminder Chain", objectType: "contacts", description: "Tasks at 3/5/7 day intervals", trigger: "Lead enters Follow Up stage" },
    { name: "ES - Stale Lead Alert", objectType: "contacts", description: "Notify owner at 14 days", trigger: "Lead inactive 14+ days" },
    { name: "ES - Auto-Disqualify Suggestion", objectType: "contacts", description: "Prompt to disqualify", trigger: "Lead in 3rd Follow Up 14+ days" },
    { name: "ES - Qualified Deal Creation", objectType: "contacts", description: "Prompt to create deal", trigger: "Lead moves to Qualified" },
    { name: "ES - Disqualified Nurture", objectType: "contacts", description: "Enroll in nurture sequence", trigger: "Lead moves to Disqualified" },
    // Shopify Abandoned Cart
    { name: "ES - Abandoned Cart Follow-up", objectType: "contacts", description: "Create deal and task for abandoned cart", trigger: "Cart abandoned >1 hour" },
  ],

  // ==========================================================================
  // ASSOCIATION LABELS
  // ==========================================================================
  associationLabels: [
    { fromObjectType: "contacts", toObjectType: "companies", name: "primary_contact", label: "Primary Contact" },
    { fromObjectType: "contacts", toObjectType: "companies", name: "billing_contact", label: "Billing Contact" },
    { fromObjectType: "contacts", toObjectType: "companies", name: "procurement_contact", label: "Procurement Contact" },
    { fromObjectType: "deals", toObjectType: "contacts", name: "decision_maker", label: "Decision Maker" },
    { fromObjectType: "deals", toObjectType: "contacts", name: "influencer", label: "Influencer" },
  ],

  // ==========================================================================
  // LISTS
  // ==========================================================================
  lists: [
    // Lead Segmentation
    {
      name: "ES - New Leads (Last 7 Days)",
      objectTypeId: "0-1",
      filterBranch: {
        filterBranchType: "AND",
        filterBranchOperator: "AND",
        filters: [
          {
            filterType: "PROPERTY",
            property: "createdate",
            operation: {
              operationType: "TIME_RANGED",
              operator: "IS_BETWEEN",
              lowerBoundTimePoint: { timeType: "OFFSET", offset: { amount: -7, unit: "DAY" } },
              upperBoundTimePoint: { timeType: "TODAY" }
            }
          }
        ]
      },
      dynamic: true
    },
    // Customer Tier Lists
    {
      name: "ES - Tier 1 Customers (Premium)",
      objectTypeId: "0-1",
      filterBranch: {
        filterBranchType: "AND",
        filterBranchOperator: "AND",
        filters: [
          {
            filterType: "PROPERTY",
            property: "customer_tier",
            operation: {
              operationType: "ENUMERATION",
              operator: "IS_ANY_OF",
              values: ["tier_1"]
            }
          }
        ]
      },
      dynamic: true
    },
    {
      name: "ES - Tier 2 Customers (Growth)",
      objectTypeId: "0-1",
      filterBranch: {
        filterBranchType: "AND",
        filterBranchOperator: "AND",
        filters: [
          {
            filterType: "PROPERTY",
            property: "customer_tier",
            operation: {
              operationType: "ENUMERATION",
              operator: "IS_ANY_OF",
              values: ["tier_2"]
            }
          }
        ]
      },
      dynamic: true
    },
    // Deal Lists
    {
      name: "ES - Stale Deals (14+ Days)",
      objectTypeId: "0-3",
      filterBranch: {
        filterBranchType: "AND",
        filterBranchOperator: "AND",
        filters: [
          {
            filterType: "PROPERTY",
            property: "notes_last_updated",
            operation: {
              operationType: "TIME_RANGED",
              operator: "IS_BEFORE",
              timePoint: { timeType: "OFFSET", offset: { amount: -14, unit: "DAY" } }
            }
          }
        ]
      },
      dynamic: true
    },
  ],

  // ==========================================================================
  // MANUAL CONFIGURATION (Lead Pipeline is Contact-based, needs UI setup)
  // ==========================================================================
  manualConfiguration: {
    leadPipeline: {
      note: "Lead Pipeline uses Contact lifecycle stages or custom Lead Status property",
      stages: [
        { name: "New Lead", description: "New enquiry or contact identified" },
        { name: "Contacted", description: "Initial outreach made" },
        { name: "1st Follow Up", description: "First follow-up attempted" },
        { name: "2nd Follow Up", description: "Second follow-up attempted" },
        { name: "3rd Follow Up", description: "Third+ follow-up attempted" },
        { name: "Qualified", description: "Ready for deal creation" },
        { name: "Disqualified", description: "Not a fit or unresponsive" },
      ],
    },
    integrations: {
      odoo: "Bidirectional sync via Make.com - Products, Customers, Orders",
      shopify: "Native connector - Orders, Customers, Abandoned Carts",
      aircall: "Native connector - Click-to-call, Call logging, Recordings",
    },
    teams: [
      { name: "Sales Team", description: "8 Sales Rep seats" },
      { name: "Management", description: "Sales Manager + Admin" },
    ],
    users: [
      { role: "Sales Rep", count: 8, permissions: "View all contacts, edit own, view own deals" },
      { role: "Sales Manager", count: 1, permissions: "Edit all contacts, view all deals, export" },
      { role: "Admin", count: 1, permissions: "Full access" },
      { role: "View Only (Free)", count: 2, names: "Joe, Evan", permissions: "Dashboard view only" },
    ],
  },
};
