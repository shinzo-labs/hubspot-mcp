/**
 * Simply Seated HubSpot Portal Configuration
 * Portal ID: 442436033
 *
 * Event furniture & styling hire company
 * Migrated from Wueyo system
 */

const { BOOL_OPTIONS } = require('../lib/hubspot-deploy');

module.exports = {
  portalName: "Simply Seated",
  portalId: "442436033",

  // ==========================================================================
  // PROPERTY GROUPS
  // ==========================================================================
  propertyGroups: {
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
  },

  // ==========================================================================
  // PROPERTIES
  // ==========================================================================
  properties: {
    contacts: [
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
      { name: "external_system_id", label: "External System ID", type: "string", fieldType: "text", groupName: "simply_seated_client", description: "ID from external systems (e.g., Wueyo)" },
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
      // Wueyo Integration
      { name: "phone_landline", label: "Phone (Landline)", type: "string", fieldType: "text", groupName: "simply_seated_client", description: "Landline phone number from Wueyo" },
      { name: "is_primary_contact", label: "Is Primary Contact", type: "enumeration", fieldType: "booleancheckbox", groupName: "simply_seated_client", description: "Is this the primary contact for the company?", options: BOOL_OPTIONS },
      { name: "wueyo_created_date", label: "Wueyo Created Date", type: "date", fieldType: "date", groupName: "simply_seated_client", description: "Original creation date in Wueyo" },
      { name: "wueyo_last_modified", label: "Wueyo Last Modified", type: "date", fieldType: "date", groupName: "simply_seated_client", description: "Last modification date in Wueyo" },
      { name: "form_submission_data", label: "Form Submission Data", type: "string", fieldType: "textarea", groupName: "simply_seated_client", description: "Raw form submission data for reference" },
    ],
    companies: [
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
      { name: "billing_contact_name", label: "Billing Contact Name", type: "string", fieldType: "text", groupName: "simply_seated_company", description: "Name of the billing contact" },
      { name: "accounts_email", label: "Accounts Email", type: "string", fieldType: "text", groupName: "simply_seated_company", description: "Email for invoices and accounts" },
      { name: "repeat_client", label: "Repeat Client", type: "enumeration", fieldType: "booleancheckbox", groupName: "simply_seated_company", description: "Has booked with Simply Seated before?", options: BOOL_OPTIONS },
      {
        name: "client_industry",
        label: "Client Industry",
        type: "enumeration",
        fieldType: "select",
        groupName: "simply_seated_company",
        description: "Industry sector",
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
      // Wueyo Integration
      { name: "standard_discount", label: "Standard Discount %", type: "number", fieldType: "number", groupName: "simply_seated_company", description: "Default discount percentage for this client" },
      { name: "has_account_terms", label: "Has Account Terms", type: "enumeration", fieldType: "booleancheckbox", groupName: "simply_seated_company", description: "Does this company have account terms?", options: BOOL_OPTIONS },
      { name: "abn", label: "ABN", type: "string", fieldType: "text", groupName: "simply_seated_company", description: "Australian Business Number" },
      { name: "is_vip_client", label: "VIP Client", type: "enumeration", fieldType: "booleancheckbox", groupName: "simply_seated_company", description: "Is this a VIP client?", options: BOOL_OPTIONS },
      { name: "bond_exempt", label: "Bond Exempt", type: "enumeration", fieldType: "booleancheckbox", groupName: "simply_seated_company", description: "Is this company exempt from bonds?", options: BOOL_OPTIONS },
    ],
    deals: [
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
          { label: "Dry Hire", value: "dry_hire", hidden: false, displayOrder: 4 },
          { label: "Brand Activation", value: "brand_activation", hidden: false, displayOrder: 5 },
          { label: "Exhibition", value: "exhibition", hidden: false, displayOrder: 6 },
          { label: "Expo", value: "expo", hidden: false, displayOrder: 7 },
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
      { name: "event_start_date", label: "Event Start Date", type: "date", fieldType: "date", groupName: "simply_seated_logistics", description: "Event start date" },
      { name: "event_end_date", label: "Event End Date", type: "date", fieldType: "date", groupName: "simply_seated_logistics", description: "Event end date" },
      { name: "event_location", label: "Event Location", type: "string", fieldType: "text", groupName: "simply_seated_logistics", description: "Address or location" },
      { name: "venue_name", label: "Venue Name", type: "string", fieldType: "text", groupName: "simply_seated_logistics", description: "Name of the venue" },
      {
        name: "event_state",
        label: "Event State",
        type: "enumeration",
        fieldType: "select",
        groupName: "simply_seated_logistics",
        description: "Australian state",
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
      { name: "bump_in_datetime", label: "Bump-In Date/Time", type: "datetime", fieldType: "date", groupName: "simply_seated_logistics", description: "Setup/delivery time" },
      { name: "bump_out_datetime", label: "Bump-Out Date/Time", type: "datetime", fieldType: "date", groupName: "simply_seated_logistics", description: "Collection/packdown time" },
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
      { name: "style_direction", label: "Theme/Style Direction", type: "string", fieldType: "textarea", groupName: "simply_seated_styling", description: "Client's style preferences" },
      { name: "brand_guidelines_provided", label: "Brand Guidelines Provided", type: "enumeration", fieldType: "booleancheckbox", groupName: "simply_seated_styling", description: "Has client provided brand guidelines?", options: BOOL_OPTIONS },
      { name: "floor_plan_supplied", label: "Floor Plan Supplied", type: "enumeration", fieldType: "booleancheckbox", groupName: "simply_seated_styling", description: "Has client provided a floor plan?", options: BOOL_OPTIONS },
      // Commercials
      { name: "external_booking_id", label: "External Booking ID", type: "string", fieldType: "text", groupName: "simply_seated_commercials", description: "Booking ID from Wueyo" },
      { name: "quote_value", label: "Quote Value", type: "number", fieldType: "number", groupName: "simply_seated_commercials", description: "Total quote value in AUD" },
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
      { name: "deposit_required", label: "Deposit Required", type: "enumeration", fieldType: "booleancheckbox", groupName: "simply_seated_commercials", description: "Is a deposit required?", options: BOOL_OPTIONS },
      { name: "po_required", label: "PO Required", type: "enumeration", fieldType: "booleancheckbox", groupName: "simply_seated_commercials", description: "Does client require a PO?", options: BOOL_OPTIONS },
      { name: "decision_deadline", label: "Decision Deadline", type: "date", fieldType: "date", groupName: "simply_seated_commercials", description: "Date by which client needs to confirm" },
      { name: "event_confirmed", label: "Event Confirmed", type: "enumeration", fieldType: "booleancheckbox", groupName: "simply_seated_commercials", description: "Has event been confirmed?", options: BOOL_OPTIONS },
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
      { name: "deal_notes", label: "Deal Notes", type: "string", fieldType: "textarea", groupName: "simply_seated_internal", description: "Internal notes" },
      // Wueyo Integration - Financial
      { name: "quote_reference", label: "Quote Reference", type: "string", fieldType: "text", groupName: "simply_seated_commercials", description: "Wueyo quote reference number" },
      { name: "invoice_number", label: "Invoice Number", type: "string", fieldType: "text", groupName: "simply_seated_commercials", description: "Wueyo invoice number" },
      { name: "amount_paid", label: "Amount Paid", type: "number", fieldType: "number", groupName: "simply_seated_commercials", description: "Total amount paid by client" },
      { name: "balance_outstanding", label: "Balance Outstanding", type: "number", fieldType: "number", groupName: "simply_seated_commercials", description: "Remaining balance to be paid" },
      {
        name: "deposit_status",
        label: "Deposit Status",
        type: "enumeration",
        fieldType: "select",
        groupName: "simply_seated_commercials",
        description: "Status of the deposit payment",
        options: [
          { label: "Not Required", value: "not_required", hidden: false, displayOrder: 0 },
          { label: "Pending", value: "pending", hidden: false, displayOrder: 1 },
          { label: "Paid", value: "paid", hidden: false, displayOrder: 2 },
          { label: "Overdue", value: "overdue", hidden: false, displayOrder: 3 },
        ],
      },
      {
        name: "bond_status",
        label: "Bond Status",
        type: "enumeration",
        fieldType: "select",
        groupName: "simply_seated_commercials",
        description: "Status of the damage bond",
        options: [
          { label: "Not Required", value: "not_required", hidden: false, displayOrder: 0 },
          { label: "Pending", value: "pending", hidden: false, displayOrder: 1 },
          { label: "Held", value: "held", hidden: false, displayOrder: 2 },
          { label: "Released", value: "released", hidden: false, displayOrder: 3 },
          { label: "Claimed", value: "claimed", hidden: false, displayOrder: 4 },
        ],
      },
      // Wueyo Integration - Logistics
      { name: "is_dry_hire", label: "Is Dry Hire", type: "enumeration", fieldType: "booleancheckbox", groupName: "simply_seated_logistics", description: "Is this a dry hire (no styling)?", options: BOOL_OPTIONS },
      { name: "is_courier_delivery", label: "Courier Delivery", type: "enumeration", fieldType: "booleancheckbox", groupName: "simply_seated_logistics", description: "Delivered by courier vs truck?", options: BOOL_OPTIONS },
      { name: "warehouse_location", label: "Warehouse Location", type: "string", fieldType: "text", groupName: "simply_seated_logistics", description: "Which warehouse items ship from" },
      { name: "delivery_vehicle", label: "Delivery Vehicle", type: "string", fieldType: "text", groupName: "simply_seated_logistics", description: "Vehicle assigned for delivery" },
      { name: "collection_vehicle", label: "Collection Vehicle", type: "string", fieldType: "text", groupName: "simply_seated_logistics", description: "Vehicle assigned for collection" },
    ],
    tickets: [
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
      { name: "ticket_event_date", label: "Event Date", type: "date", fieldType: "date", groupName: "simply_seated_service", description: "Date of the related event" },
      { name: "damage_cost", label: "Damage Cost", type: "number", fieldType: "number", groupName: "simply_seated_service", description: "Cost of damages in AUD" },
      { name: "items_affected", label: "Items Affected", type: "string", fieldType: "textarea", groupName: "simply_seated_service", description: "List of items damaged/missing" },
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
      { name: "client_at_fault", label: "Client at Fault", type: "enumeration", fieldType: "booleancheckbox", groupName: "simply_seated_service", description: "Is client responsible?", options: BOOL_OPTIONS },
    ],
  },

  // ==========================================================================
  // PIPELINES
  // ==========================================================================
  pipelines: {
    deals: [
      {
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
      },
    ],
    tickets: [
      {
        label: "Service Pipeline",
        displayOrder: 0,
        stages: [
          { label: "New", displayOrder: 0, metadata: { ticketState: "OPEN" } },
          { label: "In Progress", displayOrder: 1, metadata: { ticketState: "OPEN" } },
          { label: "Waiting on Customer", displayOrder: 2, metadata: { ticketState: "OPEN" } },
          { label: "Resolved", displayOrder: 3, metadata: { ticketState: "OPEN" } },
          { label: "Closed", displayOrder: 4, metadata: { ticketState: "CLOSED" } },
        ],
      },
    ],
  },

  // ==========================================================================
  // FORMS (Legacy v2 API structure)
  // ==========================================================================
  forms: [
    {
      name: "Simply Seated - Product Inquiry",
      submitText: "Submit Inquiry",
      inlineMessage: "Thank you for your inquiry! Our team will be in touch within 24 hours.",
      formFieldGroups: [
        { fields: [{ name: "firstname", label: "First Name", type: "string", fieldType: "text", required: true }] },
        { fields: [{ name: "lastname", label: "Last Name", type: "string", fieldType: "text", required: true }] },
        { fields: [{ name: "email", label: "Email", type: "string", fieldType: "text", required: true }] },
        { fields: [{ name: "phone", label: "Phone", type: "string", fieldType: "phonenumber", required: true }] },
        { fields: [{ name: "message", label: "Message", type: "string", fieldType: "textarea", required: false }] },
      ],
    },
    {
      name: "Simply Seated - Contact Us",
      submitText: "Contact Us",
      inlineMessage: "Thank you for contacting Simply Seated! We'll respond shortly.",
      formFieldGroups: [
        { fields: [{ name: "firstname", label: "First Name", type: "string", fieldType: "text", required: true }] },
        { fields: [{ name: "lastname", label: "Last Name", type: "string", fieldType: "text", required: true }] },
        { fields: [{ name: "email", label: "Email", type: "string", fieldType: "text", required: true }] },
        { fields: [{ name: "phone", label: "Phone", type: "string", fieldType: "phonenumber", required: true }] },
        { fields: [{ name: "message", label: "Message", type: "string", fieldType: "textarea", required: true }] },
      ],
    },
    {
      name: "Simply Seated - Event Design & Styling",
      submitText: "Submit",
      inlineMessage: "Thank you for your styling inquiry! Our design team will be in touch soon.",
      formFieldGroups: [
        { fields: [{ name: "firstname", label: "First Name", type: "string", fieldType: "text", required: true }] },
        { fields: [{ name: "lastname", label: "Last Name", type: "string", fieldType: "text", required: true }] },
        { fields: [{ name: "email", label: "Email", type: "string", fieldType: "text", required: true }] },
        { fields: [{ name: "phone", label: "Phone", type: "string", fieldType: "phonenumber", required: true }] },
        { fields: [{ name: "company", label: "Company", type: "string", fieldType: "text", required: false }] },
        { fields: [{ name: "message", label: "Event Details", type: "string", fieldType: "textarea", required: true }] },
      ],
    },
    {
      name: "Simply Seated - Exhibitions",
      submitText: "Submit",
      inlineMessage: "Thank you for your exhibition inquiry! Our events team will contact you shortly.",
      formFieldGroups: [
        { fields: [{ name: "firstname", label: "First Name", type: "string", fieldType: "text", required: true }] },
        { fields: [{ name: "lastname", label: "Last Name", type: "string", fieldType: "text", required: true }] },
        { fields: [{ name: "email", label: "Email", type: "string", fieldType: "text", required: true }] },
        { fields: [{ name: "phone", label: "Phone", type: "string", fieldType: "phonenumber", required: true }] },
        { fields: [{ name: "company", label: "Company/Brand", type: "string", fieldType: "text", required: true }] },
        { fields: [{ name: "message", label: "Project Brief", type: "string", fieldType: "textarea", required: false }] },
      ],
    },
    {
      name: "Simply Seated - Print & Signage",
      submitText: "Submit",
      inlineMessage: "Thank you for your print & signage inquiry!",
      formFieldGroups: [
        { fields: [{ name: "firstname", label: "First Name", type: "string", fieldType: "text", required: true }] },
        { fields: [{ name: "lastname", label: "Last Name", type: "string", fieldType: "text", required: true }] },
        { fields: [{ name: "email", label: "Email", type: "string", fieldType: "text", required: true }] },
        { fields: [{ name: "phone", label: "Phone", type: "string", fieldType: "phonenumber", required: true }] },
        { fields: [{ name: "company", label: "Company", type: "string", fieldType: "text", required: false }] },
        { fields: [{ name: "message", label: "Project Details", type: "string", fieldType: "textarea", required: true }] },
      ],
    },
    {
      name: "Simply Seated - Draping",
      submitText: "Submit",
      inlineMessage: "Thank you for your draping inquiry! Our team will be in touch.",
      formFieldGroups: [
        { fields: [{ name: "firstname", label: "First Name", type: "string", fieldType: "text", required: true }] },
        { fields: [{ name: "lastname", label: "Last Name", type: "string", fieldType: "text", required: true }] },
        { fields: [{ name: "email", label: "Email", type: "string", fieldType: "text", required: true }] },
        { fields: [{ name: "phone", label: "Phone", type: "string", fieldType: "phonenumber", required: true }] },
        { fields: [{ name: "message", label: "Draping Requirements", type: "string", fieldType: "textarea", required: true }] },
      ],
    },
  ],

  // ==========================================================================
  // WORKFLOWS (created with MANUAL enrollment - configure triggers in UI)
  // ==========================================================================
  workflows: [
    { name: "SS - Deal Created Notification", objectTypeId: "0-3", description: "Notify team when new deal created" },
    { name: "SS - Quote Issued Follow-up", objectTypeId: "0-3", description: "Create follow-up task after quote sent" },
    { name: "SS - Booking Confirmed Actions", objectTypeId: "0-3", description: "Set confirmed + create prep task" },
    { name: "SS - Event Complete Follow-up", objectTypeId: "0-3", description: "Create feedback request after event" },
    { name: "SS - Lost Deal Analysis", objectTypeId: "0-3", description: "Create task to analyze lost deals" },
  ],

  // ==========================================================================
  // ASSOCIATION LABELS
  // ==========================================================================
  associationLabels: [
    { fromObjectType: "contacts", toObjectType: "companies", name: "primary_contact", label: "Primary Contact" },
    { fromObjectType: "contacts", toObjectType: "companies", name: "billing_contact", label: "Billing Contact" },
    { fromObjectType: "deals", toObjectType: "contacts", name: "event_coordinator", label: "Event Coordinator" },
    { fromObjectType: "deals", toObjectType: "contacts", name: "decision_maker", label: "Decision Maker" },
    { fromObjectType: "deals", toObjectType: "contacts", name: "on_site_contact", label: "On-Site Contact" },
    { fromObjectType: "deals", toObjectType: "companies", name: "venue_partner", label: "Venue Partner" },
    { fromObjectType: "tickets", toObjectType: "deals", name: "related_event", label: "Related Event" },
  ],
};
