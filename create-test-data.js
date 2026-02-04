#!/usr/bin/env node
/**
 * Alliance Leasing - Test Data Creation Script
 * Creates sample contacts, companies, deals, and tickets for testing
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

// Get owner ID by email or name
async function getOwners() {
  const result = await apiRequest(ACCESS_TOKEN, '/crm/v3/owners');
  return result.ok ? result.data?.results || [] : [];
}

// Create a contact
async function createContact(properties) {
  const result = await apiRequest(ACCESS_TOKEN, '/crm/v3/objects/contacts', 'POST', { properties });
  return result;
}

// Create a company
async function createCompany(properties) {
  const result = await apiRequest(ACCESS_TOKEN, '/crm/v3/objects/companies', 'POST', { properties });
  return result;
}

// Create a deal
async function createDeal(properties) {
  const result = await apiRequest(ACCESS_TOKEN, '/crm/v3/objects/deals', 'POST', { properties });
  return result;
}

// Create a ticket
async function createTicket(properties) {
  const result = await apiRequest(ACCESS_TOKEN, '/crm/v3/objects/tickets', 'POST', { properties });
  return result;
}

// Associate two objects
async function associate(fromType, fromId, toType, toId, associationType) {
  const result = await apiRequest(
    ACCESS_TOKEN,
    `/crm/v3/objects/${fromType}/${fromId}/associations/${toType}/${toId}/${associationType}`,
    'PUT'
  );
  return result;
}

// Get pipelines to find stage IDs
async function getPipelines(objectType) {
  const result = await apiRequest(ACCESS_TOKEN, `/crm/v3/pipelines/${objectType}`);
  return result.ok ? result.data?.results || [] : [];
}

async function main() {
  console.log('='.repeat(60));
  log('Alliance Leasing - Test Data Creation');
  console.log('='.repeat(60));

  // 1. Find Jay Rowland as owner
  log('\n1. Finding owner "Jay Rowland"...');
  const owners = await getOwners();

  console.log('\n   Available owners:');
  owners.forEach(o => console.log(`   - ${o.firstName} ${o.lastName} (${o.email}) - ID: ${o.id}`));

  const jayOwner = owners.find(o =>
    o.firstName?.toLowerCase().includes('jay') ||
    o.lastName?.toLowerCase().includes('rowland') ||
    o.email?.toLowerCase().includes('jay')
  );

  if (!jayOwner) {
    log('\n   WARNING: Could not find Jay Rowland. Using first available owner.');
  }
  const ownerId = jayOwner?.id || owners[0]?.id;
  log(`   Using owner: ${jayOwner?.firstName || owners[0]?.firstName} ${jayOwner?.lastName || owners[0]?.lastName} (ID: ${ownerId})`);

  // 2. Get pipeline stage IDs
  log('\n2. Getting pipeline stages...');
  const dealPipelines = await getPipelines('deals');
  const ticketPipelines = await getPipelines('tickets');

  const b2cPipeline = dealPipelines.find(p => p.label === 'B2C Pipeline');
  const handoverPipeline = dealPipelines.find(p => p.label === 'Handover Pipeline');
  const supportPipeline = ticketPipelines.find(p => p.label === 'Support Pipeline');

  if (!b2cPipeline) {
    log('   ERROR: B2C Pipeline not found. Run deploy.js first.');
    process.exit(1);
  }

  log(`   B2C Pipeline ID: ${b2cPipeline.id}`);
  log(`   Handover Pipeline ID: ${handoverPipeline?.id || 'Not found'}`);
  log(`   Support Pipeline ID: ${supportPipeline?.id || 'Not found'}`);

  // Get stage IDs
  const b2cStages = {};
  b2cPipeline.stages.forEach(s => { b2cStages[s.label] = s.id; });

  const handoverStages = {};
  if (handoverPipeline) {
    handoverPipeline.stages.forEach(s => { handoverStages[s.label] = s.id; });
  }

  const supportStages = {};
  if (supportPipeline) {
    supportPipeline.stages.forEach(s => { supportStages[s.label] = s.id; });
  }

  // 3. Create test employers (companies)
  log('\n3. Creating test employers...');
  const employers = [
    {
      name: "Acme Corporation",
      domain: "acme.com.au",
      employer_type: "corporate",
      agreement_status: "active_agreement",
      partnership_tier: "gold",
      total_employees: "2500",
      payroll_contact_name: "Sarah Finance",
      payroll_contact_email: "payroll@acme.com.au",
    },
    {
      name: "NSW Health",
      domain: "health.nsw.gov.au",
      employer_type: "government",
      agreement_status: "active_agreement",
      partnership_tier: "platinum",
      total_employees: "45000",
      payroll_contact_name: "John Payroll",
      payroll_contact_email: "payroll@health.nsw.gov.au",
    },
    {
      name: "Tech Startup Pty Ltd",
      domain: "techstartup.com.au",
      employer_type: "sme",
      agreement_status: "in_discussion",
      partnership_tier: "standard",
      total_employees: "85",
    },
    {
      name: "Sydney University",
      domain: "sydney.edu.au",
      employer_type: "education",
      agreement_status: "active_agreement",
      partnership_tier: "silver",
      total_employees: "8000",
    },
  ];

  const createdCompanies = [];
  for (const emp of employers) {
    const result = await createCompany({ ...emp, hubspot_owner_id: ownerId });
    if (result.ok) {
      createdCompanies.push({ ...emp, id: result.data.id });
      log(`   ✓ ${emp.name} (ID: ${result.data.id})`);
    } else {
      log(`   ✗ ${emp.name}: ${result.error}`);
    }
    await delay(300);
  }

  // 4. Create test contacts (leads)
  log('\n4. Creating test contacts...');
  const contacts = [
    // Eligible leads
    {
      firstname: "Michael",
      lastname: "Smith",
      email: "michael.smith@acme.com.au",
      phone: "0412345678",
      lead_source: "website_calculator",
      eligibility_status: "eligible",
      annual_salary: "95000",
      employer_name: "Acme Corporation",
      payroll_cycle: "fortnightly",
      employment_type: "full_time",
      years_with_employer: "3",
      calculator_vehicle_price: "55000",
      calculator_lease_term: "48",
      calculator_kms: "15000",
      calculator_savings: "8500",
      employerIndex: 0,
    },
    {
      firstname: "Emma",
      lastname: "Johnson",
      email: "emma.johnson@health.nsw.gov.au",
      phone: "0423456789",
      lead_source: "employer_referral",
      eligibility_status: "eligible",
      annual_salary: "120000",
      employer_name: "NSW Health",
      payroll_cycle: "fortnightly",
      employment_type: "full_time",
      years_with_employer: "7",
      employerIndex: 1,
    },
    {
      firstname: "James",
      lastname: "Wilson",
      email: "james.wilson@techstartup.com.au",
      phone: "0434567890",
      lead_source: "website_form",
      eligibility_status: "pending_verification",
      annual_salary: "85000",
      employer_name: "Tech Startup Pty Ltd",
      payroll_cycle: "monthly",
      employment_type: "full_time",
      years_with_employer: "1",
      employerIndex: 2,
    },
    {
      firstname: "Sarah",
      lastname: "Brown",
      email: "sarah.brown@sydney.edu.au",
      phone: "0445678901",
      lead_source: "website_calculator",
      eligibility_status: "conditionally_eligible",
      annual_salary: "78000",
      employer_name: "Sydney University",
      payroll_cycle: "fortnightly",
      employment_type: "part_time",
      years_with_employer: "2",
      calculator_vehicle_price: "42000",
      calculator_lease_term: "36",
      calculator_kms: "10000",
      calculator_savings: "6200",
      employerIndex: 3,
    },
    {
      firstname: "David",
      lastname: "Lee",
      email: "david.lee@gmail.com",
      phone: "0456789012",
      lead_source: "phone_inbound",
      eligibility_status: "not_eligible",
      annual_salary: "45000",
      employer_name: "Unknown Small Business",
      payroll_cycle: "weekly",
      employment_type: "casual",
      years_with_employer: "0",
    },
  ];

  const createdContacts = [];
  for (const contact of contacts) {
    const { employerIndex, ...props } = contact;
    const result = await createContact({ ...props, hubspot_owner_id: ownerId });
    if (result.ok) {
      createdContacts.push({ ...contact, id: result.data.id });
      log(`   ✓ ${contact.firstname} ${contact.lastname} (ID: ${result.data.id})`);

      // Associate with employer if exists
      if (employerIndex !== undefined && createdCompanies[employerIndex]) {
        await associate('contacts', result.data.id, 'companies', createdCompanies[employerIndex].id, 'contact_to_company');
        log(`     → Associated with ${createdCompanies[employerIndex].name}`);
      }
    } else {
      log(`   ✗ ${contact.firstname} ${contact.lastname}: ${result.error}`);
    }
    await delay(300);
  }

  // 5. Create test deals at various stages
  log('\n5. Creating test deals...');
  const deals = [
    // New Inquiry
    {
      dealname: "Michael Smith - Toyota RAV4",
      pipeline: b2cPipeline.id,
      dealstage: b2cStages['New Inquiry'],
      amount: "52000",
      vehicle_make: "Toyota",
      vehicle_model: "RAV4",
      vehicle_variant: "GXL Hybrid",
      vehicle_year: "2024",
      vehicle_type: "suv",
      vehicle_condition: "new",
      lease_term_months: "48",
      annual_kms: "15000",
      contactIndex: 0,
      employerIndex: 0,
    },
    // Quote Sent
    {
      dealname: "Emma Johnson - Tesla Model 3",
      pipeline: b2cPipeline.id,
      dealstage: b2cStages['Quote Sent'],
      amount: "68000",
      vehicle_make: "Tesla",
      vehicle_model: "Model 3",
      vehicle_variant: "Long Range",
      vehicle_year: "2024",
      vehicle_type: "electric",
      vehicle_condition: "new",
      lease_term_months: "60",
      annual_kms: "20000",
      pre_tax_deduction: "850",
      post_tax_deduction: "150",
      estimated_annual_savings: "12500",
      contactIndex: 1,
      employerIndex: 1,
    },
    // Credit Check stage
    {
      dealname: "James Wilson - Mazda CX-5",
      pipeline: b2cPipeline.id,
      dealstage: b2cStages['Credit Check'],
      amount: "45000",
      vehicle_make: "Mazda",
      vehicle_model: "CX-5",
      vehicle_variant: "Touring",
      vehicle_year: "2024",
      vehicle_type: "suv",
      vehicle_condition: "new",
      lease_term_months: "36",
      annual_kms: "15000",
      credit_check_complete: "false",
      contactIndex: 2,
      employerIndex: 2,
    },
    // Finance Approval
    {
      dealname: "Sarah Brown - Hyundai Kona Electric",
      pipeline: b2cPipeline.id,
      dealstage: b2cStages['Finance Approval'],
      amount: "55000",
      vehicle_make: "Hyundai",
      vehicle_model: "Kona Electric",
      vehicle_variant: "Elite",
      vehicle_year: "2024",
      vehicle_type: "electric",
      vehicle_condition: "new",
      lease_term_months: "48",
      annual_kms: "10000",
      credit_check_complete: "true",
      credit_check_result: "approved",
      employer_verified: "true",
      finance_approved: "true",
      contactIndex: 3,
      employerIndex: 3,
    },
    // Closed Won (ready for handover)
    {
      dealname: "Previous Customer - Ford Ranger",
      pipeline: b2cPipeline.id,
      dealstage: b2cStages['Closed Won'],
      amount: "72000",
      vehicle_make: "Ford",
      vehicle_model: "Ranger",
      vehicle_variant: "Wildtrak",
      vehicle_year: "2024",
      vehicle_type: "ute",
      vehicle_condition: "new",
      lease_term_months: "60",
      annual_kms: "25000",
      credit_check_complete: "true",
      credit_check_result: "approved",
      employer_verified: "true",
      payroll_confirmed: "true",
      documents_received: "true",
      finance_approved: "true",
      contract_signed: "true",
      financier: "macquarie",
      brokerage_fee: "1500",
      employerIndex: 0,
    },
    // Closed Lost
    {
      dealname: "David Lee - Budget Car",
      pipeline: b2cPipeline.id,
      dealstage: b2cStages['Closed Lost'],
      amount: "25000",
      vehicle_make: "Kia",
      vehicle_model: "Cerato",
      lost_reason: "employer_not_eligible",
      lost_reason_detail: "Employer does not offer salary sacrifice arrangements",
      contactIndex: 4,
    },
  ];

  const createdDeals = [];
  for (const deal of deals) {
    const { contactIndex, employerIndex, ...props } = deal;
    const result = await createDeal({ ...props, hubspot_owner_id: ownerId });
    if (result.ok) {
      createdDeals.push({ ...deal, id: result.data.id });
      log(`   ✓ ${deal.dealname} (ID: ${result.data.id})`);

      // Associate with contact
      if (contactIndex !== undefined && createdContacts[contactIndex]) {
        await associate('deals', result.data.id, 'contacts', createdContacts[contactIndex].id, 'deal_to_contact');
        log(`     → Associated with ${createdContacts[contactIndex].firstname} ${createdContacts[contactIndex].lastname}`);
      }

      // Associate with employer
      if (employerIndex !== undefined && createdCompanies[employerIndex]) {
        await associate('deals', result.data.id, 'companies', createdCompanies[employerIndex].id, 'deal_to_company');
        log(`     → Associated with ${createdCompanies[employerIndex].name}`);
      }
    } else {
      log(`   ✗ ${deal.dealname}: ${result.error}`);
    }
    await delay(300);
  }

  // 6. Create handover pipeline deals (if pipeline exists)
  if (handoverPipeline && Object.keys(handoverStages).length > 0) {
    log('\n6. Creating handover pipeline deals...');
    const handoverDeals = [
      {
        dealname: "Handover - Previous Customer Ford Ranger",
        pipeline: handoverPipeline.id,
        dealstage: handoverStages['Vehicle Ordered'] || handoverStages['Settlement Complete'],
        amount: "72000",
        vehicle_make: "Ford",
        vehicle_model: "Ranger",
        delivery_method: "dealer_pickup",
        employerIndex: 0,
      },
      {
        dealname: "Handover - Delivery Scheduled Example",
        pipeline: handoverPipeline.id,
        dealstage: handoverStages['Delivery Scheduled'] || handoverStages['Ready for Delivery'],
        amount: "58000",
        vehicle_make: "Toyota",
        vehicle_model: "Corolla Cross",
        delivery_method: "home_delivery",
        delivery_date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 3 days from now
        employerIndex: 1,
      },
    ];

    for (const deal of handoverDeals) {
      const { employerIndex, ...props } = deal;
      const result = await createDeal({ ...props, hubspot_owner_id: ownerId });
      if (result.ok) {
        log(`   ✓ ${deal.dealname} (ID: ${result.data.id})`);
        if (employerIndex !== undefined && createdCompanies[employerIndex]) {
          await associate('deals', result.data.id, 'companies', createdCompanies[employerIndex].id, 'deal_to_company');
        }
      } else {
        log(`   ✗ ${deal.dealname}: ${result.error}`);
      }
      await delay(300);
    }
  }

  // 7. Create test tickets (if pipeline exists)
  if (supportPipeline && Object.keys(supportStages).length > 0) {
    log('\n7. Creating test support tickets...');
    const tickets = [
      {
        subject: "Payment query - deduction amount incorrect",
        hs_pipeline: supportPipeline.id,
        hs_pipeline_stage: supportStages['New Request'],
        request_type: "payment_query",
        support_priority: "medium",
        hs_ticket_priority: "MEDIUM",
      },
      {
        subject: "Service booking request - 10,000km service",
        hs_pipeline: supportPipeline.id,
        hs_pipeline_stage: supportStages['In Progress'],
        request_type: "service_booking",
        support_priority: "low",
        hs_ticket_priority: "LOW",
      },
      {
        subject: "Insurance claim - minor accident",
        hs_pipeline: supportPipeline.id,
        hs_pipeline_stage: supportStages['Waiting on Third Party'],
        request_type: "insurance_claim",
        support_priority: "high",
        hs_ticket_priority: "HIGH",
      },
      {
        subject: "Fuel card not working",
        hs_pipeline: supportPipeline.id,
        hs_pipeline_stage: supportStages['Resolved'] || supportStages['Closed'],
        request_type: "fuel_card_issue",
        support_priority: "urgent",
        resolution_type: "resolved_phone",
        first_response_time: "15",
        resolution_time: "45",
        hs_ticket_priority: "HIGH",
      },
    ];

    for (const ticket of tickets) {
      const result = await createTicket({ ...ticket, hubspot_owner_id: ownerId });
      if (result.ok) {
        log(`   ✓ ${ticket.subject} (ID: ${result.data.id})`);
        // Associate with first contact if available
        if (createdContacts[0]) {
          await associate('tickets', result.data.id, 'contacts', createdContacts[0].id, 'ticket_to_contact');
        }
      } else {
        log(`   ✗ ${ticket.subject}: ${result.error}`);
      }
      await delay(300);
    }
  }

  // Summary
  console.log('\n' + '='.repeat(60));
  log('TEST DATA CREATION COMPLETE');
  console.log('='.repeat(60));
  console.log(`
Summary:
  Employers (Companies): ${createdCompanies.length} created
  Contacts (Leads):      ${createdContacts.length} created
  Deals:                 ${createdDeals.length} created

Owner: ${jayOwner?.firstName || owners[0]?.firstName} ${jayOwner?.lastName || owners[0]?.lastName}

Next steps:
  1. View data in HubSpot CRM
  2. Check lists are populating
  3. Test workflows manually
  4. Review reports/dashboards
`);
}

main().catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
