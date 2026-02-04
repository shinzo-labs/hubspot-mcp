/**
 * HubSpot Deployment Library
 *
 * A reusable library for deploying HubSpot CRM configurations including:
 * - Property Groups
 * - Custom Properties
 * - Pipelines (Deals & Tickets)
 * - Forms
 * - Workflows
 * - Association Labels
 *
 * LEARNINGS & API NOTES:
 * ======================
 *
 * PROPERTIES:
 * - Endpoint: POST /crm/v3/properties/{objectType}
 * - Boolean properties MUST use type: "enumeration" with fieldType: "booleancheckbox"
 *   and include options array with true/false values:
 *   options: [
 *     { label: "Yes", value: "true", hidden: false, displayOrder: 0 },
 *     { label: "No", value: "false", hidden: false, displayOrder: 1 },
 *   ]
 * - Using type: "bool" will FAIL
 *
 * PIPELINES:
 * - Deals: Stages require metadata.probability (0.0 to 1.0)
 * - Tickets: Stages require metadata.ticketState ("OPEN" or "CLOSED")
 * - Endpoint: POST /crm/v3/pipelines/{objectType}
 *
 * FORMS:
 * - Use Legacy Forms API v2: POST /forms/v2/forms
 * - Marketing Forms API v3 has issues with "createdAt" errors
 * - Structure: { name, submitText, inlineMessage, formFieldGroups: [{ fields: [...] }] }
 * - One field per formFieldGroup works most reliably
 * - Field types: text, textarea, phonenumber, select, checkbox, date
 *
 * WORKFLOWS:
 * - Endpoint: POST /automation/v4/flows
 * - Required fields: name, isEnabled, objectTypeId, type, flowType
 * - type must be: "PLATFORM_FLOW" or "CONTACT_FLOW"
 * - flowType must be: "WORKFLOW"
 * - enrollmentCriteria.type must be: "MANUAL", "LIST_BASED", or "EVENT_BASED"
 * - Create with MANUAL enrollment, configure triggers in UI
 * - Object Type IDs: contacts="0-1", companies="0-2", deals="0-3", tickets="0-5"
 *
 * ASSOCIATION LABELS:
 * - Endpoint: POST /crm/v4/associations/{fromObjectType}/{toObjectType}/labels
 * - Required: name, label
 *
 * RATE LIMITS:
 * - Add 300-500ms delay between API calls to avoid rate limiting
 * - Batch operations are more efficient when available
 */

const BASE_URL = 'https://api.hubapi.com';

// Object Type IDs for HubSpot
export const OBJECT_TYPE_IDS = {
  contacts: '0-1',
  companies: '0-2',
  deals: '0-3',
  tickets: '0-5',
};

// Boolean options template - REQUIRED for boolean checkbox properties
export const BOOL_OPTIONS = [
  { label: "Yes", value: "true", hidden: false, displayOrder: 0 },
  { label: "No", value: "false", hidden: false, displayOrder: 1 },
];

/**
 * Make an API request to HubSpot
 */
export async function apiRequest(accessToken, endpoint, method = 'GET', body = null) {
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

  const response = await fetch(url, options);
  const text = await response.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    data = text;
  }

  return {
    ok: response.ok,
    status: response.status,
    data,
    error: !response.ok ? (data?.message || data?.errors?.[0]?.message || JSON.stringify(data)) : null
  };
}

/**
 * Create a property group
 */
export async function createPropertyGroup(accessToken, objectType, group) {
  const result = await apiRequest(accessToken, `/crm/v3/properties/${objectType}/groups`, 'POST', group);

  if (result.ok) {
    return { success: true, name: group.name, created: true };
  } else if (result.error?.includes('already exists') || result.status === 409) {
    return { success: true, name: group.name, existed: true };
  } else {
    return { success: false, name: group.name, error: result.error };
  }
}

/**
 * Create a property
 * NOTE: Boolean properties must use type: "enumeration" with BOOL_OPTIONS
 */
export async function createProperty(accessToken, objectType, property) {
  // Auto-fix boolean properties
  if (property.type === 'bool' || property.fieldType === 'booleancheckbox') {
    property = {
      ...property,
      type: 'enumeration',
      fieldType: 'booleancheckbox',
      options: property.options || BOOL_OPTIONS,
    };
  }

  const result = await apiRequest(accessToken, `/crm/v3/properties/${objectType}`, 'POST', property);

  if (result.ok) {
    return { success: true, name: property.name, created: true };
  } else if (result.error?.includes('already exists') || result.status === 409) {
    return { success: true, name: property.name, existed: true };
  } else {
    return { success: false, name: property.name, error: result.error };
  }
}

/**
 * Update a property (e.g., to add options)
 */
export async function updateProperty(accessToken, objectType, propertyName, updates) {
  const result = await apiRequest(
    accessToken,
    `/crm/v3/properties/${objectType}/${propertyName}`,
    'PATCH',
    updates
  );

  if (result.ok) {
    return { success: true, name: propertyName };
  } else {
    return { success: false, name: propertyName, error: result.error };
  }
}

/**
 * Create a pipeline (deals or tickets)
 * NOTE: Deal stages need metadata.probability, ticket stages need metadata.ticketState
 */
export async function createPipeline(accessToken, objectType, pipeline) {
  const result = await apiRequest(accessToken, `/crm/v3/pipelines/${objectType}`, 'POST', pipeline);

  if (result.ok) {
    return { success: true, label: pipeline.label, id: result.data?.id, created: true };
  } else if (result.error?.includes('already exists') || result.status === 409) {
    return { success: true, label: pipeline.label, existed: true };
  } else {
    return { success: false, label: pipeline.label, error: result.error };
  }
}

/**
 * Get all pipelines for an object type
 */
export async function getPipelines(accessToken, objectType) {
  const result = await apiRequest(accessToken, `/crm/v3/pipelines/${objectType}`);
  return result.ok ? result.data?.results || [] : [];
}

/**
 * Create a form using Legacy Forms API v2
 * NOTE: v3 Marketing Forms API has issues, use v2
 */
export async function createForm(accessToken, form) {
  const result = await apiRequest(accessToken, '/forms/v2/forms', 'POST', form);

  if (result.ok) {
    return { success: true, name: form.name, guid: result.data?.guid, created: true };
  } else if (result.error?.includes('already exists') || result.status === 409) {
    return { success: true, name: form.name, existed: true };
  } else {
    return { success: false, name: form.name, error: result.error };
  }
}

/**
 * List all forms
 */
export async function listForms(accessToken) {
  const result = await apiRequest(accessToken, '/forms/v2/forms');
  return result.ok ? result.data || [] : [];
}

/**
 * Create a workflow
 * NOTE: type must be PLATFORM_FLOW or CONTACT_FLOW
 * NOTE: flowType must be WORKFLOW
 * NOTE: enrollmentCriteria.type must be MANUAL, LIST_BASED, or EVENT_BASED
 */
export async function createWorkflow(accessToken, workflow) {
  const flowBody = {
    name: workflow.name,
    isEnabled: workflow.isEnabled || false,
    objectTypeId: workflow.objectTypeId || OBJECT_TYPE_IDS.deals,
    type: 'PLATFORM_FLOW',
    flowType: 'WORKFLOW',
    enrollmentCriteria: {
      type: 'MANUAL',
      shouldReEnroll: false,
    },
  };

  const result = await apiRequest(accessToken, '/automation/v4/flows', 'POST', flowBody);

  if (result.ok) {
    return { success: true, name: workflow.name, id: result.data?.id, created: true };
  } else if (result.error?.includes('already exists') || result.status === 409) {
    return { success: true, name: workflow.name, existed: true };
  } else {
    return { success: false, name: workflow.name, error: result.error };
  }
}

/**
 * List all workflows
 */
export async function listWorkflows(accessToken) {
  const result = await apiRequest(accessToken, '/automation/v4/flows');
  return result.ok ? result.data?.results || [] : [];
}

/**
 * Create an association label
 */
export async function createAssociationLabel(accessToken, fromObjectType, toObjectType, label) {
  const result = await apiRequest(
    accessToken,
    `/crm/v4/associations/${fromObjectType}/${toObjectType}/labels`,
    'POST',
    label
  );

  if (result.ok) {
    return { success: true, name: label.name, created: true };
  } else if (result.error?.includes('already exists') || result.status === 409) {
    return { success: true, name: label.name, existed: true };
  } else {
    return { success: false, name: label.name, error: result.error };
  }
}

/**
 * Create a list
 * NOTE: Lists API uses /crm/v3/lists/
 */
export async function createList(accessToken, list) {
  const result = await apiRequest(accessToken, '/crm/v3/lists/', 'POST', list);

  if (result.ok) {
    return { success: true, name: list.name, id: result.data?.listId, created: true };
  } else if (result.error?.includes('already exists') || result.status === 409) {
    return { success: true, name: list.name, existed: true };
  } else {
    return { success: false, name: list.name, error: result.error };
  }
}

/**
 * List all lists
 */
export async function listLists(accessToken) {
  const result = await apiRequest(accessToken, '/crm/v3/lists/');
  return result.ok ? result.data?.lists || [] : [];
}

/**
 * Helper to create a standard form field (v2 API structure)
 */
export function formField(name, label, fieldType = 'text', required = false, options = null) {
  const field = {
    name,
    label,
    type: options ? 'enumeration' : 'string',
    fieldType,
    required,
  };
  if (options) {
    field.options = options.map((opt, i) => ({
      label: opt.label || opt,
      value: opt.value || opt,
      displayOrder: i,
    }));
  }
  return field;
}

/**
 * Helper to create a form field group (one field per group works best)
 */
export function formFieldGroup(fields) {
  return { fields: Array.isArray(fields) ? fields : [fields] };
}

/**
 * Delay helper for rate limiting
 */
export function delay(ms = 300) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Deploy a full portal configuration
 */
export async function deployPortal(accessToken, config, logger = console.log) {
  const results = {
    propertyGroups: { created: 0, existed: 0, errors: 0 },
    properties: { created: 0, existed: 0, errors: 0 },
    pipelines: { created: 0, existed: 0, errors: 0 },
    forms: { created: 0, existed: 0, errors: 0 },
    workflows: { created: 0, existed: 0, errors: 0 },
    associationLabels: { created: 0, existed: 0, errors: 0 },
    lists: { created: 0, existed: 0, errors: 0 },
  };

  // 1. Property Groups
  if (config.propertyGroups) {
    logger('\n📁 Creating Property Groups...');
    for (const [objectType, groups] of Object.entries(config.propertyGroups)) {
      for (const group of groups) {
        const result = await createPropertyGroup(accessToken, objectType, group);
        if (result.success) {
          if (result.created) results.propertyGroups.created++;
          else results.propertyGroups.existed++;
          logger(`  ✓ ${objectType}/${group.name}`);
        } else {
          results.propertyGroups.errors++;
          logger(`  ✗ ${objectType}/${group.name}: ${result.error}`);
        }
        await delay();
      }
    }
  }

  // 2. Properties
  if (config.properties) {
    logger('\n📋 Creating Properties...');
    for (const [objectType, properties] of Object.entries(config.properties)) {
      logger(`  ${objectType}:`);
      for (const prop of properties) {
        const result = await createProperty(accessToken, objectType, prop);
        if (result.success) {
          if (result.created) results.properties.created++;
          else results.properties.existed++;
          logger(`    ${result.created ? '✓' : '~'} ${prop.name}`);
        } else {
          results.properties.errors++;
          logger(`    ✗ ${prop.name}: ${result.error}`);
        }
        await delay();
      }
    }
  }

  // 3. Pipelines
  if (config.pipelines) {
    logger('\n🔀 Creating Pipelines...');
    for (const [objectType, pipelines] of Object.entries(config.pipelines)) {
      for (const pipeline of pipelines) {
        const result = await createPipeline(accessToken, objectType, pipeline);
        if (result.success) {
          if (result.created) results.pipelines.created++;
          else results.pipelines.existed++;
          logger(`  ${result.created ? '✓' : '~'} ${pipeline.label} (${objectType})`);
        } else {
          results.pipelines.errors++;
          logger(`  ✗ ${pipeline.label}: ${result.error}`);
        }
        await delay();
      }
    }
  }

  // 4. Forms
  if (config.forms) {
    logger('\n📝 Creating Forms...');
    const existingForms = await listForms(accessToken);
    const existingNames = new Set(existingForms.map(f => f.name));

    for (const form of config.forms) {
      if (existingNames.has(form.name)) {
        results.forms.existed++;
        logger(`  ~ ${form.name}`);
        continue;
      }
      const result = await createForm(accessToken, form);
      if (result.success) {
        if (result.created) results.forms.created++;
        else results.forms.existed++;
        logger(`  ${result.created ? '✓' : '~'} ${form.name}`);
      } else {
        results.forms.errors++;
        logger(`  ✗ ${form.name}: ${result.error}`);
      }
      await delay(500);
    }
  }

  // 5. Workflows
  if (config.workflows) {
    logger('\n⚡ Creating Workflows...');
    const existingWorkflows = await listWorkflows(accessToken);
    const existingNames = new Set(existingWorkflows.map(w => w.name));

    for (const workflow of config.workflows) {
      if (existingNames.has(workflow.name)) {
        results.workflows.existed++;
        logger(`  ~ ${workflow.name}`);
        continue;
      }
      const result = await createWorkflow(accessToken, workflow);
      if (result.success) {
        if (result.created) results.workflows.created++;
        else results.workflows.existed++;
        logger(`  ${result.created ? '✓' : '~'} ${workflow.name}`);
      } else {
        results.workflows.errors++;
        logger(`  ✗ ${workflow.name}: ${result.error}`);
      }
      await delay();
    }
  }

  // 6. Association Labels
  if (config.associationLabels) {
    logger('\n🔗 Creating Association Labels...');
    for (const assoc of config.associationLabels) {
      const result = await createAssociationLabel(
        accessToken,
        assoc.fromObjectType,
        assoc.toObjectType,
        { name: assoc.name, label: assoc.label }
      );
      if (result.success) {
        if (result.created) results.associationLabels.created++;
        else results.associationLabels.existed++;
        logger(`  ${result.created ? '✓' : '~'} ${assoc.name}`);
      } else {
        results.associationLabels.errors++;
        logger(`  ✗ ${assoc.name}: ${result.error}`);
      }
      await delay();
    }
  }

  // 7. Lists
  if (config.lists) {
    logger('\n📋 Creating Lists...');
    const existingLists = await listLists(accessToken);
    const existingNames = new Set(existingLists.map(l => l.name));

    for (const list of config.lists) {
      if (existingNames.has(list.name)) {
        results.lists.existed++;
        logger(`  ~ ${list.name}`);
        continue;
      }
      const result = await createList(accessToken, list);
      if (result.success) {
        if (result.created) results.lists.created++;
        else results.lists.existed++;
        logger(`  ${result.created ? '✓' : '~'} ${list.name}`);
      } else {
        results.lists.errors++;
        logger(`  ✗ ${list.name}: ${result.error}`);
      }
      await delay(500);
    }
  }

  // 8. Update Lost Reason Options (if provided)
  if (config.lostReasonOptions) {
    logger('\n🏷️  Updating Lost Reason Options...');
    const result = await updateProperty(accessToken, 'deals', 'hs_closed_lost_reason', {
      options: config.lostReasonOptions.map((opt, i) => ({
        label: opt.label,
        value: opt.value,
        displayOrder: opt.displayOrder || i,
        hidden: false,
      })),
    });
    if (result.success) {
      logger('  ✓ hs_closed_lost_reason options updated');
    } else {
      logger(`  ✗ Failed to update: ${result.error}`);
    }
  }

  return results;
}

export default {
  apiRequest,
  createPropertyGroup,
  createProperty,
  updateProperty,
  createPipeline,
  getPipelines,
  createForm,
  listForms,
  createWorkflow,
  listWorkflows,
  createAssociationLabel,
  createList,
  listLists,
  formField,
  formFieldGroup,
  delay,
  deployPortal,
  OBJECT_TYPE_IDS,
  BOOL_OPTIONS,
  BASE_URL,
};
