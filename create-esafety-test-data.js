/**
 * eSafety Supplies - Test Data Creation Script
 *
 * Creates test data in HubSpot:
 * - 40 Companies
 * - 70 Contacts (with Lead Pipeline stages)
 * - 30 Sales Deals
 * - 10 Tender Deals
 *
 * Usage:
 * HUBSPOT_ACCESS_TOKEN="pat-na2-xxx" node create-esafety-test-data.js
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

function delay(ms = 150) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ============================================================
// VALUE MAPPINGS - Convert display labels to HubSpot internal values
// ============================================================

// HubSpot's standard industry property uses specific internal values
const industryMap = {
  "Construction": "CONSTRUCTION",
  "Healthcare": "HOSPITAL_HEALTH_CARE",
  "Manufacturing": "INDUSTRIAL_MACHINERY",
  "Mining": "MINING_METALS",
  "Logistics": "LOGISTICS_AND_SUPPLY_CHAIN",
  "Commercial Real Estate": "COMMERCIAL_REAL_ESTATE",
  "Rail Transport": "RAILROAD_MANUFACTURE",
  "Agriculture": "FARMING",
  "Government": "GOVERNMENT_ADMINISTRATION",
  "Warehousing": "WAREHOUSING",
  "Distribution": "WHOLESALE",
  "Engineering": "MECHANICAL_OR_INDUSTRIAL_ENGINEERING",
  "Chemical": "CHEMICALS",
  "Transport": "TRANSPORTATION_TRUCKING_RAILROAD",
  "Electrical": "ELECTRICAL_ELECTRONIC_MANUFACTURING",
  "Energy": "OIL_ENERGY",
  "Utilities": "UTILITIES",
  "Aviation": "AIRLINES_AVIATION",
  "Forestry": "PAPER_FOREST_PRODUCTS",
  "Oil & Gas": "OIL_ENERGY",
  "Property": "REAL_ESTATE",
  "Equipment Rental": "MACHINERY",
  "Infrastructure": "CIVIL_ENGINEERING",
  "Food Manufacturing": "FOOD_BEVERAGES",
  "Mining Services": "MINING_METALS",
  "Demolition": "CONSTRUCTION",
  "Education": "EDUCATION_MANAGEMENT",
  "Drilling": "MINING_METALS",
  "Port Operations": "MARITIME",
  "Renewable Energy": "RENEWABLES_ENVIRONMENT",
  "Commercial Property": "COMMERCIAL_REAL_ESTATE",
  "Courier Services": "PACKAGE_FREIGHT_DELIVERY",
  "Quarrying": "MINING_METALS",
  "Water Treatment": "ENVIRONMENTAL_SERVICES",
};

// Lead source mapping
const leadSourceMap = {
  "Inbound": "inbound",
  "Outbound": "outbound",
  "Referral": "referral",
  "Shopify": "shopify",
  "Event": "event",
};

// Disqualified reason mapping
const disqualifiedReasonMap = {
  "No Budget": "no_budget",
  "Wrong Fit": "wrong_fit",
  "No Response": "no_response",
  "Competitor": "competitor",
  "Cancelled": "other",
};

// Deal source mapping
const dealSourceMap = {
  "Qualified Lead": "qualified_lead",
  "Existing Customer": "existing_customer",
  "Referral": "referral",
  "Inbound Direct": "inbound_direct",
};

// Customer type mapping
const customerTypeMap = {
  "New Customer": "new_customer",
  "Existing Customer": "existing_customer",
  "Reactivation": "reactivation",
};

// Lost reason mapping
const lostReasonMap = {
  "Price": "price",
  "Timing": "timing",
  "Competitor": "competitor",
  "No Budget": "no_budget",
};

// Competitor mapping
const competitorMap = {
  "Blackwoods": "blackwoods",
  "Total Tools": "total_tools",
  "SafetyQuip": "safetyquip",
  "RSEA": "rsea",
};

// Tender-specific mappings
const tenderTypeMap = {
  "Open": "open",
  "Selective": "selective",
  "Panel": "panel",
  "Standing Offer": "standing_offer",
};

const tenderPortalMap = {
  "AusTender": "austender",
  "TendersNSW": "tendersnsw",
  "VendorPanel": "vendorpanel",
  "Direct": "direct",
};

const goNoGoMap = {
  "Go": "go",
  "No-Go": "no_go",
  "Pending": "pending",
};

const contractTermMap = {
  "1 Year": "1_year",
  "2 Years": "2_years",
  "3 Years": "3_years",
  "3+1+1": "3_plus_1_plus_1",
};

// Tender stage name fix (maps data values to actual pipeline stage names)
const tenderStageNameMap = {
  "Closed - Not Awarded": "Not Awarded",
};

// ============================================================
// TEST DATA
// ============================================================

const companies = [
  { name: "Apex Construction Group", domain: "apexconst.test-example.com", industry: "Construction", annualrevenue: 850000 },
  { name: "Metro Health Services", domain: "metrohealth.test-example.com", industry: "Healthcare", annualrevenue: 1200000 },
  { name: "SafeBuild Industries", domain: "safebuild.test-example.com", industry: "Manufacturing", annualrevenue: 2500000 },
  { name: "Coastal Mining Co", domain: "coastalmining.test-example.com", industry: "Mining", annualrevenue: 5000000 },
  { name: "Premier Logistics Pty Ltd", domain: "premierlog.test-example.com", industry: "Logistics", annualrevenue: 680000 },
  { name: "TechPark Facilities", domain: "techpark.test-example.com", industry: "Commercial Real Estate", annualrevenue: 950000 },
  { name: "Northern Rail Infrastructure", domain: "northrail.test-example.com", industry: "Rail Transport", annualrevenue: 3200000 },
  { name: "GreenField Agriculture", domain: "greenfield.test-example.com", industry: "Agriculture", annualrevenue: 420000 },
  { name: "City Council Works Dept", domain: "citycouncil.test-example.com", industry: "Government", annualrevenue: 8500000 },
  { name: "Pacific Steel Fabrication", domain: "pacsteel.test-example.com", industry: "Manufacturing", annualrevenue: 1850000 },
  { name: "Riverside Warehouse Group", domain: "riverside.test-example.com", industry: "Warehousing", annualrevenue: 580000 },
  { name: "Alpine Engineering", domain: "alpineeng.test-example.com", industry: "Engineering", annualrevenue: 1450000 },
  { name: "Quantum Chemical Solutions", domain: "quantumchem.test-example.com", industry: "Chemical", annualrevenue: 2100000 },
  { name: "Harbor Freight Services", domain: "harborfreight.test-example.com", industry: "Transport", annualrevenue: 890000 },
  { name: "Summit Electrical Contractors", domain: "summitelec.test-example.com", industry: "Electrical", annualrevenue: 720000 },
  { name: "Victoria Hospital Network", domain: "vichealth.test-example.com", industry: "Healthcare", annualrevenue: 4500000 },
  { name: "Industrial Paint Co", domain: "indpaint.test-example.com", industry: "Manufacturing", annualrevenue: 540000 },
  { name: "CrossRoads Distribution", domain: "crossroads.test-example.com", industry: "Distribution", annualrevenue: 1120000 },
  { name: "Southern Power Generation", domain: "southpower.test-example.com", industry: "Energy", annualrevenue: 6200000 },
  { name: "Metro Water Authority", domain: "metrowater.test-example.com", industry: "Utilities", annualrevenue: 3800000 },
  { name: "Precision Manufacturing Ltd", domain: "precisionmfg.test-example.com", industry: "Manufacturing", annualrevenue: 980000 },
  { name: "BlueSky Aviation Services", domain: "bluesky.test-example.com", industry: "Aviation", annualrevenue: 2700000 },
  { name: "Redwood Timber Mills", domain: "redwoodtimber.test-example.com", industry: "Forestry", annualrevenue: 650000 },
  { name: "National Petroleum Co", domain: "natpetrol.test-example.com", industry: "Oil & Gas", annualrevenue: 9500000 },
  { name: "Zenith Property Group", domain: "zenithprop.test-example.com", industry: "Property", annualrevenue: 1350000 },
  { name: "Titan Heavy Equipment", domain: "titanheavy.test-example.com", industry: "Equipment Rental", annualrevenue: 1580000 },
  { name: "Harbour Bridge Maintenance", domain: "harbourbridge.test-example.com", industry: "Infrastructure", annualrevenue: 4100000 },
  { name: "Emerald Food Processing", domain: "emeraldfood.test-example.com", industry: "Food Manufacturing", annualrevenue: 780000 },
  { name: "Western Mining Services", domain: "westmining.test-example.com", industry: "Mining Services", annualrevenue: 2200000 },
  { name: "Phoenix Demolition", domain: "phoenixdemo.test-example.com", industry: "Demolition", annualrevenue: 890000 },
  { name: "Suburban School District", domain: "suburbanschool.test-example.com", industry: "Education", annualrevenue: 520000 },
  { name: "Diamond Drilling Co", domain: "diamonddrill.test-example.com", industry: "Drilling", annualrevenue: 1240000 },
  { name: "Coastal Ports Authority", domain: "coastalports.test-example.com", industry: "Port Operations", annualrevenue: 5600000 },
  { name: "Altitude Roofing Services", domain: "altituderoofing.test-example.com", industry: "Construction", annualrevenue: 430000 },
  { name: "Unity Aged Care", domain: "unityaged.test-example.com", industry: "Healthcare", annualrevenue: 890000 },
  { name: "Horizon Solar Installations", domain: "horizonsolar.test-example.com", industry: "Renewable Energy", annualrevenue: 1150000 },
  { name: "Central Business Park", domain: "centralbizpark.test-example.com", industry: "Commercial Property", annualrevenue: 2300000 },
  { name: "Velocity Courier Network", domain: "velocitycourier.test-example.com", industry: "Courier Services", annualrevenue: 340000 },
  { name: "Granite Quarries Australia", domain: "granitequarry.test-example.com", industry: "Quarrying", annualrevenue: 1680000 },
  { name: "Aqua Treatment Solutions", domain: "aquatreat.test-example.com", industry: "Water Treatment", annualrevenue: 1420000 },
];

const contacts = [
  { firstname: "Michael", lastname: "Patterson", email: "m.patterson@apexconst.test-example.com", phone: "0412 345 678", jobtitle: "Site Manager", company: "Apex Construction Group", lead_status: "Contacted", lead_source: "Inbound", follow_up_count: 1 },
  { firstname: "Sarah", lastname: "Chen", email: "s.chen@metrohealth.test-example.com", phone: "0423 456 789", jobtitle: "Procurement Manager", company: "Metro Health Services", lead_status: "Qualified", lead_source: "Referral", follow_up_count: 3 },
  { firstname: "David", lastname: "Thompson", email: "d.thompson@safebuild.test-example.com", phone: "0434 567 890", jobtitle: "Operations Director", company: "SafeBuild Industries", lead_status: "1st Follow Up", lead_source: "Outbound", follow_up_count: 1 },
  { firstname: "Emma", lastname: "Wilson", email: "e.wilson@coastalmining.test-example.com", phone: "0445 678 901", jobtitle: "Safety Coordinator", company: "Coastal Mining Co", lead_status: "New Lead", lead_source: "Event", follow_up_count: 0 },
  { firstname: "James", lastname: "Roberts", email: "j.roberts@premierlog.test-example.com", phone: "0456 789 012", jobtitle: "Fleet Manager", company: "Premier Logistics Pty Ltd", lead_status: "2nd Follow Up", lead_source: "Inbound", follow_up_count: 2 },
  { firstname: "Lisa", lastname: "Anderson", email: "l.anderson@techpark.test-example.com", phone: "0467 890 123", jobtitle: "Facilities Supervisor", company: "TechPark Facilities", lead_status: "Qualified", lead_source: "Shopify", follow_up_count: 4 },
  { firstname: "Robert", lastname: "Clarke", email: "r.clarke@northrail.test-example.com", phone: "0478 901 234", jobtitle: "HSE Manager", company: "Northern Rail Infrastructure", lead_status: "Contacted", lead_source: "Inbound", follow_up_count: 1 },
  { firstname: "Michelle", lastname: "Taylor", email: "m.taylor@greenfield.test-example.com", phone: "0489 012 345", jobtitle: "Farm Safety Officer", company: "GreenField Agriculture", lead_status: "Disqualified", lead_source: "Outbound", follow_up_count: 3, disqualified_reason: "No Budget" },
  { firstname: "Andrew", lastname: "Martin", email: "a.martin@citycouncil.test-example.com", phone: "0490 123 456", jobtitle: "WHS Coordinator", company: "City Council Works Dept", lead_status: "Contacted", lead_source: "Event", follow_up_count: 1 },
  { firstname: "Jennifer", lastname: "Lee", email: "j.lee@pacsteel.test-example.com", phone: "0401 234 567", jobtitle: "Plant Manager", company: "Pacific Steel Fabrication", lead_status: "3rd Follow Up", lead_source: "Inbound", follow_up_count: 3 },
  { firstname: "Daniel", lastname: "White", email: "d.white@riverside.test-example.com", phone: "0412 345 789", jobtitle: "Warehouse Manager", company: "Riverside Warehouse Group", lead_status: "New Lead", lead_source: "Shopify", follow_up_count: 0 },
  { firstname: "Rachel", lastname: "Brown", email: "r.brown@alpineeng.test-example.com", phone: "0423 456 890", jobtitle: "Engineering Manager", company: "Alpine Engineering", lead_status: "Qualified", lead_source: "Referral", follow_up_count: 2 },
  { firstname: "Mark", lastname: "Davis", email: "m.davis@quantumchem.test-example.com", phone: "0434 567 901", jobtitle: "Safety Manager", company: "Quantum Chemical Solutions", lead_status: "Contacted", lead_source: "Inbound", follow_up_count: 1 },
  { firstname: "Sophie", lastname: "Johnson", email: "s.johnson@harborfreight.test-example.com", phone: "0445 678 012", jobtitle: "Operations Supervisor", company: "Harbor Freight Services", lead_status: "1st Follow Up", lead_source: "Outbound", follow_up_count: 1 },
  { firstname: "Christopher", lastname: "Evans", email: "c.evans@summitelec.test-example.com", phone: "0456 789 123", jobtitle: "Project Manager", company: "Summit Electrical Contractors", lead_status: "Disqualified", lead_source: "Inbound", follow_up_count: 4, disqualified_reason: "Wrong Fit" },
  { firstname: "Amanda", lastname: "Moore", email: "a.moore@vichealth.test-example.com", phone: "0467 890 234", jobtitle: "Procurement Director", company: "Victoria Hospital Network", lead_status: "Qualified", lead_source: "Event", follow_up_count: 3 },
  { firstname: "Paul", lastname: "Jackson", email: "p.jackson@indpaint.test-example.com", phone: "0478 901 345", jobtitle: "Production Manager", company: "Industrial Paint Co", lead_status: "Contacted", lead_source: "Shopify", follow_up_count: 1 },
  { firstname: "Rebecca", lastname: "Harris", email: "r.harris@crossroads.test-example.com", phone: "0489 012 456", jobtitle: "Distribution Manager", company: "CrossRoads Distribution", lead_status: "2nd Follow Up", lead_source: "Inbound", follow_up_count: 2 },
  { firstname: "Thomas", lastname: "Walker", email: "t.walker@southpower.test-example.com", phone: "0490 123 567", jobtitle: "Safety Director", company: "Southern Power Generation", lead_status: "Contacted", lead_source: "Event", follow_up_count: 1 },
  { firstname: "Karen", lastname: "Allen", email: "k.allen@metrowater.test-example.com", phone: "0401 234 678", jobtitle: "Operations Manager", company: "Metro Water Authority", lead_status: "Qualified", lead_source: "Referral", follow_up_count: 2 },
  { firstname: "Steven", lastname: "Young", email: "s.young@precisionmfg.test-example.com", phone: "0412 345 890", jobtitle: "Plant Supervisor", company: "Precision Manufacturing Ltd", lead_status: "New Lead", lead_source: "Inbound", follow_up_count: 0 },
  { firstname: "Nicole", lastname: "King", email: "n.king@bluesky.test-example.com", phone: "0423 456 901", jobtitle: "Ground Operations Manager", company: "BlueSky Aviation Services", lead_status: "Contacted", lead_source: "Event", follow_up_count: 1 },
  { firstname: "Benjamin", lastname: "Wright", email: "b.wright@redwoodtimber.test-example.com", phone: "0434 567 012", jobtitle: "Mill Manager", company: "Redwood Timber Mills", lead_status: "1st Follow Up", lead_source: "Outbound", follow_up_count: 1 },
  { firstname: "Laura", lastname: "Scott", email: "l.scott@natpetrol.test-example.com", phone: "0445 678 123", jobtitle: "HSE Advisor", company: "National Petroleum Co", lead_status: "Qualified", lead_source: "Inbound", follow_up_count: 2 },
  { firstname: "Gregory", lastname: "Green", email: "g.green@zenithprop.test-example.com", phone: "0456 789 234", jobtitle: "Facilities Director", company: "Zenith Property Group", lead_status: "Contacted", lead_source: "Referral", follow_up_count: 1 },
  { firstname: "Victoria", lastname: "Adams", email: "v.adams@titanheavy.test-example.com", phone: "0467 890 345", jobtitle: "Equipment Manager", company: "Titan Heavy Equipment", lead_status: "3rd Follow Up", lead_source: "Inbound", follow_up_count: 3 },
  { firstname: "Matthew", lastname: "Baker", email: "m.baker@harbourbridge.test-example.com", phone: "0478 901 456", jobtitle: "Project Director", company: "Harbour Bridge Maintenance", lead_status: "Qualified", lead_source: "Event", follow_up_count: 2 },
  { firstname: "Jessica", lastname: "Nelson", email: "j.nelson@emeraldfood.test-example.com", phone: "0489 012 567", jobtitle: "Production Supervisor", company: "Emerald Food Processing", lead_status: "Disqualified", lead_source: "Shopify", follow_up_count: 2, disqualified_reason: "No Response" },
  { firstname: "Ryan", lastname: "Carter", email: "r.carter@westmining.test-example.com", phone: "0490 123 678", jobtitle: "Site Manager", company: "Western Mining Services", lead_status: "Contacted", lead_source: "Inbound", follow_up_count: 1 },
  { firstname: "Angela", lastname: "Mitchell", email: "a.mitchell@phoenixdemo.test-example.com", phone: "0401 234 789", jobtitle: "Operations Manager", company: "Phoenix Demolition", lead_status: "2nd Follow Up", lead_source: "Outbound", follow_up_count: 2 },
  { firstname: "Joshua", lastname: "Perez", email: "j.perez@suburbanschool.test-example.com", phone: "0412 345 901", jobtitle: "Maintenance Coordinator", company: "Suburban School District", lead_status: "New Lead", lead_source: "Event", follow_up_count: 0 },
  { firstname: "Melissa", lastname: "Roberts", email: "m.roberts@diamonddrill.test-example.com", phone: "0423 456 012", jobtitle: "Drilling Supervisor", company: "Diamond Drilling Co", lead_status: "Contacted", lead_source: "Inbound", follow_up_count: 1 },
  { firstname: "Kevin", lastname: "Turner", email: "k.turner@coastalports.test-example.com", phone: "0434 567 123", jobtitle: "Port Safety Manager", company: "Coastal Ports Authority", lead_status: "Qualified", lead_source: "Referral", follow_up_count: 3 },
  { firstname: "Samantha", lastname: "Phillips", email: "s.phillips@altituderoofing.test-example.com", phone: "0445 678 234", jobtitle: "Project Supervisor", company: "Altitude Roofing Services", lead_status: "1st Follow Up", lead_source: "Inbound", follow_up_count: 1 },
  { firstname: "Patrick", lastname: "Campbell", email: "p.campbell@unityaged.test-example.com", phone: "0456 789 345", jobtitle: "Facilities Manager", company: "Unity Aged Care", lead_status: "Qualified", lead_source: "Event", follow_up_count: 2 },
  { firstname: "Natalie", lastname: "Parker", email: "n.parker@horizonsolar.test-example.com", phone: "0467 890 456", jobtitle: "Installation Manager", company: "Horizon Solar Installations", lead_status: "Contacted", lead_source: "Shopify", follow_up_count: 1 },
  { firstname: "Timothy", lastname: "Evans", email: "t.evans@centralbizpark.test-example.com", phone: "0478 901 567", jobtitle: "Property Manager", company: "Central Business Park", lead_status: "2nd Follow Up", lead_source: "Inbound", follow_up_count: 2 },
  { firstname: "Christina", lastname: "Edwards", email: "c.edwards@velocitycourier.test-example.com", phone: "0489 012 678", jobtitle: "Fleet Supervisor", company: "Velocity Courier Network", lead_status: "Disqualified", lead_source: "Outbound", follow_up_count: 3, disqualified_reason: "Competitor" },
  { firstname: "Brandon", lastname: "Collins", email: "b.collins@granitequarry.test-example.com", phone: "0490 123 789", jobtitle: "Quarry Manager", company: "Granite Quarries Australia", lead_status: "Contacted", lead_source: "Event", follow_up_count: 1 },
  { firstname: "Stephanie", lastname: "Stewart", email: "s.stewart@aquatreat.test-example.com", phone: "0401 234 890", jobtitle: "Treatment Plant Manager", company: "Aqua Treatment Solutions", lead_status: "Qualified", lead_source: "Inbound", follow_up_count: 2 },
  { firstname: "Eric", lastname: "Sanchez", email: "e.sanchez@apexconst.test-example.com", phone: "0412 345 012", jobtitle: "Safety Officer", company: "Apex Construction Group", lead_status: "New Lead", lead_source: "Referral", follow_up_count: 0 },
  { firstname: "Heather", lastname: "Morris", email: "h.morris@safebuild.test-example.com", phone: "0423 456 123", jobtitle: "HR Manager", company: "SafeBuild Industries", lead_status: "Contacted", lead_source: "Inbound", follow_up_count: 1 },
  { firstname: "Justin", lastname: "Rogers", email: "j.rogers@coastalmining.test-example.com", phone: "0434 567 234", jobtitle: "Training Coordinator", company: "Coastal Mining Co", lead_status: "1st Follow Up", lead_source: "Event", follow_up_count: 1 },
  { firstname: "Monica", lastname: "Reed", email: "m.reed@northrail.test-example.com", phone: "0445 678 345", jobtitle: "Compliance Manager", company: "Northern Rail Infrastructure", lead_status: "Qualified", lead_source: "Inbound", follow_up_count: 3 },
  { firstname: "Adam", lastname: "Cook", email: "a.cook@citycouncil.test-example.com", phone: "0456 789 456", jobtitle: "Procurement Officer", company: "City Council Works Dept", lead_status: "Contacted", lead_source: "Referral", follow_up_count: 1 },
  { firstname: "Tiffany", lastname: "Morgan", email: "t.morgan@pacsteel.test-example.com", phone: "0467 890 567", jobtitle: "Safety Coordinator", company: "Pacific Steel Fabrication", lead_status: "2nd Follow Up", lead_source: "Shopify", follow_up_count: 2 },
  { firstname: "Nathan", lastname: "Bell", email: "n.bell@quantumchem.test-example.com", phone: "0478 901 678", jobtitle: "Lab Manager", company: "Quantum Chemical Solutions", lead_status: "New Lead", lead_source: "Inbound", follow_up_count: 0 },
  { firstname: "Ashley", lastname: "Murphy", email: "a.murphy@vichealth.test-example.com", phone: "0489 012 789", jobtitle: "Supply Chain Manager", company: "Victoria Hospital Network", lead_status: "Contacted", lead_source: "Event", follow_up_count: 1 },
  { firstname: "Derek", lastname: "Bailey", email: "d.bailey@southpower.test-example.com", phone: "0490 123 890", jobtitle: "Field Operations Manager", company: "Southern Power Generation", lead_status: "Qualified", lead_source: "Inbound", follow_up_count: 2 },
  { firstname: "Crystal", lastname: "Rivera", email: "c.rivera@metrowater.test-example.com", phone: "0401 234 901", jobtitle: "Infrastructure Manager", company: "Metro Water Authority", lead_status: "3rd Follow Up", lead_source: "Outbound", follow_up_count: 3 },
  { firstname: "Sean", lastname: "Cooper", email: "s.cooper@bluesky.test-example.com", phone: "0412 345 123", jobtitle: "Maintenance Manager", company: "BlueSky Aviation Services", lead_status: "Contacted", lead_source: "Referral", follow_up_count: 1 },
  { firstname: "Vanessa", lastname: "Richardson", email: "v.richardson@natpetrol.test-example.com", phone: "0423 456 234", jobtitle: "Site Supervisor", company: "National Petroleum Co", lead_status: "Qualified", lead_source: "Inbound", follow_up_count: 2 },
  { firstname: "Marcus", lastname: "Cox", email: "m.cox@titanheavy.test-example.com", phone: "0434 567 345", jobtitle: "Hire Coordinator", company: "Titan Heavy Equipment", lead_status: "1st Follow Up", lead_source: "Event", follow_up_count: 1 },
  { firstname: "Diana", lastname: "Howard", email: "d.howard@harbourbridge.test-example.com", phone: "0445 678 456", jobtitle: "Contract Manager", company: "Harbour Bridge Maintenance", lead_status: "Contacted", lead_source: "Shopify", follow_up_count: 1 },
  { firstname: "Kyle", lastname: "Ward", email: "k.ward@westmining.test-example.com", phone: "0456 789 567", jobtitle: "Safety Advisor", company: "Western Mining Services", lead_status: "Qualified", lead_source: "Inbound", follow_up_count: 3 },
  { firstname: "Brittany", lastname: "Torres", email: "b.torres@coastalports.test-example.com", phone: "0467 890 678", jobtitle: "Operations Coordinator", company: "Coastal Ports Authority", lead_status: "New Lead", lead_source: "Event", follow_up_count: 0 },
  { firstname: "Cameron", lastname: "Peterson", email: "c.peterson@unityaged.test-example.com", phone: "0478 901 789", jobtitle: "Compliance Officer", company: "Unity Aged Care", lead_status: "Contacted", lead_source: "Referral", follow_up_count: 1 },
  { firstname: "Amber", lastname: "Gray", email: "a.gray@horizonsolar.test-example.com", phone: "0489 012 890", jobtitle: "Project Coordinator", company: "Horizon Solar Installations", lead_status: "2nd Follow Up", lead_source: "Inbound", follow_up_count: 2 },
  { firstname: "Tyler", lastname: "Ramirez", email: "t.ramirez@centralbizpark.test-example.com", phone: "0490 123 901", jobtitle: "Building Manager", company: "Central Business Park", lead_status: "Disqualified", lead_source: "Outbound", follow_up_count: 4, disqualified_reason: "Cancelled" },
  { firstname: "Miranda", lastname: "James", email: "m.james@granitequarry.test-example.com", phone: "0401 234 012", jobtitle: "WHS Officer", company: "Granite Quarries Australia", lead_status: "Contacted", lead_source: "Event", follow_up_count: 1 },
  { firstname: "Jordan", lastname: "Watson", email: "j.watson@aquatreat.test-example.com", phone: "0412 345 234", jobtitle: "Operations Supervisor", company: "Aqua Treatment Solutions", lead_status: "Qualified", lead_source: "Inbound", follow_up_count: 2 },
  { firstname: "Katelyn", lastname: "Brooks", email: "k.brooks@premierlog.test-example.com", phone: "0423 456 345", jobtitle: "Safety Manager", company: "Premier Logistics Pty Ltd", lead_status: "1st Follow Up", lead_source: "Shopify", follow_up_count: 1 },
  { firstname: "Austin", lastname: "Kelly", email: "a.kelly@techpark.test-example.com", phone: "0434 567 456", jobtitle: "Maintenance Supervisor", company: "TechPark Facilities", lead_status: "Contacted", lead_source: "Referral", follow_up_count: 1 },
  { firstname: "Courtney", lastname: "Sanders", email: "c.sanders@riverside.test-example.com", phone: "0445 678 567", jobtitle: "Warehouse Supervisor", company: "Riverside Warehouse Group", lead_status: "New Lead", lead_source: "Inbound", follow_up_count: 0 },
  { firstname: "Blake", lastname: "Price", email: "b.price@alpineeng.test-example.com", phone: "0456 789 678", jobtitle: "Project Engineer", company: "Alpine Engineering", lead_status: "Qualified", lead_source: "Event", follow_up_count: 2 },
  { firstname: "Kristen", lastname: "Bennett", email: "k.bennett@harborfreight.test-example.com", phone: "0467 890 789", jobtitle: "Logistics Coordinator", company: "Harbor Freight Services", lead_status: "Contacted", lead_source: "Inbound", follow_up_count: 1 },
  { firstname: "Trevor", lastname: "Wood", email: "t.wood@summitelec.test-example.com", phone: "0478 901 890", jobtitle: "Site Supervisor", company: "Summit Electrical Contractors", lead_status: "3rd Follow Up", lead_source: "Outbound", follow_up_count: 3 },
  { firstname: "Chelsea", lastname: "Barnes", email: "c.barnes@indpaint.test-example.com", phone: "0489 012 901", jobtitle: "Quality Manager", company: "Industrial Paint Co", lead_status: "Contacted", lead_source: "Shopify", follow_up_count: 1 },
  { firstname: "Cody", lastname: "Ross", email: "c.ross@crossroads.test-example.com", phone: "0490 123 012", jobtitle: "Warehouse Manager", company: "CrossRoads Distribution", lead_status: "Qualified", lead_source: "Inbound", follow_up_count: 3 },
  { firstname: "Alexis", lastname: "Henderson", email: "a.henderson@emeraldfood.test-example.com", phone: "0401 234 123", jobtitle: "Safety Coordinator", company: "Emerald Food Processing", lead_status: "2nd Follow Up", lead_source: "Event", follow_up_count: 2 },
];

// Sales Pipeline deals
const salesDeals = [
  { dealname: "PPE & Safety Gear Package - Apex Construction", company: "Apex Construction Group", amount: 12450, dealstage: "Quote Sent", quote_number: "Q24187", quote_sent_date: "2026-01-15", closedate: "2026-02-10", deal_source: "Qualified Lead", customer_type: "New Customer" },
  { dealname: "Hospital Ward Safety Equipment Upgrade", company: "Metro Health Services", amount: 34200, dealstage: "Engaged", quote_number: "Q24201", quote_sent_date: "2025-12-18", closedate: "2026-02-28", deal_source: "Qualified Lead", customer_type: "Existing Customer" },
  { dealname: "Factory Floor Safety Supplies", company: "SafeBuild Industries", amount: 8750, dealstage: "New Enquiry", deal_source: "Inbound Direct", customer_type: "New Customer" },
  { dealname: "Mining Site PPE Annual Contract", company: "Coastal Mining Co", amount: 67800, dealstage: "Verbal Commit", quote_number: "Q24145", quote_sent_date: "2025-11-20", closedate: "2026-01-31", deal_source: "Existing Customer", customer_type: "Existing Customer" },
  { dealname: "Warehouse Safety Equipment", company: "Premier Logistics Pty Ltd", amount: 15600, dealstage: "Quote Sent", quote_number: "Q24203", quote_sent_date: "2026-01-18", closedate: "2026-02-15", deal_source: "Qualified Lead", customer_type: "New Customer" },
  { dealname: "Office Building First Aid & Safety", company: "TechPark Facilities", amount: 22400, dealstage: "PO Received", quote_number: "Q24156", quote_sent_date: "2025-12-05", closedate: "2026-01-20", deal_source: "Qualified Lead", customer_type: "Existing Customer", odoo_sales_order_id: "SO-7823" },
  { dealname: "Rail Maintenance Crew Safety Gear", company: "Northern Rail Infrastructure", amount: 41200, dealstage: "Engaged", quote_number: "Q24189", quote_sent_date: "2026-01-10", closedate: "2026-03-15", deal_source: "Referral", customer_type: "New Customer" },
  { dealname: "Farm Safety Equipment Package", company: "GreenField Agriculture", amount: 4580, dealstage: "Closed Lost", quote_number: "Q24167", quote_sent_date: "2025-12-01", closedate: "2026-01-15", deal_source: "Inbound Direct", customer_type: "New Customer", lost_reason: "Price", competitor: "Blackwoods" },
  { dealname: "Council Works Safety Supply", company: "City Council Works Dept", amount: 28900, dealstage: "Quote Sent", quote_number: "Q24198", quote_sent_date: "2026-01-12", closedate: "2026-02-20", deal_source: "Qualified Lead", customer_type: "Existing Customer" },
  { dealname: "Welding & Metal Work PPE", company: "Pacific Steel Fabrication", amount: 19200, dealstage: "Engaged", quote_number: "Q24175", quote_sent_date: "2025-12-22", closedate: "2026-02-10", deal_source: "Qualified Lead", customer_type: "Existing Customer" },
  { dealname: "Forklift Operator Safety Kit", company: "Riverside Warehouse Group", amount: 7200, dealstage: "New Enquiry", deal_source: "Inbound Direct", customer_type: "New Customer" },
  { dealname: "Engineering Site Safety Equipment", company: "Alpine Engineering", amount: 31500, dealstage: "Closed Won", quote_number: "Q24152", quote_sent_date: "2025-11-28", closedate: "2026-01-10", deal_source: "Qualified Lead", customer_type: "New Customer", odoo_sales_order_id: "SO-7892" },
  { dealname: "Chemical Handling PPE & Equipment", company: "Quantum Chemical Solutions", amount: 45600, dealstage: "PO Received", quote_number: "Q24183", quote_sent_date: "2025-12-15", closedate: "2026-01-25", deal_source: "Existing Customer", customer_type: "Existing Customer", odoo_sales_order_id: "SO-7856" },
  { dealname: "Driver Safety & First Aid Kits", company: "Harbor Freight Services", amount: 11200, dealstage: "Quote Sent", quote_number: "Q24205", quote_sent_date: "2026-01-20", closedate: "2026-02-25", deal_source: "Qualified Lead", customer_type: "New Customer" },
  { dealname: "Electrical Work PPE Package", company: "Summit Electrical Contractors", amount: 9800, dealstage: "Closed Lost", quote_number: "Q24169", quote_sent_date: "2025-12-03", closedate: "2026-01-18", deal_source: "Inbound Direct", customer_type: "New Customer", lost_reason: "Timing", competitor: "Total Tools" },
  { dealname: "Multi-Site Hospital Safety Supplies", company: "Victoria Hospital Network", amount: 89200, dealstage: "Verbal Commit", quote_number: "Q24179", quote_sent_date: "2026-01-05", closedate: "2026-02-15", deal_source: "Qualified Lead", customer_type: "Existing Customer" },
  { dealname: "Paint Shop Respiratory & PPE", company: "Industrial Paint Co", amount: 12800, dealstage: "Quote Sent", quote_number: "Q24195", quote_sent_date: "2026-01-08", closedate: "2026-02-12", deal_source: "Qualified Lead", customer_type: "New Customer" },
  { dealname: "Distribution Center Safety Package", company: "CrossRoads Distribution", amount: 24600, dealstage: "Engaged", quote_number: "Q24191", quote_sent_date: "2026-01-14", closedate: "2026-03-01", deal_source: "Referral", customer_type: "Existing Customer" },
  { dealname: "Power Plant Safety Equipment", company: "Southern Power Generation", amount: 52400, dealstage: "Quote Sent", quote_number: "Q24208", quote_sent_date: "2026-01-22", closedate: "2026-03-10", deal_source: "Qualified Lead", customer_type: "New Customer" },
  { dealname: "Water Treatment Facility PPE", company: "Metro Water Authority", amount: 38900, dealstage: "PO Received", quote_number: "Q24173", quote_sent_date: "2025-12-20", closedate: "2026-01-28", deal_source: "Existing Customer", customer_type: "Existing Customer", odoo_sales_order_id: "SO-7834" },
  { dealname: "Machine Shop Safety Supplies", company: "Precision Manufacturing Ltd", amount: 13400, dealstage: "New Enquiry", deal_source: "Inbound Direct", customer_type: "New Customer" },
  { dealname: "Airport Ground Crew Safety Gear", company: "BlueSky Aviation Services", amount: 36700, dealstage: "Engaged", quote_number: "Q24185", quote_sent_date: "2026-01-06", closedate: "2026-02-22", deal_source: "Qualified Lead", customer_type: "New Customer" },
  { dealname: "Refinery Safety Equipment Annual Supply", company: "National Petroleum Co", amount: 95600, dealstage: "Verbal Commit", quote_number: "Q24161", quote_sent_date: "2025-12-10", closedate: "2026-02-05", deal_source: "Existing Customer", customer_type: "Existing Customer" },
  { dealname: "Equipment Operator Safety Package", company: "Titan Heavy Equipment", amount: 18400, dealstage: "Quote Sent", quote_number: "Q24199", quote_sent_date: "2026-01-11", closedate: "2026-02-18", deal_source: "Qualified Lead", customer_type: "New Customer" },
  { dealname: "Bridge Maintenance Crew PPE", company: "Harbour Bridge Maintenance", amount: 48200, dealstage: "Closed Won", quote_number: "Q24158", quote_sent_date: "2025-12-08", closedate: "2026-01-22", deal_source: "Qualified Lead", customer_type: "New Customer", odoo_sales_order_id: "SO-7845" },
  { dealname: "Mining Support Services Safety", company: "Western Mining Services", amount: 27800, dealstage: "Engaged", quote_number: "Q24193", quote_sent_date: "2026-01-16", closedate: "2026-03-05", deal_source: "Referral", customer_type: "Existing Customer" },
  { dealname: "Port Operations Safety Equipment", company: "Coastal Ports Authority", amount: 61200, dealstage: "Quote Sent", quote_number: "Q24206", quote_sent_date: "2026-01-21", closedate: "2026-03-15", deal_source: "Qualified Lead", customer_type: "New Customer" },
  { dealname: "Aged Care Facility Safety Supplies", company: "Unity Aged Care", amount: 16800, dealstage: "PO Received", quote_number: "Q24181", quote_sent_date: "2026-01-03", closedate: "2026-01-30", deal_source: "Qualified Lead", customer_type: "Existing Customer", odoo_sales_order_id: "SO-7867" },
  { dealname: "Solar Installation Safety Gear", company: "Horizon Solar Installations", amount: 19400, dealstage: "Engaged", quote_number: "Q24187", quote_sent_date: "2026-01-09", closedate: "2026-02-20", deal_source: "Qualified Lead", customer_type: "New Customer" },
  { dealname: "Treatment Plant Operator PPE", company: "Aqua Treatment Solutions", amount: 21600, dealstage: "Closed Won", quote_number: "Q24165", quote_sent_date: "2025-12-12", closedate: "2026-01-19", deal_source: "Existing Customer", customer_type: "Existing Customer", odoo_sales_order_id: "SO-7881" },
];

// Tender Pipeline deals
const tenderDeals = [
  { dealname: "Council Infrastructure Works Safety Supply Panel", company: "City Council Works Dept", amount: 450000, dealstage: "Submitted", tender_reference: "T-GOV-2024-089", tender_close_date: "2026-02-28", tender_portal: "AusTender", go_no_go_decision: "Go", tender_type: "Open", contract_value_annual: 450000, contract_term: "3 Years", deal_source: "Inbound Direct" },
  { dealname: "State Hospital Network PPE Standing Offer", company: "Victoria Hospital Network", amount: 680000, dealstage: "Shortlisted", tender_reference: "T-HEALTH-2024-112", tender_close_date: "2026-03-15", tender_portal: "TendersNSW", go_no_go_decision: "Go", tender_type: "Panel", contract_value_annual: 680000, contract_term: "3+1+1", deal_source: "Qualified Lead" },
  { dealname: "Rail Network Safety Equipment Panel", company: "Northern Rail Infrastructure", amount: 520000, dealstage: "Preparing Response", tender_reference: "T-RAIL-2025-034", tender_close_date: "2026-02-15", tender_portal: "VendorPanel", go_no_go_decision: "Go", tender_type: "Standing Offer", contract_value_annual: 520000, contract_term: "2 Years", deal_source: "Inbound Direct" },
  { dealname: "Power Generation Facilities Safety Supply", company: "Southern Power Generation", amount: 780000, dealstage: "Tender Identified", tender_reference: "T-ENERGY-2025-067", tender_close_date: "2026-03-30", tender_portal: "AusTender", go_no_go_decision: "Pending", tender_type: "Open", contract_value_annual: 780000, contract_term: "3 Years", deal_source: "Inbound Direct" },
  { dealname: "National Petroleum Safety Equipment Contract", company: "National Petroleum Co", amount: 1200000, dealstage: "Awarded", tender_reference: "T-OG-2024-095", tender_close_date: "2026-01-31", tender_portal: "Direct", go_no_go_decision: "Go", tender_type: "Selective", contract_value_annual: 1200000, contract_term: "3+1+1", deal_source: "Existing Customer" },
  { dealname: "Water Authority Safety Supplies Panel", company: "Metro Water Authority", amount: 580000, dealstage: "Contract Signed", tender_reference: "T-WATER-2024-103", tender_close_date: "2026-01-15", tender_portal: "TendersNSW", go_no_go_decision: "Go", tender_type: "Panel", contract_value_annual: 580000, contract_term: "2 Years", deal_source: "Existing Customer" },
  { dealname: "Port Operations Safety Equipment Panel", company: "Coastal Ports Authority", amount: 720000, dealstage: "Submitted", tender_reference: "T-PORT-2025-018", tender_close_date: "2026-02-20", tender_portal: "AusTender", go_no_go_decision: "Go", tender_type: "Standing Offer", contract_value_annual: 720000, contract_term: "3 Years", deal_source: "Qualified Lead" },
  { dealname: "Bridge Infrastructure Safety Supply", company: "Harbour Bridge Maintenance", amount: 490000, dealstage: "Shortlisted", tender_reference: "T-INFRA-2024-128", tender_close_date: "2026-03-05", tender_portal: "TendersNSW", go_no_go_decision: "Go", tender_type: "Selective", contract_value_annual: 490000, contract_term: "3 Years", deal_source: "Qualified Lead" },
  { dealname: "Mining Operations Safety Panel", company: "Coastal Mining Co", amount: 850000, dealstage: "Closed - Not Awarded", tender_reference: "T-MINE-2024-091", tender_close_date: "2026-01-10", tender_portal: "VendorPanel", go_no_go_decision: "Go", tender_type: "Panel", contract_value_annual: 850000, contract_term: "3+1+1", deal_source: "Existing Customer", competitor: "SafetyQuip", debrief_notes: "Competitor had existing relationship with procurement team and offered lower pricing on volume items." },
  { dealname: "Manufacturing Sector Safety Equipment", company: "SafeBuild Industries", amount: 380000, dealstage: "Preparing Response", tender_reference: "T-MFG-2025-042", tender_close_date: "2026-02-25", tender_portal: "Direct", go_no_go_decision: "Go", tender_type: "Open", contract_value_annual: 380000, contract_term: "2 Years", deal_source: "Referral" },
];

// Stage name to internal ID mapping (will be populated from API)
let salesPipelineId = null;
let salesStageMap = {};
let tenderPipelineId = null;
let tenderStageIdMap = {};  // Maps stage label to stage ID

async function getPipelineStages(accessToken) {
  console.log('\n📋 Fetching pipeline stages...');

  const result = await apiRequest(accessToken, '/crm/v3/pipelines/deals');
  if (!result.ok) {
    console.log('  ✗ Failed to get pipelines:', result.error);
    return false;
  }

  for (const pipeline of result.data.results) {
    console.log(`  Found pipeline: ${pipeline.label}`);

    if (pipeline.label === 'Sales Pipeline') {
      salesPipelineId = pipeline.id;
      for (const stage of pipeline.stages) {
        salesStageMap[stage.label] = stage.id;
        console.log(`    - ${stage.label}: ${stage.id}`);
      }
    } else if (pipeline.label === 'Tender Pipeline') {
      tenderPipelineId = pipeline.id;
      for (const stage of pipeline.stages) {
        tenderStageIdMap[stage.label] = stage.id;
        console.log(`    - ${stage.label}: ${stage.id}`);
      }
    }
  }

  return salesPipelineId && tenderPipelineId;
}

async function main() {
  const accessToken = process.env.HUBSPOT_ACCESS_TOKEN;
  if (!accessToken) {
    console.error('Error: HUBSPOT_ACCESS_TOKEN environment variable is required');
    process.exit(1);
  }

  console.log('============================================================');
  console.log('eSafety Supplies - Test Data Creation');
  console.log('============================================================');
  console.log(`Companies: ${companies.length}`);
  console.log(`Contacts: ${contacts.length}`);
  console.log(`Sales Deals: ${salesDeals.length}`);
  console.log(`Tender Deals: ${tenderDeals.length}`);
  console.log('============================================================');

  // Get pipeline stages first
  const pipelinesReady = await getPipelineStages(accessToken);
  if (!pipelinesReady) {
    console.error('\n✗ Could not find Sales Pipeline and Tender Pipeline. Please deploy the portal config first.');
    process.exit(1);
  }

  const companyIdMap = {}; // Map company name to HubSpot ID
  const contactIdMap = {}; // Map email to HubSpot ID

  // 1. Create Companies
  console.log('\n🏢 Creating Companies...');
  let companyCount = 0;
  for (const company of companies) {
    // Map industry to HubSpot internal value
    const hubspotIndustry = industryMap[company.industry] || company.industry;

    const result = await apiRequest(accessToken, '/crm/v3/objects/companies', 'POST', {
      properties: {
        name: company.name,
        domain: company.domain,
        industry: hubspotIndustry,
        annualrevenue: company.annualrevenue.toString(),
      }
    });

    if (result.ok) {
      companyCount++;
      companyIdMap[company.name] = result.data.id;
      console.log(`  ✓ ${company.name}`);
    } else if (result.error?.includes('already exists')) {
      // Search for existing company
      const searchResult = await apiRequest(accessToken, '/crm/v3/objects/companies/search', 'POST', {
        filterGroups: [{ filters: [{ propertyName: 'name', operator: 'EQ', value: company.name }] }]
      });
      if (searchResult.ok && searchResult.data.results?.length > 0) {
        companyIdMap[company.name] = searchResult.data.results[0].id;
        console.log(`  ~ ${company.name} (exists)`);
      }
    } else {
      console.log(`  ✗ ${company.name}: ${result.error}`);
    }
    await delay();
  }
  console.log(`  Created ${companyCount} companies`);

  // 2. Create Contacts
  console.log('\n👤 Creating Contacts...');
  let contactCount = 0;
  for (const contact of contacts) {
    // Map lead_source to HubSpot internal value
    const hubspotLeadSource = leadSourceMap[contact.lead_source] || contact.lead_source.toLowerCase();

    const properties = {
      firstname: contact.firstname,
      lastname: contact.lastname,
      email: contact.email,
      phone: contact.phone,
      jobtitle: contact.jobtitle,
      company: contact.company,
      // Note: lead_status removed - not a valid contact property
      lead_source: hubspotLeadSource,
      follow_up_count: contact.follow_up_count.toString(),
    };

    if (contact.disqualified_reason) {
      // Map disqualified_reason to HubSpot internal value
      properties.disqualified_reason = disqualifiedReasonMap[contact.disqualified_reason] || contact.disqualified_reason.toLowerCase().replace(/ /g, '_');
    }

    const result = await apiRequest(accessToken, '/crm/v3/objects/contacts', 'POST', { properties });

    if (result.ok) {
      contactCount++;
      contactIdMap[contact.email] = result.data.id;
      console.log(`  ✓ ${contact.firstname} ${contact.lastname}`);

      // Associate with company
      const companyId = companyIdMap[contact.company];
      if (companyId) {
        await apiRequest(accessToken, `/crm/v4/objects/contacts/${result.data.id}/associations/companies/${companyId}`, 'PUT', [
          { associationCategory: 'HUBSPOT_DEFINED', associationTypeId: 1 }
        ]);
      }
    } else if (result.error?.includes('already exists') || result.error?.includes('contact already exists')) {
      console.log(`  ~ ${contact.firstname} ${contact.lastname} (exists)`);
    } else {
      console.log(`  ✗ ${contact.firstname} ${contact.lastname}: ${result.error}`);
    }
    await delay();
  }
  console.log(`  Created ${contactCount} contacts`);

  // 3. Create Sales Deals
  console.log('\n💰 Creating Sales Deals...');
  let salesCount = 0;
  for (const deal of salesDeals) {
    const stageId = salesStageMap[deal.dealstage];
    if (!stageId) {
      console.log(`  ✗ ${deal.dealname}: Unknown stage "${deal.dealstage}"`);
      continue;
    }

    // Map values to HubSpot internal format
    const hubspotDealSource = dealSourceMap[deal.deal_source] || deal.deal_source.toLowerCase().replace(/ /g, '_');
    const hubspotCustomerType = customerTypeMap[deal.customer_type] || deal.customer_type.toLowerCase().replace(/ /g, '_');

    const properties = {
      dealname: deal.dealname,
      amount: deal.amount.toString(),
      pipeline: salesPipelineId,
      dealstage: stageId,
      deal_source: hubspotDealSource,
      customer_type: hubspotCustomerType,
    };

    if (deal.quote_number) properties.quote_number = deal.quote_number;
    if (deal.quote_sent_date) properties.quote_sent_date = deal.quote_sent_date;
    if (deal.closedate) properties.closedate = deal.closedate;
    if (deal.lost_reason) properties.lost_reason = lostReasonMap[deal.lost_reason] || deal.lost_reason.toLowerCase();
    if (deal.competitor) properties.competitor = competitorMap[deal.competitor] || deal.competitor.toLowerCase().replace(/ /g, '_');
    if (deal.odoo_sales_order_id) properties.odoo_sales_order_id = deal.odoo_sales_order_id;

    const result = await apiRequest(accessToken, '/crm/v3/objects/deals', 'POST', { properties });

    if (result.ok) {
      salesCount++;
      console.log(`  ✓ ${deal.dealname}`);

      // Associate with company
      const companyId = companyIdMap[deal.company];
      if (companyId) {
        await apiRequest(accessToken, `/crm/v4/objects/deals/${result.data.id}/associations/companies/${companyId}`, 'PUT', [
          { associationCategory: 'HUBSPOT_DEFINED', associationTypeId: 5 }
        ]);
      }
    } else {
      console.log(`  ✗ ${deal.dealname}: ${result.error}`);
    }
    await delay();
  }
  console.log(`  Created ${salesCount} sales deals`);

  // 4. Create Tender Deals
  console.log('\n📋 Creating Tender Deals...');
  let tenderCount = 0;
  for (const deal of tenderDeals) {
    // Fix stage name if needed (e.g., "Closed - Not Awarded" -> "Not Awarded")
    const stageName = tenderStageNameMap[deal.dealstage] || deal.dealstage;
    const stageId = tenderStageIdMap[stageName];
    if (!stageId) {
      console.log(`  ✗ ${deal.dealname}: Unknown stage "${deal.dealstage}" (mapped to "${stageName}")`);
      continue;
    }

    // Map values to HubSpot internal format
    const hubspotDealSource = dealSourceMap[deal.deal_source] || deal.deal_source.toLowerCase().replace(/ /g, '_');
    const hubspotTenderPortal = tenderPortalMap[deal.tender_portal] || deal.tender_portal.toLowerCase();
    const hubspotGoNoGo = goNoGoMap[deal.go_no_go_decision] || deal.go_no_go_decision.toLowerCase();
    const hubspotTenderType = tenderTypeMap[deal.tender_type] || deal.tender_type.toLowerCase().replace(/ /g, '_');
    const hubspotContractTerm = contractTermMap[deal.contract_term] || deal.contract_term.toLowerCase().replace(/ /g, '_');

    const properties = {
      dealname: deal.dealname,
      amount: deal.amount.toString(),
      pipeline: tenderPipelineId,
      dealstage: stageId,
      deal_source: hubspotDealSource,
      tender_reference: deal.tender_reference,
      tender_close_date: deal.tender_close_date,
      tender_portal: hubspotTenderPortal,
      go_no_go_decision: hubspotGoNoGo,
      tender_type: hubspotTenderType,
      contract_value_annual: deal.contract_value_annual.toString(),
      contract_term: hubspotContractTerm,
    };

    if (deal.competitor) properties.competitor = competitorMap[deal.competitor] || deal.competitor.toLowerCase();
    if (deal.debrief_notes) properties.debrief_notes = deal.debrief_notes;

    const result = await apiRequest(accessToken, '/crm/v3/objects/deals', 'POST', { properties });

    if (result.ok) {
      tenderCount++;
      console.log(`  ✓ ${deal.dealname}`);

      // Associate with company
      const companyId = companyIdMap[deal.company];
      if (companyId) {
        await apiRequest(accessToken, `/crm/v4/objects/deals/${result.data.id}/associations/companies/${companyId}`, 'PUT', [
          { associationCategory: 'HUBSPOT_DEFINED', associationTypeId: 5 }
        ]);
      }
    } else {
      console.log(`  ✗ ${deal.dealname}: ${result.error}`);
    }
    await delay();
  }
  console.log(`  Created ${tenderCount} tender deals`);

  // Summary
  console.log('\n============================================================');
  console.log('SUMMARY');
  console.log('============================================================');
  console.log(`Companies: ${companyCount} created`);
  console.log(`Contacts: ${contactCount} created`);
  console.log(`Sales Deals: ${salesCount} created`);
  console.log(`Tender Deals: ${tenderCount} created`);
  console.log('============================================================');
}

main().catch(console.error);
