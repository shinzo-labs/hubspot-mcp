# HubSpot API Endpoints Documentation

This document details all API endpoints used when deploying HubSpot configurations.

**Base URL:** `https://api.hubapi.com`

**Authentication:** Bearer token in Authorization header
```
Authorization: Bearer {access_token}
Content-Type: application/json
```

---

## 1. Property Groups

### Create Property Group
**Endpoint:** `POST /crm/v3/properties/{objectType}/groups`

**Object Types:** `contacts`, `companies`, `deals`, `tickets`

**Request:**
```json
{
  "name": "lead_information",
  "label": "Lead Information",
  "displayOrder": 1
}
```

**Success Response (201):**
```json
{
  "name": "lead_information",
  "label": "Lead Information",
  "displayOrder": 1,
  "archived": false
}
```

**Already Exists Response (409):**
```json
{
  "status": "error",
  "message": "Property group with name 'lead_information' already exists",
  "correlationId": "abc123"
}
```

---

## 2. Properties

### Create Property
**Endpoint:** `POST /crm/v3/properties/{objectType}`

**Object Types:** `contacts`, `companies`, `deals`, `tickets`

**Request (Text Property):**
```json
{
  "name": "lead_source",
  "label": "Lead Source",
  "type": "string",
  "fieldType": "text",
  "groupName": "lead_information",
  "description": "Where the lead came from"
}
```

**Request (Dropdown/Select Property):**
```json
{
  "name": "customer_tier",
  "label": "Customer Tier",
  "type": "enumeration",
  "fieldType": "select",
  "groupName": "customer_info",
  "options": [
    { "label": "Tier 1", "value": "tier_1", "hidden": false, "displayOrder": 0 },
    { "label": "Tier 2", "value": "tier_2", "hidden": false, "displayOrder": 1 },
    { "label": "Tier 3", "value": "tier_3", "hidden": false, "displayOrder": 2 }
  ]
}
```

**Request (Boolean/Checkbox Property):**
```json
{
  "name": "is_active",
  "label": "Is Active",
  "type": "enumeration",
  "fieldType": "booleancheckbox",
  "groupName": "status_info",
  "options": [
    { "label": "Yes", "value": "true", "hidden": false, "displayOrder": 0 },
    { "label": "No", "value": "false", "hidden": false, "displayOrder": 1 }
  ]
}
```

**Request (Number Property):**
```json
{
  "name": "quote_amount",
  "label": "Quote Amount",
  "type": "number",
  "fieldType": "number",
  "groupName": "deal_info"
}
```

**Request (Date Property):**
```json
{
  "name": "quote_date",
  "label": "Quote Date",
  "type": "date",
  "fieldType": "date",
  "groupName": "deal_info"
}
```

**Success Response (201):**
```json
{
  "name": "lead_source",
  "label": "Lead Source",
  "type": "string",
  "fieldType": "text",
  "groupName": "lead_information",
  "description": "Where the lead came from",
  "createdAt": "2024-01-15T10:30:00Z",
  "updatedAt": "2024-01-15T10:30:00Z",
  "archived": false
}
```

### Update Property
**Endpoint:** `PATCH /crm/v3/properties/{objectType}/{propertyName}`

**Request (Update Options):**
```json
{
  "options": [
    { "label": "Price", "value": "price", "displayOrder": 0, "hidden": false },
    { "label": "Timeline", "value": "timeline", "displayOrder": 1, "hidden": false },
    { "label": "Competition", "value": "competition", "displayOrder": 2, "hidden": false }
  ]
}
```

**Success Response (200):**
```json
{
  "name": "hs_closed_lost_reason",
  "label": "Closed Lost Reason",
  "type": "enumeration",
  "options": [...]
}
```

---

## 3. Pipelines

### Create Deal Pipeline
**Endpoint:** `POST /crm/v3/pipelines/deals`

**Request:**
```json
{
  "label": "Sales Pipeline",
  "displayOrder": 0,
  "stages": [
    {
      "label": "New Lead",
      "displayOrder": 0,
      "metadata": { "probability": "0.1" }
    },
    {
      "label": "Qualified",
      "displayOrder": 1,
      "metadata": { "probability": "0.3" }
    },
    {
      "label": "Proposal Sent",
      "displayOrder": 2,
      "metadata": { "probability": "0.5" }
    },
    {
      "label": "Negotiation",
      "displayOrder": 3,
      "metadata": { "probability": "0.7" }
    },
    {
      "label": "Closed Won",
      "displayOrder": 4,
      "metadata": { "probability": "1.0" }
    },
    {
      "label": "Closed Lost",
      "displayOrder": 5,
      "metadata": { "probability": "0.0" }
    }
  ]
}
```

**Success Response (201):**
```json
{
  "id": "12345678",
  "label": "Sales Pipeline",
  "displayOrder": 0,
  "stages": [
    {
      "id": "stage_1",
      "label": "New Lead",
      "displayOrder": 0,
      "metadata": { "probability": "0.1" },
      "createdAt": "2024-01-15T10:30:00Z"
    }
  ],
  "createdAt": "2024-01-15T10:30:00Z"
}
```

### Create Ticket Pipeline
**Endpoint:** `POST /crm/v3/pipelines/tickets`

**Request:**
```json
{
  "label": "Support Pipeline",
  "displayOrder": 0,
  "stages": [
    {
      "label": "New",
      "displayOrder": 0,
      "metadata": { "ticketState": "OPEN" }
    },
    {
      "label": "In Progress",
      "displayOrder": 1,
      "metadata": { "ticketState": "OPEN" }
    },
    {
      "label": "Resolved",
      "displayOrder": 2,
      "metadata": { "ticketState": "CLOSED" }
    }
  ]
}
```

### Get All Pipelines
**Endpoint:** `GET /crm/v3/pipelines/{objectType}`

**Response (200):**
```json
{
  "results": [
    {
      "id": "12345678",
      "label": "Sales Pipeline",
      "displayOrder": 0,
      "stages": [...]
    }
  ]
}
```

---

## 4. Forms (Legacy v2 API)

### Create Form
**Endpoint:** `POST /forms/v2/forms`

**Request:**
```json
{
  "name": "Contact Form",
  "submitText": "Submit",
  "inlineMessage": "Thank you for your submission!",
  "formFieldGroups": [
    {
      "fields": [
        {
          "name": "firstname",
          "label": "First Name",
          "type": "string",
          "fieldType": "text",
          "required": true
        }
      ]
    },
    {
      "fields": [
        {
          "name": "lastname",
          "label": "Last Name",
          "type": "string",
          "fieldType": "text",
          "required": true
        }
      ]
    },
    {
      "fields": [
        {
          "name": "email",
          "label": "Email",
          "type": "string",
          "fieldType": "text",
          "required": true
        }
      ]
    },
    {
      "fields": [
        {
          "name": "lead_source",
          "label": "How did you hear about us?",
          "type": "enumeration",
          "fieldType": "select",
          "required": false,
          "options": [
            { "label": "Google", "value": "google", "displayOrder": 0 },
            { "label": "Referral", "value": "referral", "displayOrder": 1 },
            { "label": "Social Media", "value": "social", "displayOrder": 2 }
          ]
        }
      ]
    }
  ]
}
```

**Success Response (200):**
```json
{
  "guid": "abc12345-def6-7890-ghij-klmnopqrstuv",
  "name": "Contact Form",
  "submitText": "Submit",
  "inlineMessage": "Thank you for your submission!",
  "formFieldGroups": [...],
  "createdAt": 1705312200000,
  "updatedAt": 1705312200000
}
```

### List All Forms
**Endpoint:** `GET /forms/v2/forms`

**Response (200):**
```json
[
  {
    "guid": "abc12345-def6-7890-ghij-klmnopqrstuv",
    "name": "Contact Form",
    "submitText": "Submit",
    "createdAt": 1705312200000
  }
]
```

---

## 5. Workflows (Automation v4)

### Create Workflow
**Endpoint:** `POST /automation/v4/flows`

**Request:**
```json
{
  "name": "New Deal Notification",
  "isEnabled": false,
  "objectTypeId": "0-3",
  "type": "PLATFORM_FLOW",
  "flowType": "WORKFLOW",
  "enrollmentCriteria": {
    "type": "MANUAL",
    "shouldReEnroll": false
  }
}
```

**Object Type IDs:**
- `0-1` = Contacts
- `0-2` = Companies
- `0-3` = Deals
- `0-5` = Tickets

**Success Response (201):**
```json
{
  "id": "123456789",
  "name": "New Deal Notification",
  "isEnabled": false,
  "objectTypeId": "0-3",
  "type": "PLATFORM_FLOW",
  "flowType": "WORKFLOW",
  "enrollmentCriteria": {
    "type": "MANUAL",
    "shouldReEnroll": false
  },
  "createdAt": "2024-01-15T10:30:00Z"
}
```

**Error Response (Contact workflows - 400):**
```json
{
  "status": "error",
  "message": "Expected an object type other than '0-1'",
  "correlationId": "xyz789"
}
```

> **Note:** Contact-based workflows (objectTypeId "0-1") cannot be created via API. They must be created manually in HubSpot UI.

### List All Workflows
**Endpoint:** `GET /automation/v4/flows`

**Response (200):**
```json
{
  "results": [
    {
      "id": "123456789",
      "name": "New Deal Notification",
      "isEnabled": false,
      "objectTypeId": "0-3"
    }
  ]
}
```

---

## 6. Association Labels

### Create Association Label
**Endpoint:** `POST /crm/v4/associations/{fromObjectType}/{toObjectType}/labels`

**Request:**
```json
{
  "name": "primary_contact",
  "label": "Primary Contact"
}
```

**Example Endpoints:**
- `POST /crm/v4/associations/contacts/companies/labels`
- `POST /crm/v4/associations/deals/contacts/labels`
- `POST /crm/v4/associations/companies/deals/labels`

**Success Response (201):**
```json
{
  "results": [
    {
      "category": "USER_DEFINED",
      "typeId": 123,
      "label": "Primary Contact"
    }
  ]
}
```

---

## 7. Lists

### Create List
**Endpoint:** `POST /crm/v3/lists/`

**Request (Dynamic List with Filters):**
```json
{
  "name": "Tier 1 Customers",
  "objectTypeId": "0-1",
  "processingType": "DYNAMIC",
  "filterBranch": {
    "filterBranchType": "AND",
    "filters": [
      {
        "filterType": "PROPERTY",
        "property": "customer_tier",
        "operation": {
          "operationType": "ENUMERATION",
          "operator": "IS_ANY_OF",
          "values": ["tier_1"]
        }
      }
    ]
  }
}
```

**Request (Static List):**
```json
{
  "name": "VIP Contacts",
  "objectTypeId": "0-1",
  "processingType": "MANUAL"
}
```

**Success Response (200):**
```json
{
  "listId": "123",
  "name": "Tier 1 Customers",
  "objectTypeId": "0-1",
  "processingType": "DYNAMIC",
  "createdAt": "2024-01-15T10:30:00Z"
}
```

### List All Lists
**Endpoint:** `GET /crm/v3/lists/`

**Response (200):**
```json
{
  "lists": [
    {
      "listId": "123",
      "name": "Tier 1 Customers",
      "objectTypeId": "0-1",
      "processingType": "DYNAMIC"
    }
  ]
}
```

---

## Error Responses

### Permission Error (403)
```json
{
  "status": "error",
  "message": "This app does not have proper permissions (requires forms-write)",
  "correlationId": "abc123"
}
```

### Rate Limit (429)
```json
{
  "status": "error",
  "message": "You have reached your secondly limit",
  "correlationId": "def456"
}
```

### Not Found (404)
```json
{
  "status": "error",
  "message": "Cannot find property hs_closed_lost_reason",
  "correlationId": "ghi789"
}
```

### Validation Error (400)
```json
{
  "status": "error",
  "message": "Property with name 'invalid_name' is not valid",
  "errors": [
    {
      "message": "Property with name 'invalid_name' is not valid"
    }
  ],
  "correlationId": "jkl012"
}
```

---

## Required API Scopes

For full deployment, the private app needs these scopes:

| Scope | Used For |
|-------|----------|
| `crm.schemas.contacts.read` | Read contact properties |
| `crm.schemas.contacts.write` | Create contact properties |
| `crm.schemas.companies.read` | Read company properties |
| `crm.schemas.companies.write` | Create company properties |
| `crm.schemas.deals.read` | Read deal properties |
| `crm.schemas.deals.write` | Create deal properties |
| `crm.objects.deals.read` | Read deals |
| `crm.objects.deals.write` | Create/update deals |
| `forms` | Read forms |
| `forms-write` | Create forms |
| `automation` | Create workflows |
| `crm.lists.read` | Read lists |
| `crm.lists.write` | Create lists |

---

## Rate Limiting

- Recommended delay between calls: **300-500ms**
- HubSpot enforces secondly and daily limits
- Use batch operations when available for better performance
