/**
 * Portal Configuration Template
 *
 * Copy this file and rename it to your portal name (e.g., my-company.js)
 * Then customize the configuration for your specific needs.
 *
 * Usage:
 *   HUBSPOT_ACCESS_TOKEN="your-token" node deploy.js portals/my-company.js
 */

const { BOOL_OPTIONS } = require('../lib/hubspot-deploy');

module.exports = {
  // Portal identification
  portalName: "My Company",
  portalId: "123456789",  // Optional, for reference

  // ==========================================================================
  // PROPERTY GROUPS
  // ==========================================================================
  // Groups organize custom properties in the HubSpot UI
  propertyGroups: {
    contacts: [
      { name: "my_company_contact", label: "My Company - Contact Details" },
    ],
    companies: [
      { name: "my_company_company", label: "My Company - Company Details" },
    ],
    deals: [
      { name: "my_company_deal", label: "My Company - Deal Details" },
    ],
    tickets: [
      { name: "my_company_ticket", label: "My Company - Ticket Details" },
    ],
  },

  // ==========================================================================
  // PROPERTIES
  // ==========================================================================
  // Custom properties for each object type
  // Property types: string, number, date, datetime, enumeration
  // Field types: text, textarea, number, date, select, checkbox, radio, booleancheckbox
  //
  // IMPORTANT: Boolean properties must use:
  //   type: "enumeration", fieldType: "booleancheckbox", options: BOOL_OPTIONS
  properties: {
    contacts: [
      {
        name: "custom_text_field",
        label: "Custom Text Field",
        type: "string",
        fieldType: "text",
        groupName: "my_company_contact",
        description: "A custom text field",
      },
      {
        name: "custom_select",
        label: "Custom Select",
        type: "enumeration",
        fieldType: "select",
        groupName: "my_company_contact",
        description: "A dropdown selection",
        options: [
          { label: "Option 1", value: "option_1", hidden: false, displayOrder: 0 },
          { label: "Option 2", value: "option_2", hidden: false, displayOrder: 1 },
          { label: "Option 3", value: "option_3", hidden: false, displayOrder: 2 },
        ],
      },
      {
        name: "custom_boolean",
        label: "Custom Boolean",
        type: "enumeration",  // NOT "bool"!
        fieldType: "booleancheckbox",
        groupName: "my_company_contact",
        description: "A yes/no checkbox",
        options: BOOL_OPTIONS,  // Required for boolean fields
      },
      {
        name: "custom_date",
        label: "Custom Date",
        type: "date",
        fieldType: "date",
        groupName: "my_company_contact",
        description: "A date picker",
      },
      {
        name: "custom_number",
        label: "Custom Number",
        type: "number",
        fieldType: "number",
        groupName: "my_company_contact",
        description: "A numeric field",
      },
    ],
    companies: [
      // Add company properties here
    ],
    deals: [
      // Add deal properties here
    ],
    tickets: [
      // Add ticket properties here
    ],
  },

  // ==========================================================================
  // PIPELINES
  // ==========================================================================
  // Deal pipelines require: metadata.probability (0.0 to 1.0)
  // Ticket pipelines require: metadata.ticketState ("OPEN" or "CLOSED")
  pipelines: {
    deals: [
      {
        label: "Sales Pipeline",
        displayOrder: 0,
        stages: [
          { label: "New Lead", displayOrder: 0, metadata: { probability: "0.1" } },
          { label: "Qualified", displayOrder: 1, metadata: { probability: "0.3" } },
          { label: "Proposal", displayOrder: 2, metadata: { probability: "0.5" } },
          { label: "Negotiation", displayOrder: 3, metadata: { probability: "0.7" } },
          { label: "Closed Won", displayOrder: 4, metadata: { probability: "1.0", isClosed: "true" } },
          { label: "Closed Lost", displayOrder: 5, metadata: { probability: "0.0", isClosed: "true" } },
        ],
      },
    ],
    tickets: [
      {
        label: "Support Pipeline",
        displayOrder: 0,
        stages: [
          { label: "New", displayOrder: 0, metadata: { ticketState: "OPEN" } },
          { label: "In Progress", displayOrder: 1, metadata: { ticketState: "OPEN" } },
          { label: "Waiting", displayOrder: 2, metadata: { ticketState: "OPEN" } },
          { label: "Resolved", displayOrder: 3, metadata: { ticketState: "CLOSED" } },
        ],
      },
    ],
  },

  // ==========================================================================
  // FORMS
  // ==========================================================================
  // Uses Legacy Forms API v2 (more reliable than v3)
  // One field per formFieldGroup works best
  // Field types: text, textarea, phonenumber, select, checkbox, date
  forms: [
    {
      name: "My Company - Contact Form",
      submitText: "Submit",
      inlineMessage: "Thank you for contacting us!",
      formFieldGroups: [
        { fields: [{ name: "firstname", label: "First Name", type: "string", fieldType: "text", required: true }] },
        { fields: [{ name: "lastname", label: "Last Name", type: "string", fieldType: "text", required: true }] },
        { fields: [{ name: "email", label: "Email", type: "string", fieldType: "text", required: true }] },
        { fields: [{ name: "phone", label: "Phone", type: "string", fieldType: "phonenumber", required: false }] },
        { fields: [{ name: "message", label: "Message", type: "string", fieldType: "textarea", required: false }] },
      ],
    },
  ],

  // ==========================================================================
  // WORKFLOWS
  // ==========================================================================
  // Workflows are created with MANUAL enrollment
  // Configure triggers and actions in HubSpot UI after creation
  // objectTypeId: "0-1" (contacts), "0-2" (companies), "0-3" (deals), "0-5" (tickets)
  workflows: [
    {
      name: "MC - New Deal Notification",
      objectTypeId: "0-3",  // deals
      description: "Notify team when new deal created",
    },
    {
      name: "MC - Follow-up Task",
      objectTypeId: "0-3",
      description: "Create follow-up task",
    },
  ],

  // ==========================================================================
  // ASSOCIATION LABELS
  // ==========================================================================
  // Custom labels for relationships between objects
  associationLabels: [
    {
      fromObjectType: "contacts",
      toObjectType: "companies",
      name: "primary_contact",
      label: "Primary Contact",
    },
    {
      fromObjectType: "deals",
      toObjectType: "contacts",
      name: "decision_maker",
      label: "Decision Maker",
    },
  ],
};
