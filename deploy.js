#!/usr/bin/env node
/**
 * HubSpot Portal Deployment Script
 *
 * Usage:
 *   HUBSPOT_ACCESS_TOKEN="your-token" node deploy.js portals/simply-seated.js
 *   HUBSPOT_ACCESS_TOKEN="your-token" node deploy.js portals/my-company.js
 *
 * Or with environment file:
 *   source .env && node deploy.js portals/simply-seated.js
 */

import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { deployPortal } from './lib/hubspot-deploy.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ACCESS_TOKEN = process.env.HUBSPOT_ACCESS_TOKEN;

if (!ACCESS_TOKEN) {
  console.error('ERROR: HUBSPOT_ACCESS_TOKEN environment variable not set');
  console.error('');
  console.error('Usage:');
  console.error('  HUBSPOT_ACCESS_TOKEN="your-token" node deploy.js portals/your-portal.js');
  console.error('');
  process.exit(1);
}

const configPath = process.argv[2];
if (!configPath) {
  console.error('ERROR: No portal configuration file specified');
  console.error('');
  console.error('Usage:');
  console.error('  node deploy.js portals/simply-seated.js');
  console.error('  node deploy.js portals/my-company.js');
  console.error('');
  console.error('Available portal configurations:');

  const portalsDir = path.join(__dirname, 'portals');
  if (fs.existsSync(portalsDir)) {
    const files = fs.readdirSync(portalsDir).filter(f => f.endsWith('.js') && !f.startsWith('_'));
    files.forEach(f => console.error(`  - portals/${f}`));
  }
  console.error('');
  process.exit(1);
}

// Load the configuration
let config;
try {
  const fullPath = path.resolve(configPath);
  const module = await import(fullPath);
  config = module.default;
} catch (err) {
  console.error(`ERROR: Could not load configuration from ${configPath}`);
  console.error(err.message);
  process.exit(1);
}

function log(msg) {
  console.log(`[${new Date().toISOString()}] ${msg}`);
}

async function main() {
  console.log('='.repeat(60));
  log(`HubSpot Portal Deployment`);
  console.log('='.repeat(60));
  log(`Portal: ${config.portalName || 'Unknown'}`);
  if (config.portalId) log(`Portal ID: ${config.portalId}`);
  console.log('='.repeat(60));

  const startTime = Date.now();

  try {
    const results = await deployPortal(ACCESS_TOKEN, config, log);

    const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);

    console.log('\n' + '='.repeat(60));
    log('DEPLOYMENT COMPLETE');
    console.log('='.repeat(60));

    console.log(`
Summary:
  Property Groups:   ${results.propertyGroups.created} created, ${results.propertyGroups.existed} existed, ${results.propertyGroups.errors} errors
  Properties:        ${results.properties.created} created, ${results.properties.existed} existed, ${results.properties.errors} errors
  Pipelines:         ${results.pipelines.created} created, ${results.pipelines.existed} existed, ${results.pipelines.errors} errors
  Forms:             ${results.forms.created} created, ${results.forms.existed} existed, ${results.forms.errors} errors
  Workflows:         ${results.workflows.created} created, ${results.workflows.existed} existed, ${results.workflows.errors} errors
  Association Labels: ${results.associationLabels.created} created, ${results.associationLabels.existed} existed, ${results.associationLabels.errors} errors
  Lists:             ${results.lists.created} created, ${results.lists.existed} existed, ${results.lists.errors} errors

  Time: ${elapsed}s
`);

    const totalErrors = Object.values(results).reduce((sum, r) => sum + r.errors, 0);
    if (totalErrors > 0) {
      console.log(`⚠️  ${totalErrors} errors occurred. Review the output above for details.`);
    } else {
      console.log('✓ All items deployed successfully!');
    }

    // Workflow reminder
    if (results.workflows.created > 0) {
      console.log(`
NOTE: Workflows are created with MANUAL enrollment.
Configure triggers and actions in HubSpot UI:
  → Automation → Workflows
`);
    }

  } catch (err) {
    console.error('\n' + '='.repeat(60));
    log('DEPLOYMENT FAILED');
    console.error('='.repeat(60));
    console.error(err);
    process.exit(1);
  }
}

main();
