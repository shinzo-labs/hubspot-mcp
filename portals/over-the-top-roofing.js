/**
 * Over The Top Roofing HubSpot Portal Configuration
 * Portal Type: Sales Hub Professional
 *
 * Roofing services company - Sunshine Coast
 * Migrating from Pipedrive
 */

import { BOOL_OPTIONS } from '../lib/hubspot-deploy.js';

export default {
  portalName: "Over The Top Roofing",
  portalId: "",

  // ==========================================================================
  // PROPERTY GROUPS
  // ==========================================================================
  propertyGroups: {
    contacts: [
      { name: "ott_roofing_contact_info", label: "OTT Roofing - Contact Info", displayOrder: 1 },
    ],
    companies: [
      { name: "ott_roofing_property_details", label: "OTT Roofing - Property Details", displayOrder: 1 },
    ],
    deals: [
      { name: "ott_roofing_job_details", label: "OTT Roofing - Job Details", displayOrder: 1 },
      { name: "ott_roofing_sla_timestamps", label: "OTT Roofing - SLA Timestamps", displayOrder: 2 },
      { name: "ott_roofing_sla_calculations", label: "OTT Roofing - SLA Calculations", displayOrder: 3 },
    ],
  },

  // ==========================================================================
  // PROPERTIES
  // ==========================================================================
  properties: {
    contacts: [
      {
        name: "preferred_contact_method",
        label: "Preferred Contact Method",
        type: "enumeration",
        fieldType: "select",
        groupName: "ott_roofing_contact_info",
        description: "Customer's preferred method of contact",
        displayOrder: 1,
        options: [
          { label: "Phone", value: "phone", hidden: false, displayOrder: 1 },
          { label: "Email", value: "email", hidden: false, displayOrder: 2 },
          { label: "Text Message", value: "text_message", hidden: false, displayOrder: 3 },
        ],
      },
      {
        name: "best_time_to_call",
        label: "Best Time to Call",
        type: "enumeration",
        fieldType: "select",
        groupName: "ott_roofing_contact_info",
        description: "Preferred time window for phone contact",
        displayOrder: 2,
        options: [
          { label: "Morning (8am-12pm)", value: "morning", hidden: false, displayOrder: 1 },
          { label: "Afternoon (12pm-5pm)", value: "afternoon", hidden: false, displayOrder: 2 },
          { label: "Evening (5pm-8pm)", value: "evening", hidden: false, displayOrder: 3 },
        ],
      },
      {
        name: "servicem8_customer_id",
        label: "ServiceM8 Customer ID",
        type: "string",
        fieldType: "text",
        groupName: "ott_roofing_contact_info",
        description: "Integration key - DO NOT EDIT manually. Populated by ServiceM8 integration.",
        displayOrder: 3,
      },
      // Lead source property for contacts
      {
        name: "lead_source",
        label: "Lead Source",
        type: "enumeration",
        fieldType: "select",
        groupName: "ott_roofing_contact_info",
        description: "Source of the lead",
        displayOrder: 4,
        options: [
          { label: "Google Ads", value: "google_ads", hidden: false, displayOrder: 1 },
          { label: "Google Organic", value: "google_organic", hidden: false, displayOrder: 2 },
          { label: "Google Business Profile", value: "google_business_profile", hidden: false, displayOrder: 3 },
          { label: "service.com.au", value: "service_com_au", hidden: false, displayOrder: 4 },
          { label: "Website Form", value: "website_form", hidden: false, displayOrder: 5 },
          { label: "Referral", value: "referral", hidden: false, displayOrder: 6 },
          { label: "Phone - Inbound", value: "phone_inbound", hidden: false, displayOrder: 7 },
          { label: "Walk-in", value: "walk_in", hidden: false, displayOrder: 8 },
          { label: "Previous Customer", value: "previous_customer", hidden: false, displayOrder: 9 },
        ],
      },
    ],
    companies: [
      // Note: In this implementation, Company = Property Address for multi-contact linking
      {
        name: "property_address",
        label: "Property Address",
        type: "string",
        fieldType: "text",
        groupName: "ott_roofing_property_details",
        description: "Full street address of the property",
        displayOrder: 1,
      },
      {
        name: "suburb",
        label: "Suburb",
        type: "string",
        fieldType: "text",
        groupName: "ott_roofing_property_details",
        description: "Suburb for geo-targeting campaigns",
        displayOrder: 2,
      },
      {
        name: "postcode",
        label: "Postcode",
        type: "string",
        fieldType: "text",
        groupName: "ott_roofing_property_details",
        description: "Postcode for geo-targeting campaigns",
        displayOrder: 3,
      },
      {
        name: "property_type",
        label: "Property Type",
        type: "enumeration",
        fieldType: "select",
        groupName: "ott_roofing_property_details",
        description: "Type of property",
        displayOrder: 4,
        options: [
          { label: "House", value: "house", hidden: false, displayOrder: 1 },
          { label: "Unit/Townhouse", value: "unit_townhouse", hidden: false, displayOrder: 2 },
          { label: "Commercial", value: "commercial", hidden: false, displayOrder: 3 },
          { label: "Other", value: "other", hidden: false, displayOrder: 4 },
        ],
      },
      {
        name: "roof_type",
        label: "Roof Type",
        type: "enumeration",
        fieldType: "select",
        groupName: "ott_roofing_property_details",
        description: "Current roof material type",
        displayOrder: 5,
        options: [
          { label: "Tile - Terracotta", value: "tile_terracotta", hidden: false, displayOrder: 1 },
          { label: "Tile - Concrete", value: "tile_concrete", hidden: false, displayOrder: 2 },
          { label: "Metal - Colorbond", value: "metal_colorbond", hidden: false, displayOrder: 3 },
          { label: "Metal - Other", value: "metal_other", hidden: false, displayOrder: 4 },
          { label: "Asbestos", value: "asbestos", hidden: false, displayOrder: 5 },
          { label: "Other", value: "other", hidden: false, displayOrder: 6 },
        ],
      },
      {
        name: "servicem8_job_number",
        label: "ServiceM8 Job Number",
        type: "string",
        fieldType: "text",
        groupName: "ott_roofing_property_details",
        description: "Integration key - DO NOT EDIT manually. Populated by ServiceM8 integration.",
        displayOrder: 6,
      },
    ],
    deals: [
      // Job Details
      {
        name: "service_type",
        label: "Service Type",
        type: "enumeration",
        fieldType: "select",
        groupName: "ott_roofing_job_details",
        description: "Type of roofing service requested",
        displayOrder: 1,
        options: [
          { label: "Roof Restoration", value: "roof_restoration", hidden: false, displayOrder: 1 },
          { label: "Roof Replacement", value: "roof_replacement", hidden: false, displayOrder: 2 },
          { label: "Repairs", value: "repairs", hidden: false, displayOrder: 3 },
          { label: "Patio", value: "patio", hidden: false, displayOrder: 4 },
          { label: "Carport", value: "carport", hidden: false, displayOrder: 5 },
          { label: "Other", value: "other", hidden: false, displayOrder: 6 },
        ],
      },
      {
        name: "servicem8_job_id",
        label: "ServiceM8 Job ID",
        type: "string",
        fieldType: "text",
        groupName: "ott_roofing_job_details",
        description: "Integration key - links HubSpot deal to ServiceM8 job",
        displayOrder: 2,
      },
      // Lead source for deals
      {
        name: "deal_lead_source",
        label: "Lead Source",
        type: "enumeration",
        fieldType: "select",
        groupName: "ott_roofing_job_details",
        description: "Source of the lead for this deal",
        displayOrder: 3,
        options: [
          { label: "Google Ads", value: "google_ads", hidden: false, displayOrder: 1 },
          { label: "Google Organic", value: "google_organic", hidden: false, displayOrder: 2 },
          { label: "Google Business Profile", value: "google_business_profile", hidden: false, displayOrder: 3 },
          { label: "service.com.au", value: "service_com_au", hidden: false, displayOrder: 4 },
          { label: "Website Form", value: "website_form", hidden: false, displayOrder: 5 },
          { label: "Referral", value: "referral", hidden: false, displayOrder: 6 },
          { label: "Phone - Inbound", value: "phone_inbound", hidden: false, displayOrder: 7 },
          { label: "Walk-in", value: "walk_in", hidden: false, displayOrder: 8 },
          { label: "Previous Customer", value: "previous_customer", hidden: false, displayOrder: 9 },
        ],
      },
      // SLA Timestamps
      {
        name: "site_visit_booked_date",
        label: "Site Visit Booked Date",
        type: "date",
        fieldType: "date",
        groupName: "ott_roofing_sla_timestamps",
        description: "Date when site visit booking was made",
        displayOrder: 1,
      },
      {
        name: "site_attended_date",
        label: "Site Attended Date",
        type: "date",
        fieldType: "date",
        groupName: "ott_roofing_sla_timestamps",
        description: "Date when site visit was completed",
        displayOrder: 2,
      },
      {
        name: "quote_prepared_date",
        label: "Quote Prepared Date",
        type: "date",
        fieldType: "date",
        groupName: "ott_roofing_sla_timestamps",
        description: "Date when quote was prepared by estimator",
        displayOrder: 3,
      },
      {
        name: "quote_sent_date",
        label: "Quote Sent Date",
        type: "date",
        fieldType: "date",
        groupName: "ott_roofing_sla_timestamps",
        description: "Date when quote was sent to customer",
        displayOrder: 4,
      },
      {
        name: "quote_accepted_date",
        label: "Quote Accepted Date",
        type: "date",
        fieldType: "date",
        groupName: "ott_roofing_sla_timestamps",
        description: "Date when customer accepted the quote",
        displayOrder: 5,
      },
    ],
  },

  // ==========================================================================
  // PIPELINES
  // ==========================================================================
  pipelines: {
    deals: [
      {
        label: "Main Sales Pipeline",
        displayOrder: 0,
        stages: [
          { label: "New Enquiry", displayOrder: 0, metadata: { probability: "0.1" } },
          { label: "Qualified", displayOrder: 1, metadata: { probability: "0.2" } },
          { label: "Site Visit Booked", displayOrder: 2, metadata: { probability: "0.3" } },
          { label: "Site Attended", displayOrder: 3, metadata: { probability: "0.4" } },
          { label: "Quote Prepared", displayOrder: 4, metadata: { probability: "0.5" } },
          { label: "Quote Sent", displayOrder: 5, metadata: { probability: "0.6" } },
          { label: "Quote Accepted", displayOrder: 6, metadata: { probability: "0.9" } },
          { label: "Closed Won", displayOrder: 7, metadata: { probability: "1.0", isClosed: "true" } },
          { label: "Closed Lost", displayOrder: 8, metadata: { probability: "0.0", isClosed: "true" } },
        ],
      },
      {
        label: "Long-Term Nurture",
        displayOrder: 1,
        stages: [
          { label: "Nurture - 3 Month", displayOrder: 0, metadata: { probability: "0.1" } },
          { label: "Nurture - 6 Month", displayOrder: 1, metadata: { probability: "0.1" } },
          { label: "Nurture - 12 Month", displayOrder: 2, metadata: { probability: "0.05" } },
          { label: "Reactivated", displayOrder: 3, metadata: { probability: "0.2" } },
        ],
      },
    ],
  },

  // ==========================================================================
  // FORMS (Legacy v2 API structure)
  // ==========================================================================
  forms: [
    {
      name: "OTT - Website Contact Form",
      submitText: "Get a Free Quote",
      inlineMessage: "Thank you for your enquiry! We'll be in touch within 24 hours.",
      formFieldGroups: [
        { fields: [{ name: "firstname", label: "First Name", type: "string", fieldType: "text", required: true }] },
        { fields: [{ name: "lastname", label: "Last Name", type: "string", fieldType: "text", required: true }] },
        { fields: [{ name: "email", label: "Email", type: "string", fieldType: "text", required: true }] },
        { fields: [{ name: "phone", label: "Phone", type: "string", fieldType: "phonenumber", required: true }] },
        { fields: [{ name: "address", label: "Property Address", type: "string", fieldType: "text", required: true }] },
        { fields: [{ name: "message", label: "Tell us about your roofing needs", type: "string", fieldType: "textarea", required: false }] },
      ],
    },
    {
      name: "OTT - Quick Quote Request",
      submitText: "Request Quote",
      inlineMessage: "Thanks! We'll prepare your quote and be in touch soon.",
      formFieldGroups: [
        { fields: [{ name: "firstname", label: "First Name", type: "string", fieldType: "text", required: true }] },
        { fields: [{ name: "lastname", label: "Last Name", type: "string", fieldType: "text", required: true }] },
        { fields: [{ name: "phone", label: "Phone", type: "string", fieldType: "phonenumber", required: true }] },
        { fields: [{ name: "email", label: "Email", type: "string", fieldType: "text", required: false }] },
        { fields: [{ name: "address", label: "Property Address", type: "string", fieldType: "text", required: true }] },
      ],
    },
    {
      name: "OTT - Repair Waitlist Signup",
      submitText: "Join Waitlist",
      inlineMessage: "You're on the list! We'll contact you when a spot opens up.",
      formFieldGroups: [
        { fields: [{ name: "firstname", label: "First Name", type: "string", fieldType: "text", required: true }] },
        { fields: [{ name: "lastname", label: "Last Name", type: "string", fieldType: "text", required: true }] },
        { fields: [{ name: "phone", label: "Phone", type: "string", fieldType: "phonenumber", required: true }] },
        { fields: [{ name: "email", label: "Email", type: "string", fieldType: "text", required: false }] },
        { fields: [{ name: "address", label: "Property Address", type: "string", fieldType: "text", required: true }] },
      ],
    },
  ],

  // ==========================================================================
  // WORKFLOWS (created with MANUAL enrollment - configure triggers in UI)
  // ==========================================================================
  workflows: [
    { name: "OTT - Lead Assignment by Service Type", objectTypeId: "0-3", description: "Assign deals based on service type" },
    { name: "OTT - Site Visit Booked Timestamp", objectTypeId: "0-3", description: "Set timestamp when site visit booked" },
    { name: "OTT - SLA Alert Estimator Quote Delay", objectTypeId: "0-3", description: "Alert if quote not prepared within SLA" },
    { name: "OTT - SLA Alert Admin Send Delay", objectTypeId: "0-3", description: "Alert if quote not sent within SLA" },
    { name: "OTT - Quote Follow-up Sequence", objectTypeId: "0-3", description: "Follow-up sequence after quote sent" },
    { name: "OTT - Deal Won Handover", objectTypeId: "0-3", description: "Handover to operations when deal won" },
    { name: "OTT - Deal Lost Data Capture", objectTypeId: "0-3", description: "Capture data when deal lost" },
  ],

  // ==========================================================================
  // MANUAL WORKFLOWS (create in HubSpot UI)
  // ==========================================================================
  manualWorkflows: [
    { name: "OTT - New Enquiry Acknowledgement Email", objectType: "contacts", description: "Send acknowledgement email on form submission", trigger: "Contact created from website form" },
  ],

  // ==========================================================================
  // LOST REASON OPTIONS (to update hs_closed_lost_reason property)
  // ==========================================================================
  lostReasonOptions: [
    { label: "Price - Competitor Cheaper", value: "price_competitor_cheaper", displayOrder: 1 },
    { label: "Price - Budget Constraints", value: "price_budget_constraints", displayOrder: 2 },
    { label: "Timing - Not Ready", value: "timing_not_ready", displayOrder: 3 },
    { label: "Competitor - Relationship", value: "competitor_relationship", displayOrder: 4 },
    { label: "No Response", value: "no_response", displayOrder: 5 },
    { label: "Duplicate", value: "duplicate", displayOrder: 6 },
    { label: "Out of Area", value: "out_of_area", displayOrder: 7 },
    { label: "Property Sold", value: "property_sold", displayOrder: 8 },
    { label: "DIY/Self-Repair", value: "diy_self_repair", displayOrder: 9 },
    { label: "Other", value: "other", displayOrder: 10 },
  ],
};
