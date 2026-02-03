# HubSpot Portal Deployment Framework

A reusable framework for deploying HubSpot CRM configurations to multiple portals.

## Quick Start

```bash
# Deploy a portal configuration
HUBSPOT_ACCESS_TOKEN="your-token" node deploy.js portals/simply-seated.js

# Or create a .env file and source it
echo 'HUBSPOT_ACCESS_TOKEN="your-token"' > .env
source .env && node deploy.js portals/simply-seated.js
```

## Creating a New Portal Configuration

1. Copy the template:
   ```bash
   cp portals/_template.js portals/my-company.js
   ```

2. Edit `portals/my-company.js` with your configuration

3. Deploy:
   ```bash
   HUBSPOT_ACCESS_TOKEN="your-token" node deploy.js portals/my-company.js
   ```

## What Gets Deployed

| Component | Description |
|-----------|-------------|
| Property Groups | Organize custom properties in HubSpot UI |
| Properties | Custom fields for contacts, companies, deals, tickets |
| Pipelines | Deal and ticket pipelines with stages |
| Forms | Website forms (Legacy v2 API) |
| Workflows | Automation workflows (MANUAL enrollment) |
| Association Labels | Custom relationship labels |

## API Learnings & Requirements

### Properties

**Boolean Properties** - MUST use this structure:
```javascript
{
  name: "my_boolean",
  label: "My Boolean",
  type: "enumeration",        // NOT "bool"!
  fieldType: "booleancheckbox",
  groupName: "my_group",
  options: [
    { label: "Yes", value: "true", hidden: false, displayOrder: 0 },
    { label: "No", value: "false", hidden: false, displayOrder: 1 },
  ],
}
```
❌ Using `type: "bool"` will FAIL

**Enumeration Properties** (select, checkbox, radio):
```javascript
{
  name: "my_select",
  type: "enumeration",
  fieldType: "select",  // or "checkbox", "radio"
  options: [
    { label: "Option 1", value: "option_1", hidden: false, displayOrder: 0 },
    { label: "Option 2", value: "option_2", hidden: false, displayOrder: 1 },
  ],
}
```

### Pipelines

**Deal Pipelines** - Stages require `metadata.probability`:
```javascript
{
  label: "Sales Pipeline",
  stages: [
    { label: "New", displayOrder: 0, metadata: { probability: "0.1" } },
    { label: "Won", displayOrder: 1, metadata: { probability: "1.0", isClosed: "true" } },
    { label: "Lost", displayOrder: 2, metadata: { probability: "0.0", isClosed: "true" } },
  ],
}
```

**Ticket Pipelines** - Stages require `metadata.ticketState`:
```javascript
{
  label: "Support Pipeline",
  stages: [
    { label: "Open", displayOrder: 0, metadata: { ticketState: "OPEN" } },
    { label: "Closed", displayOrder: 1, metadata: { ticketState: "CLOSED" } },
  ],
}
```

### Forms

**Use Legacy Forms API v2** - More reliable than v3:
- Endpoint: `POST /forms/v2/forms`
- One field per `formFieldGroup` works best
- v3 Marketing API has issues with "createdAt" errors

```javascript
{
  name: "Contact Form",
  submitText: "Submit",
  inlineMessage: "Thank you!",
  formFieldGroups: [
    { fields: [{ name: "firstname", label: "First Name", type: "string", fieldType: "text", required: true }] },
    { fields: [{ name: "email", label: "Email", type: "string", fieldType: "text", required: true }] },
  ],
}
```

**Form Field Types:**
- `text` - Single line text
- `textarea` - Multi-line text
- `phonenumber` - Phone number with validation
- `select` - Dropdown (requires options)
- `checkbox` - Multi-select checkboxes
- `date` - Date picker

### Workflows

**Required Structure:**
```javascript
{
  name: "My Workflow",
  isEnabled: false,
  objectTypeId: "0-3",        // deals
  type: "PLATFORM_FLOW",      // or "CONTACT_FLOW"
  flowType: "WORKFLOW",
  enrollmentCriteria: {
    type: "MANUAL",           // Must be: MANUAL, LIST_BASED, or EVENT_BASED
    shouldReEnroll: false,
  },
}
```

**Object Type IDs:**
- Contacts: `0-1`
- Companies: `0-2`
- Deals: `0-3`
- Tickets: `0-5`

⚠️ Workflows are created with MANUAL enrollment. Configure triggers and actions in HubSpot UI.

### Association Labels

```javascript
{
  fromObjectType: "contacts",
  toObjectType: "companies",
  name: "primary_contact",
  label: "Primary Contact",
}
```

## Rate Limiting

The library adds 300-500ms delays between API calls to avoid rate limiting. For large deployments, consider:
- Running during off-peak hours
- Splitting into multiple runs
- Using HubSpot batch APIs where available

## Troubleshooting

### "Property already exists"
This is normal - the script skips existing items.

### "Permission denied"
Add required scopes to your private app:
- `crm.objects.contacts.read/write`
- `crm.objects.companies.read/write`
- `crm.objects.deals.read/write`
- `crm.objects.tickets.read/write`
- `crm.schemas.contacts.read/write`
- `crm.schemas.companies.read/write`
- `crm.schemas.deals.read/write`
- `crm.schemas.tickets.read/write`
- `forms` (for forms)
- `automation` (for workflows)

### Forms failing with "createdAt" error
The script uses Legacy Forms API v2 which doesn't have this issue. If you see this error, you're accidentally using v3.

### Workflows failing
- Check you have `automation` scope
- Workflows require Marketing/Sales Hub Professional+ for full features
- Use MANUAL enrollment and configure triggers in UI

## File Structure

```
hubspot-mcp/
├── deploy.js                 # Main deployment script
├── lib/
│   └── hubspot-deploy.js     # Deployment library with all API functions
├── portals/
│   ├── _template.js          # Template for new portals
│   └── simply-seated.js      # Simply Seated configuration
└── DEPLOYMENT.md             # This file
```

## Examples

### Minimal Portal Config

```javascript
const { BOOL_OPTIONS } = require('../lib/hubspot-deploy');

module.exports = {
  portalName: "My Company",

  propertyGroups: {
    contacts: [
      { name: "my_group", label: "My Group" },
    ],
  },

  properties: {
    contacts: [
      { name: "custom_field", label: "Custom Field", type: "string", fieldType: "text", groupName: "my_group" },
    ],
  },
};
```

### Full Portal Config

See `portals/simply-seated.js` for a comprehensive example with all features.
