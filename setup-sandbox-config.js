const https = require('https');

// Sandbox Portal Configuration
// Set your access token via environment variable:
// export HUBSPOT_ACCESS_TOKEN=pat-na2-xxxx-xxxx-xxxx-xxxx
const ACCESS_TOKEN = process.env.HUBSPOT_ACCESS_TOKEN;

if (!ACCESS_TOKEN) {
  console.error('ERROR: HUBSPOT_ACCESS_TOKEN environment variable is required');
  console.error('Usage: HUBSPOT_ACCESS_TOKEN=your-token node setup-sandbox-config.js');
  process.exit(1);
}

// API Helper
function apiRequest(method, path, data = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'api.hubapi.com',
      port: 443,
      path: path,
      method: method,
      headers: {
        'Authorization': `Bearer ${ACCESS_TOKEN}`,
        'Content-Type': 'application/json',
      },
    };

    console.log(`\n${'='.repeat(60)}`);
    console.log(`REQUEST: ${method} ${path}`);
    if (data) console.log(`BODY: ${JSON.stringify(data, null, 2)}`);

    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => (body += chunk));
      res.on('end', () => {
        console.log(`RESPONSE STATUS: ${res.statusCode}`);
        try {
          const parsed = body ? JSON.parse(body) : {};
          if (res.statusCode >= 200 && res.statusCode < 300) {
            console.log(`RESPONSE: ${JSON.stringify(parsed, null, 2).substring(0, 500)}...`);
            resolve(parsed);
          } else {
            console.log(`ERROR RESPONSE: ${JSON.stringify(parsed, null, 2)}`);
            reject({ status: res.statusCode, ...parsed });
          }
        } catch (e) {
          console.log(`RAW RESPONSE: ${body.substring(0, 500)}`);
          reject({ status: res.statusCode, body });
        }
      });
    });

    req.on('error', reject);
    if (data) req.write(JSON.stringify(data));
    req.end();
  });
}

// ============================================================
// PIPELINE CONFIGURATION
// ============================================================

async function setupSalesPipeline() {
  console.log('\n' + '='.repeat(60));
  console.log('SETTING UP SALES PIPELINE');
  console.log('='.repeat(60));

  // First, get existing pipelines
  const pipelines = await apiRequest('GET', '/crm/v3/pipelines/deals');

  // Find or note the default pipeline
  const defaultPipeline = pipelines.results.find(p => p.label === 'Sales Pipeline' || p.label === 'default');

  if (defaultPipeline) {
    console.log(`\nFound existing Sales Pipeline: ${defaultPipeline.id}`);
    console.log('Existing stages:', defaultPipeline.stages.map(s => `${s.label} (${s.id})`).join(', '));

    // Check which stages need to be created
    const requiredStages = [
      { label: 'New Enquiry', displayOrder: 0 },
      { label: 'Quote Sent', displayOrder: 1 },
      { label: 'PO Received', displayOrder: 2 },
      { label: 'Closed Won', displayOrder: 3, metadata: { isClosed: 'true', probability: '1.0' } },
      { label: 'Closed Lost', displayOrder: 4, metadata: { isClosed: 'true', probability: '0.0' } },
    ];

    for (const stage of requiredStages) {
      const existing = defaultPipeline.stages.find(s => s.label === stage.label);
      if (!existing) {
        console.log(`Creating stage: ${stage.label}`);
        try {
          await apiRequest('POST', `/crm/v3/pipelines/deals/${defaultPipeline.id}/stages`, stage);
        } catch (err) {
          console.log(`Stage may already exist or error: ${err.message || JSON.stringify(err)}`);
        }
      } else {
        console.log(`Stage already exists: ${stage.label} (${existing.id})`);
      }
    }
  }

  return pipelines;
}

// ============================================================
// PROPERTY GROUP CONFIGURATION
// ============================================================

async function createPropertyGroup(objectType, groupName, label) {
  console.log(`\nCreating property group: ${groupName} for ${objectType}`);
  try {
    await apiRequest('POST', `/crm/v3/properties/${objectType}/groups`, {
      name: groupName,
      label: label,
      displayOrder: 1,
    });
    console.log(`Created group: ${groupName}`);
  } catch (err) {
    if (err.status === 409 || (err.message && err.message.includes('already exists'))) {
      console.log(`Group already exists: ${groupName}`);
    } else {
      console.log(`Error creating group: ${JSON.stringify(err)}`);
    }
  }
}

async function setupPropertyGroups() {
  console.log('\n' + '='.repeat(60));
  console.log('SETTING UP PROPERTY GROUPS');
  console.log('='.repeat(60));

  // Contact groups
  await createPropertyGroup('contacts', 'integration', 'Integration');

  // Company groups
  await createPropertyGroup('companies', 'integration', 'Integration');
  await createPropertyGroup('companies', 'company_info', 'Company Info');

  // Deal groups
  await createPropertyGroup('deals', 'integration', 'Integration');
  await createPropertyGroup('deals', 'fulfilment', 'Fulfilment');
  await createPropertyGroup('deals', 'deal_info', 'Deal Info');
  await createPropertyGroup('deals', 'sales', 'Sales');

  // Product groups
  await createPropertyGroup('products', 'integration', 'Integration');
  await createPropertyGroup('products', 'inventory', 'Inventory');
  await createPropertyGroup('products', 'product_info', 'Product Info');
  await createPropertyGroup('products', 'pricing', 'Pricing');
}

// ============================================================
// PROPERTY CONFIGURATION
// ============================================================

async function createProperty(objectType, property) {
  console.log(`\nCreating property: ${property.name} for ${objectType}`);
  try {
    await apiRequest('POST', `/crm/v3/properties/${objectType}`, property);
    console.log(`Created: ${property.name}`);
    return true;
  } catch (err) {
    if (err.status === 409 || (err.message && err.message.includes('already exists'))) {
      console.log(`Property already exists: ${property.name}`);
      return true;
    } else {
      console.log(`Error creating property ${property.name}: ${JSON.stringify(err)}`);
      return false;
    }
  }
}

async function setupIntegrationSyncKeys() {
  console.log('\n' + '='.repeat(60));
  console.log('SETTING UP INTEGRATION SYNC KEYS');
  console.log('='.repeat(60));

  // Contact - odoo_contact_id
  await createProperty('contacts', {
    name: 'odoo_contact_id',
    label: 'Odoo Contact ID',
    type: 'string',
    fieldType: 'text',
    groupName: 'integration',
    description: 'Odoo res.partner ID written back after first sync',
  });

  // Company - odoo_company_id
  await createProperty('companies', {
    name: 'odoo_company_id',
    label: 'Odoo Company ID',
    type: 'string',
    fieldType: 'text',
    groupName: 'integration',
    description: 'Odoo res.partner ID written back after first sync',
  });

  // Company - abn
  await createProperty('companies', {
    name: 'abn',
    label: 'ABN',
    type: 'string',
    fieldType: 'text',
    groupName: 'company_info',
    description: 'Australian Business Number — primary matching key for company sync',
  });

  // Deal - odoo_sales_order_id
  await createProperty('deals', {
    name: 'odoo_sales_order_id',
    label: 'Odoo Sales Order ID',
    type: 'string',
    fieldType: 'text',
    groupName: 'integration',
    description: 'Odoo sale.order name reference (e.g. SO00123)',
  });
}

async function setupProductInventoryProperties() {
  console.log('\n' + '='.repeat(60));
  console.log('SETTING UP PRODUCT INVENTORY PROPERTIES (F02)');
  console.log('='.repeat(60));

  // stock_quantity
  await createProperty('products', {
    name: 'stock_quantity',
    label: 'Stock Quantity',
    type: 'number',
    fieldType: 'number',
    groupName: 'inventory',
    description: 'Current available stock from Odoo (summed across locations)',
  });

  // reserved_quantity
  await createProperty('products', {
    name: 'reserved_quantity',
    label: 'Reserved Qty',
    type: 'number',
    fieldType: 'number',
    groupName: 'inventory',
    description: 'Reserved stock quantity',
  });

  // stock_last_updated
  await createProperty('products', {
    name: 'stock_last_updated',
    label: 'Stock Last Updated',
    type: 'date',
    fieldType: 'date',
    groupName: 'inventory',
    description: 'Timestamp of last inventory sync from Odoo',
  });

  // warehouse_location
  await createProperty('products', {
    name: 'warehouse_location',
    label: 'Warehouse',
    type: 'string',
    fieldType: 'text',
    groupName: 'inventory',
    description: 'Primary warehouse location name',
  });
}

async function setupProductCatalogueProperties() {
  console.log('\n' + '='.repeat(60));
  console.log('SETTING UP PRODUCT CATALOGUE PROPERTIES (F01)');
  console.log('='.repeat(60));

  // active (dropdown)
  await createProperty('products', {
    name: 'active',
    label: 'Active',
    type: 'enumeration',
    fieldType: 'select',
    groupName: 'product_info',
    description: 'Whether product is active in Odoo',
    options: [
      { label: 'Yes', value: 'yes', displayOrder: 0 },
      { label: 'No', value: 'no', displayOrder: 1 },
    ],
  });

  // unit_of_measure
  await createProperty('products', {
    name: 'unit_of_measure',
    label: 'Unit of Measure',
    type: 'string',
    fieldType: 'text',
    groupName: 'product_info',
    description: 'UoM from Odoo (e.g. Units, kg, m)',
  });

  // external_product_id
  await createProperty('products', {
    name: 'external_product_id',
    label: 'Odoo Product ID',
    type: 'string',
    fieldType: 'text',
    groupName: 'integration',
    description: 'Odoo product.product ID for upsert matching',
  });

  // odoo_template_id
  await createProperty('products', {
    name: 'odoo_template_id',
    label: 'Odoo Template ID',
    type: 'string',
    fieldType: 'text',
    groupName: 'integration',
    description: 'Odoo product.template ID for variant grouping',
  });
}

async function setupProductPricingProperties() {
  console.log('\n' + '='.repeat(60));
  console.log('SETTING UP PRODUCT PRICING PROPERTIES (F04)');
  console.log('='.repeat(60));

  // pricelist_price
  await createProperty('products', {
    name: 'pricelist_price',
    label: 'Pricelist Price',
    type: 'number',
    fieldType: 'number',
    groupName: 'pricing',
    description: 'Customer-specific pricing if tiered pricing needed',
  });
}

async function setupDealFulfilmentProperties() {
  console.log('\n' + '='.repeat(60));
  console.log('SETTING UP DEAL FULFILMENT PROPERTIES (F03)');
  console.log('='.repeat(60));

  // tracking_number
  await createProperty('deals', {
    name: 'tracking_number',
    label: 'Tracking Number',
    type: 'string',
    fieldType: 'text',
    groupName: 'fulfilment',
    description: 'Delivery tracking number from Odoo stock.picking',
  });

  // delivery_date
  await createProperty('deals', {
    name: 'delivery_date',
    label: 'Expected Delivery Date',
    type: 'date',
    fieldType: 'date',
    groupName: 'fulfilment',
    description: 'Expected delivery date from Odoo stock.picking',
  });

  // fulfilment_status (dropdown)
  await createProperty('deals', {
    name: 'fulfilment_status',
    label: 'Fulfilment Status',
    type: 'enumeration',
    fieldType: 'select',
    groupName: 'fulfilment',
    description: 'Maps from Odoo stock.picking.state',
    options: [
      { label: 'Pending', value: 'pending', displayOrder: 0 },
      { label: 'Waiting', value: 'waiting', displayOrder: 1 },
      { label: 'Confirmed', value: 'confirmed', displayOrder: 2 },
      { label: 'Ready', value: 'ready', displayOrder: 3 },
      { label: 'Delivered', value: 'delivered', displayOrder: 4 },
      { label: 'Cancelled', value: 'cancelled', displayOrder: 5 },
    ],
  });

  // special_instructions
  await createProperty('deals', {
    name: 'special_instructions',
    label: 'Special Instructions',
    type: 'string',
    fieldType: 'textarea',
    groupName: 'deal_info',
    description: 'Notes passed to Odoo sale.order on SO creation',
  });
}

async function setupDealSalesProperties() {
  console.log('\n' + '='.repeat(60));
  console.log('SETTING UP DEAL SALES PROPERTIES');
  console.log('='.repeat(60));

  // quote_number
  await createProperty('deals', {
    name: 'quote_number',
    label: 'Quote Number',
    type: 'string',
    fieldType: 'text',
    groupName: 'deal_info',
    description: 'Internal quote reference e.g. Q21023',
  });

  // quote_sent_date
  await createProperty('deals', {
    name: 'quote_sent_date',
    label: 'Quote Sent Date',
    type: 'date',
    fieldType: 'date',
    groupName: 'deal_info',
    description: 'When quote was sent to customer',
  });

  // expected_close_date
  await createProperty('deals', {
    name: 'expected_close_date',
    label: 'Expected Close Date',
    type: 'date',
    fieldType: 'date',
    groupName: 'deal_info',
    description: 'Customer\'s decision date',
  });

  // deal_source (dropdown)
  await createProperty('deals', {
    name: 'deal_source',
    label: 'Deal Source',
    type: 'enumeration',
    fieldType: 'select',
    groupName: 'deal_info',
    description: 'Origin of the deal',
    options: [
      { label: 'Qualified Lead', value: 'qualified_lead', displayOrder: 0 },
      { label: 'Existing Customer', value: 'existing_customer', displayOrder: 1 },
      { label: 'Referral', value: 'referral', displayOrder: 2 },
      { label: 'Inbound', value: 'inbound', displayOrder: 3 },
      { label: 'Direct', value: 'direct', displayOrder: 4 },
    ],
  });

  // customer_type (dropdown)
  await createProperty('deals', {
    name: 'customer_type',
    label: 'Customer Type',
    type: 'enumeration',
    fieldType: 'select',
    groupName: 'deal_info',
    description: 'Customer classification',
    options: [
      { label: 'New', value: 'new', displayOrder: 0 },
      { label: 'Existing', value: 'existing', displayOrder: 1 },
      { label: 'Reactivation', value: 'reactivation', displayOrder: 2 },
    ],
  });
}

// ============================================================
// MAIN EXECUTION
// ============================================================

async function main() {
  console.log('='.repeat(60));
  console.log('HUBSPOT SANDBOX CONFIGURATION SETUP');
  console.log('='.repeat(60));
  console.log('Access Token:', ACCESS_TOKEN.substring(0, 20) + '...');
  console.log('Started:', new Date().toISOString());

  try {
    // 1. Setup Pipelines
    await setupSalesPipeline();

    // 2. Setup Property Groups
    await setupPropertyGroups();

    // 3. Setup Integration Sync Keys
    await setupIntegrationSyncKeys();

    // 4. Setup Product Properties
    await setupProductInventoryProperties();
    await setupProductCatalogueProperties();
    await setupProductPricingProperties();

    // 5. Setup Deal Properties
    await setupDealFulfilmentProperties();
    await setupDealSalesProperties();

    console.log('\n' + '='.repeat(60));
    console.log('CONFIGURATION COMPLETE');
    console.log('='.repeat(60));

    // Summary
    console.log('\nSUMMARY:');
    console.log('- Sales Pipeline stages configured');
    console.log('- Integration Sync Keys: odoo_contact_id, odoo_company_id, abn, odoo_sales_order_id');
    console.log('- Product Inventory: stock_quantity, reserved_quantity, stock_last_updated, warehouse_location');
    console.log('- Product Catalogue: active, unit_of_measure, external_product_id, odoo_template_id');
    console.log('- Product Pricing: pricelist_price');
    console.log('- Deal Fulfilment: tracking_number, delivery_date, fulfilment_status, special_instructions');
    console.log('- Deal Sales: quote_number, quote_sent_date, expected_close_date, deal_source, customer_type');

  } catch (error) {
    console.error('Setup failed:', error);
  }
}

main();
