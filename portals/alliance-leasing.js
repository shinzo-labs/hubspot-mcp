/**
 * Alliance Leasing HubSpot Portal Configuration
 * Portal ID: TBD (new setup)
 *
 * Novated vehicle leasing company
 * Migrating from Pipedrive
 */

import { BOOL_OPTIONS } from '../lib/hubspot-deploy.js';

export default {
  portalName: "Alliance Leasing",
  portalId: "", // To be set after portal creation

  // ==========================================================================
  // PROPERTY GROUPS
  // ==========================================================================
  propertyGroups: {
    contacts: [
      { name: "alliance_lead", label: "Alliance - Lead Details" },
      { name: "alliance_eligibility", label: "Alliance - Eligibility" },
    ],
    companies: [
      { name: "alliance_employer", label: "Alliance - Employer Details" },
      { name: "alliance_partnership", label: "Alliance - Partnership" },
    ],
    deals: [
      { name: "alliance_vehicle", label: "Alliance - Vehicle Details" },
      { name: "alliance_lease", label: "Alliance - Lease Terms" },
      { name: "alliance_brokerage", label: "Alliance - Brokerage" },
      { name: "alliance_checks", label: "Alliance - Check Stages" },
      { name: "alliance_handover", label: "Alliance - Handover" },
    ],
    tickets: [
      { name: "alliance_support", label: "Alliance - Support Details" },
    ],
  },

  // ==========================================================================
  // PROPERTIES
  // ==========================================================================
  properties: {
    contacts: [
      // Lead Source
      {
        name: "lead_source",
        label: "Lead Source",
        type: "enumeration",
        fieldType: "select",
        groupName: "alliance_lead",
        description: "How the lead came to Alliance",
        options: [
          { label: "Website Calculator", value: "website_calculator", hidden: false, displayOrder: 0 },
          { label: "Website Form", value: "website_form", hidden: false, displayOrder: 1 },
          { label: "Employer Referral", value: "employer_referral", hidden: false, displayOrder: 2 },
          { label: "Phone Inbound", value: "phone_inbound", hidden: false, displayOrder: 3 },
          { label: "Walk-in", value: "walk_in", hidden: false, displayOrder: 4 },
          { label: "Partner Referral", value: "partner_referral", hidden: false, displayOrder: 5 },
          { label: "Existing Customer", value: "existing_customer", hidden: false, displayOrder: 6 },
        ],
      },
      // Eligibility
      {
        name: "eligibility_status",
        label: "Eligibility Status",
        type: "enumeration",
        fieldType: "select",
        groupName: "alliance_eligibility",
        description: "Current eligibility status for novated lease",
        options: [
          { label: "Pending Verification", value: "pending_verification", hidden: false, displayOrder: 0 },
          { label: "Eligible", value: "eligible", hidden: false, displayOrder: 1 },
          { label: "Conditionally Eligible", value: "conditionally_eligible", hidden: false, displayOrder: 2 },
          { label: "Not Eligible", value: "not_eligible", hidden: false, displayOrder: 3 },
        ],
      },
      // Income & Employment
      { name: "annual_salary", label: "Annual Salary", type: "number", fieldType: "number", groupName: "alliance_eligibility", description: "Base annual salary" },
      { name: "employer_name", label: "Employer Name", type: "string", fieldType: "text", groupName: "alliance_eligibility", description: "Current employer" },
      {
        name: "payroll_cycle",
        label: "Payroll Cycle",
        type: "enumeration",
        fieldType: "select",
        groupName: "alliance_eligibility",
        description: "How often contact is paid",
        options: [
          { label: "Weekly", value: "weekly", hidden: false, displayOrder: 0 },
          { label: "Fortnightly", value: "fortnightly", hidden: false, displayOrder: 1 },
          { label: "Monthly", value: "monthly", hidden: false, displayOrder: 2 },
        ],
      },
      {
        name: "employment_type",
        label: "Employment Type",
        type: "enumeration",
        fieldType: "select",
        groupName: "alliance_eligibility",
        description: "Type of employment",
        options: [
          { label: "Full-time", value: "full_time", hidden: false, displayOrder: 0 },
          { label: "Part-time", value: "part_time", hidden: false, displayOrder: 1 },
          { label: "Contract", value: "contract", hidden: false, displayOrder: 2 },
          { label: "Casual", value: "casual", hidden: false, displayOrder: 3 },
        ],
      },
      { name: "years_with_employer", label: "Years with Employer", type: "number", fieldType: "number", groupName: "alliance_eligibility", description: "Duration of employment" },
      // Calculator Results
      { name: "calculator_vehicle_price", label: "Calculator Vehicle Price", type: "number", fieldType: "number", groupName: "alliance_lead", description: "Vehicle price entered in calculator" },
      { name: "calculator_lease_term", label: "Calculator Lease Term", type: "number", fieldType: "number", groupName: "alliance_lead", description: "Lease term selected in calculator" },
      { name: "calculator_kms", label: "Calculator Annual KMs", type: "number", fieldType: "number", groupName: "alliance_lead", description: "Annual kilometers selected" },
      { name: "calculator_savings", label: "Calculator Estimated Savings", type: "number", fieldType: "number", groupName: "alliance_lead", description: "Estimated annual tax savings" },
      // Pipedrive Migration
      { name: "pipedrive_id", label: "Pipedrive ID", type: "string", fieldType: "text", groupName: "alliance_lead", description: "Original Pipedrive person ID" },
    ],
    companies: [
      // Employer Classification
      {
        name: "employer_type",
        label: "Employer Type",
        type: "enumeration",
        fieldType: "select",
        groupName: "alliance_employer",
        description: "Type of employer organisation",
        options: [
          { label: "Corporate", value: "corporate", hidden: false, displayOrder: 0 },
          { label: "Government", value: "government", hidden: false, displayOrder: 1 },
          { label: "NFP/Charity", value: "nfp_charity", hidden: false, displayOrder: 2 },
          { label: "SME", value: "sme", hidden: false, displayOrder: 3 },
          { label: "Healthcare", value: "healthcare", hidden: false, displayOrder: 4 },
          { label: "Education", value: "education", hidden: false, displayOrder: 5 },
        ],
      },
      // Agreement Status
      {
        name: "agreement_status",
        label: "Agreement Status",
        type: "enumeration",
        fieldType: "select",
        groupName: "alliance_partnership",
        description: "Status of employer agreement",
        options: [
          { label: "No Agreement", value: "no_agreement", hidden: false, displayOrder: 0 },
          { label: "In Discussion", value: "in_discussion", hidden: false, displayOrder: 1 },
          { label: "Agreement Pending", value: "agreement_pending", hidden: false, displayOrder: 2 },
          { label: "Active Agreement", value: "active_agreement", hidden: false, displayOrder: 3 },
          { label: "Expired", value: "expired", hidden: false, displayOrder: 4 },
        ],
      },
      {
        name: "partnership_tier",
        label: "Partnership Tier",
        type: "enumeration",
        fieldType: "select",
        groupName: "alliance_partnership",
        description: "Level of partnership",
        options: [
          { label: "Standard", value: "standard", hidden: false, displayOrder: 0 },
          { label: "Silver", value: "silver", hidden: false, displayOrder: 1 },
          { label: "Gold", value: "gold", hidden: false, displayOrder: 2 },
          { label: "Platinum", value: "platinum", hidden: false, displayOrder: 3 },
        ],
      },
      // Employer Details
      { name: "employer_group", label: "Employer Group", type: "string", fieldType: "text", groupName: "alliance_employer", description: "Parent company or group" },
      { name: "total_employees", label: "Total Employees", type: "number", fieldType: "number", groupName: "alliance_employer", description: "Number of employees" },
      { name: "payroll_contact_name", label: "Payroll Contact Name", type: "string", fieldType: "text", groupName: "alliance_employer", description: "Payroll department contact" },
      { name: "payroll_contact_email", label: "Payroll Contact Email", type: "string", fieldType: "text", groupName: "alliance_employer", description: "Payroll email address" },
      { name: "hr_contact_name", label: "HR Contact Name", type: "string", fieldType: "text", groupName: "alliance_employer", description: "HR department contact" },
      { name: "hr_contact_email", label: "HR Contact Email", type: "string", fieldType: "text", groupName: "alliance_employer", description: "HR email address" },
    ],
    deals: [
      // Vehicle Details
      { name: "vehicle_make", label: "Vehicle Make", type: "string", fieldType: "text", groupName: "alliance_vehicle", description: "Manufacturer (e.g., Toyota)" },
      { name: "vehicle_model", label: "Vehicle Model", type: "string", fieldType: "text", groupName: "alliance_vehicle", description: "Model name (e.g., Camry)" },
      { name: "vehicle_variant", label: "Vehicle Variant", type: "string", fieldType: "text", groupName: "alliance_vehicle", description: "Specific variant/trim" },
      { name: "vehicle_year", label: "Vehicle Year", type: "number", fieldType: "number", groupName: "alliance_vehicle", description: "Model year" },
      {
        name: "vehicle_type",
        label: "Vehicle Type",
        type: "enumeration",
        fieldType: "select",
        groupName: "alliance_vehicle",
        description: "Type of vehicle",
        options: [
          { label: "Sedan", value: "sedan", hidden: false, displayOrder: 0 },
          { label: "SUV", value: "suv", hidden: false, displayOrder: 1 },
          { label: "Ute", value: "ute", hidden: false, displayOrder: 2 },
          { label: "Hatchback", value: "hatchback", hidden: false, displayOrder: 3 },
          { label: "Van", value: "van", hidden: false, displayOrder: 4 },
          { label: "Electric", value: "electric", hidden: false, displayOrder: 5 },
          { label: "Hybrid", value: "hybrid", hidden: false, displayOrder: 6 },
        ],
      },
      {
        name: "vehicle_condition",
        label: "Vehicle Condition",
        type: "enumeration",
        fieldType: "select",
        groupName: "alliance_vehicle",
        description: "New or used vehicle",
        options: [
          { label: "New", value: "new", hidden: false, displayOrder: 0 },
          { label: "Demo", value: "demo", hidden: false, displayOrder: 1 },
          { label: "Used", value: "used", hidden: false, displayOrder: 2 },
        ],
      },
      { name: "vehicle_colour", label: "Vehicle Colour", type: "string", fieldType: "text", groupName: "alliance_vehicle", description: "Exterior colour" },
      { name: "rego_number", label: "Registration Number", type: "string", fieldType: "text", groupName: "alliance_vehicle", description: "Vehicle registration" },
      { name: "vin_number", label: "VIN Number", type: "string", fieldType: "text", groupName: "alliance_vehicle", description: "Vehicle Identification Number" },
      // Pricing
      { name: "vehicle_price", label: "Vehicle Price", type: "number", fieldType: "number", groupName: "alliance_vehicle", description: "Purchase price (ex GST)" },
      { name: "on_road_costs", label: "On-Road Costs", type: "number", fieldType: "number", groupName: "alliance_vehicle", description: "Registration, stamp duty, etc." },
      { name: "optional_extras", label: "Optional Extras", type: "number", fieldType: "number", groupName: "alliance_vehicle", description: "Additional options/accessories" },
      { name: "total_vehicle_cost", label: "Total Vehicle Cost", type: "number", fieldType: "number", groupName: "alliance_vehicle", description: "Total cost including all extras" },
      // Dealer
      { name: "dealer_name", label: "Dealer Name", type: "string", fieldType: "text", groupName: "alliance_vehicle", description: "Selling dealership" },
      { name: "dealer_contact", label: "Dealer Contact", type: "string", fieldType: "text", groupName: "alliance_vehicle", description: "Dealer salesperson" },
      { name: "dealer_quote_ref", label: "Dealer Quote Reference", type: "string", fieldType: "text", groupName: "alliance_vehicle", description: "Quote number from dealer" },
      // Lease Terms
      {
        name: "lease_term_months",
        label: "Lease Term (Months)",
        type: "enumeration",
        fieldType: "select",
        groupName: "alliance_lease",
        description: "Duration of lease",
        options: [
          { label: "12 months", value: "12", hidden: false, displayOrder: 0 },
          { label: "24 months", value: "24", hidden: false, displayOrder: 1 },
          { label: "36 months", value: "36", hidden: false, displayOrder: 2 },
          { label: "48 months", value: "48", hidden: false, displayOrder: 3 },
          { label: "60 months", value: "60", hidden: false, displayOrder: 4 },
        ],
      },
      {
        name: "annual_kms",
        label: "Annual Kilometres",
        type: "enumeration",
        fieldType: "select",
        groupName: "alliance_lease",
        description: "Expected annual distance",
        options: [
          { label: "10,000 km", value: "10000", hidden: false, displayOrder: 0 },
          { label: "15,000 km", value: "15000", hidden: false, displayOrder: 1 },
          { label: "20,000 km", value: "20000", hidden: false, displayOrder: 2 },
          { label: "25,000 km", value: "25000", hidden: false, displayOrder: 3 },
          { label: "30,000 km", value: "30000", hidden: false, displayOrder: 4 },
        ],
      },
      { name: "residual_value", label: "Residual Value", type: "number", fieldType: "number", groupName: "alliance_lease", description: "End of lease residual" },
      { name: "residual_percentage", label: "Residual Percentage", type: "number", fieldType: "number", groupName: "alliance_lease", description: "Residual as % of vehicle price" },
      // Lease Payments
      { name: "pre_tax_deduction", label: "Pre-Tax Deduction", type: "number", fieldType: "number", groupName: "alliance_lease", description: "Amount deducted pre-tax per pay" },
      { name: "post_tax_deduction", label: "Post-Tax Deduction", type: "number", fieldType: "number", groupName: "alliance_lease", description: "Amount deducted post-tax per pay" },
      { name: "total_lease_payment", label: "Total Lease Payment", type: "number", fieldType: "number", groupName: "alliance_lease", description: "Total per pay period" },
      { name: "estimated_annual_savings", label: "Estimated Annual Savings", type: "number", fieldType: "number", groupName: "alliance_lease", description: "Projected tax savings per year" },
      // Running Costs (included in lease)
      { name: "fuel_budget", label: "Fuel Budget", type: "number", fieldType: "number", groupName: "alliance_lease", description: "Monthly fuel allowance" },
      { name: "servicing_budget", label: "Servicing Budget", type: "number", fieldType: "number", groupName: "alliance_lease", description: "Monthly servicing allowance" },
      { name: "insurance_budget", label: "Insurance Budget", type: "number", fieldType: "number", groupName: "alliance_lease", description: "Monthly insurance allowance" },
      { name: "tyres_budget", label: "Tyres Budget", type: "number", fieldType: "number", groupName: "alliance_lease", description: "Monthly tyres allowance" },
      { name: "rego_budget", label: "Registration Budget", type: "number", fieldType: "number", groupName: "alliance_lease", description: "Monthly rego allowance" },
      // Brokerage & Commission
      { name: "brokerage_fee", label: "Brokerage Fee", type: "number", fieldType: "number", groupName: "alliance_brokerage", description: "Alliance brokerage fee" },
      { name: "finance_commission", label: "Finance Commission", type: "number", fieldType: "number", groupName: "alliance_brokerage", description: "Commission from financier" },
      {
        name: "financier",
        label: "Financier",
        type: "enumeration",
        fieldType: "select",
        groupName: "alliance_brokerage",
        description: "Lease finance provider",
        options: [
          { label: "Macquarie", value: "macquarie", hidden: false, displayOrder: 0 },
          { label: "Toyota Finance", value: "toyota_finance", hidden: false, displayOrder: 1 },
          { label: "BOQ", value: "boq", hidden: false, displayOrder: 2 },
          { label: "Westpac", value: "westpac", hidden: false, displayOrder: 3 },
          { label: "ANZ", value: "anz", hidden: false, displayOrder: 4 },
          { label: "NAB", value: "nab", hidden: false, displayOrder: 5 },
          { label: "Other", value: "other", hidden: false, displayOrder: 6 },
        ],
      },
      { name: "finance_rate", label: "Finance Rate (%)", type: "number", fieldType: "number", groupName: "alliance_brokerage", description: "Interest rate on lease" },
      // Check Stages
      { name: "credit_check_complete", label: "Credit Check Complete", type: "enumeration", fieldType: "booleancheckbox", groupName: "alliance_checks", description: "Has credit check been completed?", options: BOOL_OPTIONS },
      {
        name: "credit_check_result",
        label: "Credit Check Result",
        type: "enumeration",
        fieldType: "select",
        groupName: "alliance_checks",
        description: "Result of credit check",
        options: [
          { label: "Pending", value: "pending", hidden: false, displayOrder: 0 },
          { label: "Approved", value: "approved", hidden: false, displayOrder: 1 },
          { label: "Approved with Conditions", value: "approved_conditions", hidden: false, displayOrder: 2 },
          { label: "Declined", value: "declined", hidden: false, displayOrder: 3 },
        ],
      },
      { name: "employer_verified", label: "Employer Verified", type: "enumeration", fieldType: "booleancheckbox", groupName: "alliance_checks", description: "Has employer been verified?", options: BOOL_OPTIONS },
      { name: "payroll_confirmed", label: "Payroll Confirmed", type: "enumeration", fieldType: "booleancheckbox", groupName: "alliance_checks", description: "Has payroll confirmed deductions?", options: BOOL_OPTIONS },
      { name: "documents_received", label: "Documents Received", type: "enumeration", fieldType: "booleancheckbox", groupName: "alliance_checks", description: "All required documents received?", options: BOOL_OPTIONS },
      { name: "finance_approved", label: "Finance Approved", type: "enumeration", fieldType: "booleancheckbox", groupName: "alliance_checks", description: "Has finance been approved?", options: BOOL_OPTIONS },
      { name: "contract_signed", label: "Contract Signed", type: "enumeration", fieldType: "booleancheckbox", groupName: "alliance_checks", description: "Has client signed contract?", options: BOOL_OPTIONS },
      // Handover
      { name: "delivery_date", label: "Delivery Date", type: "date", fieldType: "date", groupName: "alliance_handover", description: "Expected vehicle delivery date" },
      { name: "actual_delivery_date", label: "Actual Delivery Date", type: "date", fieldType: "date", groupName: "alliance_handover", description: "Actual vehicle delivery date" },
      {
        name: "delivery_method",
        label: "Delivery Method",
        type: "enumeration",
        fieldType: "select",
        groupName: "alliance_handover",
        description: "How vehicle will be delivered",
        options: [
          { label: "Dealer Pickup", value: "dealer_pickup", hidden: false, displayOrder: 0 },
          { label: "Home Delivery", value: "home_delivery", hidden: false, displayOrder: 1 },
          { label: "Work Delivery", value: "work_delivery", hidden: false, displayOrder: 2 },
        ],
      },
      { name: "handover_complete", label: "Handover Complete", type: "enumeration", fieldType: "booleancheckbox", groupName: "alliance_handover", description: "Has vehicle been handed over?", options: BOOL_OPTIONS },
      { name: "first_payment_date", label: "First Payment Date", type: "date", fieldType: "date", groupName: "alliance_handover", description: "Date of first payroll deduction" },
      // Lost Deal
      {
        name: "lost_reason",
        label: "Lost Reason",
        type: "enumeration",
        fieldType: "select",
        groupName: "alliance_checks",
        description: "Why deal was lost",
        options: [
          { label: "Changed Mind", value: "changed_mind", hidden: false, displayOrder: 0 },
          { label: "Went with Competitor", value: "competitor", hidden: false, displayOrder: 1 },
          { label: "Credit Declined", value: "credit_declined", hidden: false, displayOrder: 2 },
          { label: "Employer Not Eligible", value: "employer_not_eligible", hidden: false, displayOrder: 3 },
          { label: "Vehicle Not Available", value: "vehicle_not_available", hidden: false, displayOrder: 4 },
          { label: "Price Too High", value: "price_too_high", hidden: false, displayOrder: 5 },
          { label: "Unresponsive", value: "unresponsive", hidden: false, displayOrder: 6 },
          { label: "Employment Changed", value: "employment_changed", hidden: false, displayOrder: 7 },
          { label: "Other", value: "other", hidden: false, displayOrder: 8 },
        ],
      },
      { name: "lost_reason_detail", label: "Lost Reason Detail", type: "string", fieldType: "textarea", groupName: "alliance_checks", description: "Additional context for lost deal" },
      // Pipedrive Migration
      { name: "pipedrive_deal_id", label: "Pipedrive Deal ID", type: "string", fieldType: "text", groupName: "alliance_brokerage", description: "Original Pipedrive deal ID" },
    ],
    tickets: [
      // Request Type
      {
        name: "request_type",
        label: "Request Type",
        type: "enumeration",
        fieldType: "select",
        groupName: "alliance_support",
        description: "Category of support request",
        options: [
          { label: "Payment Query", value: "payment_query", hidden: false, displayOrder: 0 },
          { label: "Vehicle Issue", value: "vehicle_issue", hidden: false, displayOrder: 1 },
          { label: "Insurance Claim", value: "insurance_claim", hidden: false, displayOrder: 2 },
          { label: "Service Booking", value: "service_booking", hidden: false, displayOrder: 3 },
          { label: "Fuel Card Issue", value: "fuel_card_issue", hidden: false, displayOrder: 4 },
          { label: "Payout Request", value: "payout_request", hidden: false, displayOrder: 5 },
          { label: "Lease Extension", value: "lease_extension", hidden: false, displayOrder: 6 },
          { label: "General Inquiry", value: "general_inquiry", hidden: false, displayOrder: 7 },
        ],
      },
      {
        name: "support_priority",
        label: "Priority",
        type: "enumeration",
        fieldType: "select",
        groupName: "alliance_support",
        description: "Urgency of the request",
        options: [
          { label: "Low", value: "low", hidden: false, displayOrder: 0 },
          { label: "Medium", value: "medium", hidden: false, displayOrder: 1 },
          { label: "High", value: "high", hidden: false, displayOrder: 2 },
          { label: "Urgent", value: "urgent", hidden: false, displayOrder: 3 },
        ],
      },
      { name: "vehicle_rego", label: "Vehicle Registration", type: "string", fieldType: "text", groupName: "alliance_support", description: "Registration of related vehicle" },
      { name: "lease_id", label: "Lease ID", type: "string", fieldType: "text", groupName: "alliance_support", description: "Related lease/deal ID" },
      {
        name: "resolution_type",
        label: "Resolution Type",
        type: "enumeration",
        fieldType: "select",
        groupName: "alliance_support",
        description: "How the issue was resolved",
        options: [
          { label: "Resolved - Phone", value: "resolved_phone", hidden: false, displayOrder: 0 },
          { label: "Resolved - Email", value: "resolved_email", hidden: false, displayOrder: 1 },
          { label: "Escalated", value: "escalated", hidden: false, displayOrder: 2 },
          { label: "Third Party Referral", value: "third_party", hidden: false, displayOrder: 3 },
          { label: "No Action Required", value: "no_action", hidden: false, displayOrder: 4 },
        ],
      },
      { name: "first_response_time", label: "First Response Time (mins)", type: "number", fieldType: "number", groupName: "alliance_support", description: "Time to first response" },
      { name: "resolution_time", label: "Resolution Time (mins)", type: "number", fieldType: "number", groupName: "alliance_support", description: "Time to resolution" },
    ],
  },

  // ==========================================================================
  // PIPELINES
  // ==========================================================================
  pipelines: {
    deals: [
      // B2C Pipeline - Individual customers
      {
        label: "B2C Pipeline",
        displayOrder: 0,
        stages: [
          { label: "New Inquiry", displayOrder: 0, metadata: { probability: "0.1" } },
          { label: "Quote Sent", displayOrder: 1, metadata: { probability: "0.2" } },
          { label: "Quote Accepted", displayOrder: 2, metadata: { probability: "0.4" } },
          { label: "Credit Check", displayOrder: 3, metadata: { probability: "0.5" } },
          { label: "Finance Approval", displayOrder: 4, metadata: { probability: "0.7" } },
          { label: "Contract Signing", displayOrder: 5, metadata: { probability: "0.9" } },
          { label: "Closed Won", displayOrder: 6, metadata: { probability: "1.0", isClosed: "true" } },
          { label: "Closed Lost", displayOrder: 7, metadata: { probability: "0.0", isClosed: "true" } },
        ],
      },
      // B2B Pipeline - Employer partnerships
      {
        label: "B2B Pipeline",
        displayOrder: 1,
        stages: [
          { label: "Lead", displayOrder: 0, metadata: { probability: "0.1" } },
          { label: "Meeting Scheduled", displayOrder: 1, metadata: { probability: "0.3" } },
          { label: "Proposal Sent", displayOrder: 2, metadata: { probability: "0.5" } },
          { label: "Agreement Negotiation", displayOrder: 3, metadata: { probability: "0.7" } },
          { label: "Agreement Signed", displayOrder: 4, metadata: { probability: "1.0", isClosed: "true" } },
        ],
      },
      // Handover Pipeline - Post-settlement vehicle delivery
      {
        label: "Handover Pipeline",
        displayOrder: 2,
        stages: [
          { label: "Settlement Complete", displayOrder: 0, metadata: { probability: "0.8" } },
          { label: "Vehicle Ordered", displayOrder: 1, metadata: { probability: "0.85" } },
          { label: "Vehicle In Transit", displayOrder: 2, metadata: { probability: "0.9" } },
          { label: "Ready for Delivery", displayOrder: 3, metadata: { probability: "0.95" } },
          { label: "Delivery Scheduled", displayOrder: 4, metadata: { probability: "0.98" } },
          { label: "Delivered", displayOrder: 5, metadata: { probability: "1.0", isClosed: "true" } },
          { label: "Cancelled", displayOrder: 6, metadata: { probability: "0.0", isClosed: "true" } },
        ],
      },
    ],
    tickets: [
      {
        label: "Support Pipeline",
        displayOrder: 0,
        stages: [
          { label: "New Request", displayOrder: 0, metadata: { ticketState: "OPEN" } },
          { label: "In Progress", displayOrder: 1, metadata: { ticketState: "OPEN" } },
          { label: "Waiting on Customer", displayOrder: 2, metadata: { ticketState: "OPEN" } },
          { label: "Waiting on Third Party", displayOrder: 3, metadata: { ticketState: "OPEN" } },
          { label: "Resolved", displayOrder: 4, metadata: { ticketState: "CLOSED" } },
          { label: "Closed", displayOrder: 5, metadata: { ticketState: "CLOSED" } },
        ],
      },
    ],
  },

  // ==========================================================================
  // FORMS (Legacy v2 API structure)
  // ==========================================================================
  forms: [
    {
      name: "Alliance - Website Calculator Lead",
      submitText: "Get Your Quote",
      inlineMessage: "Thank you! A consultant will contact you within 24 hours to discuss your novated lease options.",
      formFieldGroups: [
        { fields: [{ name: "firstname", label: "First Name", type: "string", fieldType: "text", required: true }] },
        { fields: [{ name: "lastname", label: "Last Name", type: "string", fieldType: "text", required: true }] },
        { fields: [{ name: "email", label: "Email", type: "string", fieldType: "text", required: true }] },
        { fields: [{ name: "phone", label: "Phone", type: "string", fieldType: "phonenumber", required: true }] },
        { fields: [{ name: "employer_name", label: "Employer", type: "string", fieldType: "text", required: true }] },
      ],
    },
    {
      name: "Alliance - Contact Us",
      submitText: "Submit",
      inlineMessage: "Thank you for contacting Alliance Leasing. We'll be in touch shortly.",
      formFieldGroups: [
        { fields: [{ name: "firstname", label: "First Name", type: "string", fieldType: "text", required: true }] },
        { fields: [{ name: "lastname", label: "Last Name", type: "string", fieldType: "text", required: true }] },
        { fields: [{ name: "email", label: "Email", type: "string", fieldType: "text", required: true }] },
        { fields: [{ name: "phone", label: "Phone", type: "string", fieldType: "phonenumber", required: true }] },
        { fields: [{ name: "message", label: "Message", type: "string", fieldType: "textarea", required: false }] },
      ],
    },
    {
      name: "Alliance - Employer Partnership Inquiry",
      submitText: "Request Information",
      inlineMessage: "Thank you for your interest in partnering with Alliance Leasing. Our B2B team will contact you within 48 hours.",
      formFieldGroups: [
        { fields: [{ name: "firstname", label: "First Name", type: "string", fieldType: "text", required: true }] },
        { fields: [{ name: "lastname", label: "Last Name", type: "string", fieldType: "text", required: true }] },
        { fields: [{ name: "email", label: "Work Email", type: "string", fieldType: "text", required: true }] },
        { fields: [{ name: "phone", label: "Phone", type: "string", fieldType: "phonenumber", required: true }] },
        { fields: [{ name: "company", label: "Company Name", type: "string", fieldType: "text", required: true }] },
        { fields: [{ name: "jobtitle", label: "Job Title", type: "string", fieldType: "text", required: false }] },
      ],
    },
  ],

  // ==========================================================================
  // WORKFLOWS (created with MANUAL enrollment - configure triggers in UI)
  // Deal-based workflows (0-3) can be deployed via API
  // Contact-based workflows (0-1) must be created manually in HubSpot UI
  // ==========================================================================
  workflows: [
    { name: "AL - Closed Won to Handover", objectTypeId: "0-3", description: "Move B2C deal to Handover pipeline when Closed Won" },
    { name: "AL - Credit Check Reminder", objectTypeId: "0-3", description: "Remind consultant to follow up on credit check" },
    { name: "AL - Employer Verification Task", objectTypeId: "0-3", description: "Create task to verify employer eligibility" },
  ],

  // ==========================================================================
  // MANUAL WORKFLOWS (create in HubSpot UI - Automation → Workflows)
  // These contact-based workflows cannot be deployed via API
  // ==========================================================================
  manualWorkflows: [
    { name: "AL - Website Lead Routing", objectType: "contacts", description: "Route website leads to available consultants", trigger: "Contact created from website form" },
    { name: "AL - Unknown Employer Routing", objectType: "contacts", description: "Route leads from unknown employers to B2B team", trigger: "Contact created AND employer not in system" },
  ],

  // ==========================================================================
  // ASSOCIATION LABELS
  // ==========================================================================
  associationLabels: [
    { fromObjectType: "contacts", toObjectType: "companies", name: "employee", label: "Employee" },
    { fromObjectType: "contacts", toObjectType: "companies", name: "hr_contact", label: "HR Contact" },
    { fromObjectType: "contacts", toObjectType: "companies", name: "payroll_contact", label: "Payroll Contact" },
    { fromObjectType: "deals", toObjectType: "contacts", name: "lessee", label: "Lessee" },
    { fromObjectType: "deals", toObjectType: "contacts", name: "secondary_driver", label: "Secondary Driver" },
    { fromObjectType: "deals", toObjectType: "companies", name: "employer", label: "Employer" },
    { fromObjectType: "deals", toObjectType: "companies", name: "dealer", label: "Dealer" },
  ],

  // ==========================================================================
  // LISTS (Dynamic lists for segmentation)
  // ==========================================================================
  lists: [
    // Lead Segmentation
    {
      name: "AL - Eligible Leads",
      objectTypeId: "0-1", // contacts
      filterBranch: {
        filterBranchType: "AND",
        filterBranchOperator: "AND",
        filters: [
          {
            filterType: "PROPERTY",
            property: "eligibility_status",
            operation: {
              operationType: "ENUMERATION",
              operator: "IS_ANY_OF",
              values: ["eligible", "conditionally_eligible"]
            }
          }
        ]
      },
      dynamic: true
    },
    {
      name: "AL - Website Calculator Leads",
      objectTypeId: "0-1",
      filterBranch: {
        filterBranchType: "AND",
        filterBranchOperator: "AND",
        filters: [
          {
            filterType: "PROPERTY",
            property: "lead_source",
            operation: {
              operationType: "ENUMERATION",
              operator: "IS_ANY_OF",
              values: ["website_calculator"]
            }
          }
        ]
      },
      dynamic: true
    },
    // Deal Segmentation
    {
      name: "AL - Pending Credit Check",
      objectTypeId: "0-3", // deals
      filterBranch: {
        filterBranchType: "AND",
        filterBranchOperator: "AND",
        filters: [
          {
            filterType: "PROPERTY",
            property: "credit_check_complete",
            operation: {
              operationType: "ENUMERATION",
              operator: "IS_ANY_OF",
              values: ["false"]
            }
          }
        ]
      },
      dynamic: true
    },
    {
      name: "AL - Finance Approved",
      objectTypeId: "0-3",
      filterBranch: {
        filterBranchType: "AND",
        filterBranchOperator: "AND",
        filters: [
          {
            filterType: "PROPERTY",
            property: "finance_approved",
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
    // Employer/Company Segmentation
    {
      name: "AL - Active Employer Agreements",
      objectTypeId: "0-2", // companies
      filterBranch: {
        filterBranchType: "AND",
        filterBranchOperator: "AND",
        filters: [
          {
            filterType: "PROPERTY",
            property: "agreement_status",
            operation: {
              operationType: "ENUMERATION",
              operator: "IS_ANY_OF",
              values: ["active_agreement"]
            }
          }
        ]
      },
      dynamic: true
    },
    {
      name: "AL - B2B Prospects",
      objectTypeId: "0-2",
      filterBranch: {
        filterBranchType: "AND",
        filterBranchOperator: "AND",
        filters: [
          {
            filterType: "PROPERTY",
            property: "agreement_status",
            operation: {
              operationType: "ENUMERATION",
              operator: "IS_ANY_OF",
              values: ["no_agreement", "in_discussion", "agreement_pending"]
            }
          }
        ]
      },
      dynamic: true
    },
    // Ticket Segmentation
    {
      name: "AL - Open Support Tickets",
      objectTypeId: "0-5", // tickets
      filterBranch: {
        filterBranchType: "AND",
        filterBranchOperator: "AND",
        filters: [
          {
            filterType: "PROPERTY",
            property: "hs_pipeline_stage",
            operation: {
              operationType: "ENUMERATION",
              operator: "IS_NOT_ANY_OF",
              values: ["resolved", "closed"] // These will need to be replaced with actual stage IDs
            }
          }
        ]
      },
      dynamic: true
    },
  ],
};
