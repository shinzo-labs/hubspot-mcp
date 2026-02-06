/**
 * Batch API Test Script - Creates test data using HubSpot Batch endpoints
 *
 * Creates:
 * - 5 Companies (batch)
 * - 5 Contacts (batch)
 * - 5 Deals (batch)
 * - Associations (batch)
 *
 * Usage:
 * HUBSPOT_ACCESS_TOKEN="pat-na2-xxx" node create-batch-test-data.js
 */

const BASE_URL = 'https://api.hubapi.com';

async function apiRequest(accessToken, endpoint, method = 'GET', body = null) {
  const url = `${BASE_URL}${endpoint}`;
  const options = {
    method,
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
  };
  if (body) {
    options.body = JSON.stringify(body);
  }

  // Log REQUEST
  console.log('\n' + '─'.repeat(80));
  console.log(`📤 REQUEST: ${method} ${url}`);
  console.log('─'.repeat(80));
  if (body) {
    console.log('Body:', JSON.stringify(body, null, 2));
  }

  const response = await fetch(url, options);
  const text = await response.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    data = text;
  }

  // Log RESPONSE
  console.log('\n' + '─'.repeat(80));
  console.log(`📥 RESPONSE: ${response.status} ${response.statusText}`);
  console.log('─'.repeat(80));
  console.log('Body:', JSON.stringify(data, null, 2));
  console.log('─'.repeat(80));

  return {
    ok: response.ok,
    status: response.status,
    data,
    error: !response.ok ? (data?.message || data?.errors?.[0]?.message || JSON.stringify(data)) : null
  };
}

// ============================================================
// TEST DATA - 5 of each
// ============================================================

const companies = [
  { name: "Batch Test Co Alpha", domain: "batch-alpha.test-example.com", industry: "CONSTRUCTION", annualrevenue: "500000" },
  { name: "Batch Test Co Beta", domain: "batch-beta.test-example.com", industry: "MINING_METALS", annualrevenue: "750000" },
  { name: "Batch Test Co Gamma", domain: "batch-gamma.test-example.com", industry: "HOSPITAL_HEALTH_CARE", annualrevenue: "1200000" },
  { name: "Batch Test Co Delta", domain: "batch-delta.test-example.com", industry: "LOGISTICS_AND_SUPPLY_CHAIN", annualrevenue: "400000" },
  { name: "Batch Test Co Epsilon", domain: "batch-epsilon.test-example.com", industry: "INDUSTRIAL_MACHINERY", annualrevenue: "900000" },
];

const contacts = [
  { firstname: "Alice", lastname: "BatchTest", email: "alice@batch-alpha.test-example.com", jobtitle: "Site Manager", company_index: 0, lead_source: "inbound" },
  { firstname: "Bob", lastname: "BatchTest", email: "bob@batch-beta.test-example.com", jobtitle: "Safety Officer", company_index: 1, lead_source: "referral" },
  { firstname: "Carol", lastname: "BatchTest", email: "carol@batch-gamma.test-example.com", jobtitle: "Procurement Manager", company_index: 2, lead_source: "event" },
  { firstname: "Dave", lastname: "BatchTest", email: "dave@batch-delta.test-example.com", jobtitle: "Operations Director", company_index: 3, lead_source: "outbound" },
  { firstname: "Eve", lastname: "BatchTest", email: "eve@batch-epsilon.test-example.com", jobtitle: "Plant Supervisor", company_index: 4, lead_source: "shopify" },
];

const deals = [
  { dealname: "Batch Deal - Alpha PPE Supply", amount: "15000", company_index: 0, contact_index: 0, dealstage: "closedwon", deal_source: "qualified_lead", customer_type: "new_customer" },
  { dealname: "Batch Deal - Beta Mining Gear", amount: "28000", company_index: 1, contact_index: 1, dealstage: "closedwon", deal_source: "existing_customer", customer_type: "existing_customer" },
  { dealname: "Batch Deal - Gamma Hospital Safety", amount: "42000", company_index: 2, contact_index: 2, dealstage: "closedwon", deal_source: "referral", customer_type: "new_customer" },
  { dealname: "Batch Deal - Delta Logistics PPE", amount: "18500", company_index: 3, contact_index: 3, dealstage: "closedlost", deal_source: "inbound_direct", customer_type: "new_customer" },
  { dealname: "Batch Deal - Epsilon Factory Supplies", amount: "35000", company_index: 4, contact_index: 4, dealstage: "closedwon", deal_source: "qualified_lead", customer_type: "reactivation" },
];

async function main() {
  const accessToken = process.env.HUBSPOT_ACCESS_TOKEN;
  if (!accessToken) {
    console.error('Error: HUBSPOT_ACCESS_TOKEN environment variable is required');
    process.exit(1);
  }

  console.log('============================================================');
  console.log('Batch API Test - Creating Test Data');
  console.log('============================================================');

  // ─────────────────────────────────────────────────────────────────────────
  // STEP 1: Batch Create Companies
  // ─────────────────────────────────────────────────────────────────────────
  console.log('\n🏢 STEP 1: Batch Create Companies');

  const companyInputs = companies.map(c => ({
    properties: {
      name: c.name,
      domain: c.domain,
      industry: c.industry,
      annualrevenue: c.annualrevenue,
    }
  }));

  const companiesResult = await apiRequest(
    accessToken,
    '/crm/v3/objects/companies/batch/create',
    'POST',
    { inputs: companyInputs }
  );

  if (!companiesResult.ok) {
    console.error('Failed to create companies:', companiesResult.error);
    process.exit(1);
  }

  // Map company names to IDs
  const companyIdMap = {};
  companiesResult.data.results.forEach(company => {
    companyIdMap[company.properties.name] = company.id;
  });
  console.log('\n✓ Created companies:', Object.keys(companyIdMap));

  // ─────────────────────────────────────────────────────────────────────────
  // STEP 2: Batch Create Contacts
  // ─────────────────────────────────────────────────────────────────────────
  console.log('\n👤 STEP 2: Batch Create Contacts');

  const contactInputs = contacts.map(c => ({
    properties: {
      firstname: c.firstname,
      lastname: c.lastname,
      email: c.email,
      jobtitle: c.jobtitle,
      company: companies[c.company_index].name,
      lead_source: c.lead_source,
    }
  }));

  const contactsResult = await apiRequest(
    accessToken,
    '/crm/v3/objects/contacts/batch/create',
    'POST',
    { inputs: contactInputs }
  );

  if (!contactsResult.ok) {
    console.error('Failed to create contacts:', contactsResult.error);
    process.exit(1);
  }

  // Map contact emails to IDs
  const contactIdMap = {};
  contactsResult.data.results.forEach(contact => {
    contactIdMap[contact.properties.email] = contact.id;
  });
  console.log('\n✓ Created contacts:', Object.keys(contactIdMap));

  // ─────────────────────────────────────────────────────────────────────────
  // STEP 3: Batch Create Deals
  // ─────────────────────────────────────────────────────────────────────────
  console.log('\n💰 STEP 3: Batch Create Deals');

  const dealInputs = deals.map(d => ({
    properties: {
      dealname: d.dealname,
      amount: d.amount,
      pipeline: 'default',
      dealstage: d.dealstage,
      deal_source: d.deal_source,
      customer_type: d.customer_type,
      closedate: new Date().toISOString().split('T')[0],
    }
  }));

  const dealsResult = await apiRequest(
    accessToken,
    '/crm/v3/objects/deals/batch/create',
    'POST',
    { inputs: dealInputs }
  );

  if (!dealsResult.ok) {
    console.error('Failed to create deals:', dealsResult.error);
    process.exit(1);
  }

  // Map deal names to IDs
  const dealIdMap = {};
  dealsResult.data.results.forEach(deal => {
    dealIdMap[deal.properties.dealname] = deal.id;
  });
  console.log('\n✓ Created deals:', Object.keys(dealIdMap));

  // ─────────────────────────────────────────────────────────────────────────
  // STEP 4: Batch Associate Contacts to Companies
  // ─────────────────────────────────────────────────────────────────────────
  console.log('\n🔗 STEP 4: Batch Associate Contacts to Companies');

  const contactCompanyAssociations = contacts.map(c => ({
    _from: { id: contactIdMap[c.email] },
    to: { id: companyIdMap[companies[c.company_index].name] },
    types: [{ associationCategory: 'HUBSPOT_DEFINED', associationTypeId: 1 }]
  }));

  const contactAssocResult = await apiRequest(
    accessToken,
    '/crm/v4/associations/contacts/companies/batch/create',
    'POST',
    { inputs: contactCompanyAssociations }
  );

  if (!contactAssocResult.ok) {
    console.error('Failed to associate contacts:', contactAssocResult.error);
  } else {
    console.log('\n✓ Associated', contactAssocResult.data.results.length, 'contacts to companies');
  }

  // ─────────────────────────────────────────────────────────────────────────
  // STEP 5: Batch Associate Deals to Companies
  // ─────────────────────────────────────────────────────────────────────────
  console.log('\n🔗 STEP 5: Batch Associate Deals to Companies');

  const dealCompanyAssociations = deals.map(d => ({
    _from: { id: dealIdMap[d.dealname] },
    to: { id: companyIdMap[companies[d.company_index].name] },
    types: [{ associationCategory: 'HUBSPOT_DEFINED', associationTypeId: 5 }]
  }));

  const dealCompanyAssocResult = await apiRequest(
    accessToken,
    '/crm/v4/associations/deals/companies/batch/create',
    'POST',
    { inputs: dealCompanyAssociations }
  );

  if (!dealCompanyAssocResult.ok) {
    console.error('Failed to associate deals to companies:', dealCompanyAssocResult.error);
  } else {
    console.log('\n✓ Associated', dealCompanyAssocResult.data.results.length, 'deals to companies');
  }

  // ─────────────────────────────────────────────────────────────────────────
  // STEP 6: Batch Associate Deals to Contacts
  // ─────────────────────────────────────────────────────────────────────────
  console.log('\n🔗 STEP 6: Batch Associate Deals to Contacts');

  const dealContactAssociations = deals.map(d => ({
    _from: { id: dealIdMap[d.dealname] },
    to: { id: contactIdMap[contacts[d.contact_index].email] },
    types: [{ associationCategory: 'HUBSPOT_DEFINED', associationTypeId: 3 }]
  }));

  const dealContactAssocResult = await apiRequest(
    accessToken,
    '/crm/v4/associations/deals/contacts/batch/create',
    'POST',
    { inputs: dealContactAssociations }
  );

  if (!dealContactAssocResult.ok) {
    console.error('Failed to associate deals to contacts:', dealContactAssocResult.error);
  } else {
    console.log('\n✓ Associated', dealContactAssocResult.data.results.length, 'deals to contacts');
  }

  // ─────────────────────────────────────────────────────────────────────────
  // SUMMARY
  // ─────────────────────────────────────────────────────────────────────────
  console.log('\n============================================================');
  console.log('SUMMARY - Batch API Results');
  console.log('============================================================');
  console.log(`Companies created: ${companiesResult.data.results.length}`);
  console.log(`Contacts created: ${contactsResult.data.results.length}`);
  console.log(`Deals created: ${dealsResult.data.results.length}`);
  console.log(`Contact-Company associations: ${contactAssocResult.data?.results?.length || 0}`);
  console.log(`Deal-Company associations: ${dealCompanyAssocResult.data?.results?.length || 0}`);
  console.log(`Deal-Contact associations: ${dealContactAssocResult.data?.results?.length || 0}`);
  console.log('============================================================');
  console.log('Total API calls: 6 (vs 35+ with individual calls)');
  console.log('============================================================');
}

main().catch(console.error);
