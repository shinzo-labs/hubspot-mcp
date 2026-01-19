# HubSpot API Creation Guide

This guide documents how to create CRM objects via the HubSpot API using the MCP tools.

---

## Quick Reference

| Object | MCP Tool | Required Fields | Key Optional Fields |
|--------|----------|-----------------|---------------------|
| Contact | `crm_create_contact` | `email` (recommended) | firstname, lastname, phone, company |
| Company | `crm_create_company` | `name` or `domain` | website, industry, phone |
| Deal | `crm_create_deal` | `dealname` | amount, dealstage, pipeline, closedate |
| Ticket | `crm_create_engagement` | `subject` | content, hs_pipeline, hs_pipeline_stage |
| Lead | `crm_create_lead` | varies | firstname, lastname, email |
| Product | `products_create` | `name` | price, description |

---

## Contacts

### Create Contact

**MCP Tool:** `crm_create_contact`

**Minimum Required:**
```json
{
  "properties": {
    "email": "contact@example.com"
  }
}
```

**Full Example:**
```json
{
  "properties": {
    "email": "john.doe@example.com",
    "firstname": "John",
    "lastname": "Doe",
    "phone": "+1-555-123-4567",
    "company": "Acme Corp",
    "jobtitle": "Sales Manager",
    "lifecyclestage": "lead",
    "hs_lead_status": "NEW"
  }
}
```

**Field Reference:**

| Field | Type | Format/Values | Notes |
|-------|------|---------------|-------|
| email | string | Valid email | Primary identifier |
| firstname | string | Text | |
| lastname | string | Text | |
| phone | string | Any format | E.164 recommended |
| mobilephone | string | Any format | |
| company | string | Text | Company name (text only) |
| jobtitle | string | Text | |
| lifecyclestage | enumeration | subscriber, lead, marketingqualifiedlead, salesqualifiedlead, opportunity, customer, evangelist, other | |
| hs_lead_status | enumeration | NEW, OPEN, IN_PROGRESS, OPEN_DEAL, UNQUALIFIED, ATTEMPTED_TO_CONTACT, CONNECTED, BAD_TIMING | Portal-specific values may vary |
| address | string | Text | Street address |
| city | string | Text | |
| state | string | Text | State/Province/Region |
| zip | string | Text | Postal code |
| country | string | Text | |

### Create Contact with Association

```json
{
  "properties": {
    "email": "contact@example.com",
    "firstname": "John"
  },
  "associations": [
    {
      "to": { "id": "123456" },
      "types": [
        {
          "associationCategory": "HUBSPOT_DEFINED",
          "associationTypeId": 1
        }
      ]
    }
  ]
}
```

**Association Type IDs for Contacts:**

| To Object | associationTypeId | Category |
|-----------|-------------------|----------|
| Company | 1 | HUBSPOT_DEFINED |
| Deal | 3 | HUBSPOT_DEFINED |
| Ticket | 15 | HUBSPOT_DEFINED |

---

## Companies

### Create Company

**MCP Tool:** `crm_create_company`

**Minimum Required:**
```json
{
  "properties": {
    "name": "Acme Corporation"
  }
}
```

**Full Example:**
```json
{
  "properties": {
    "name": "Acme Corporation",
    "domain": "acme.com",
    "website": "https://www.acme.com",
    "phone": "+1-555-000-0000",
    "industry": "COMPUTER_SOFTWARE",
    "numberofemployees": 500,
    "annualrevenue": 10000000,
    "city": "San Francisco",
    "state": "California",
    "country": "United States",
    "address": "123 Main Street",
    "zip": "94105",
    "description": "Leading software company",
    "type": "PROSPECT",
    "lifecyclestage": "lead"
  }
}
```

**Field Reference:**

| Field | Type | Format/Values | Notes |
|-------|------|---------------|-------|
| name | string | Text | **Required** - Company name |
| domain | string | domain.com | Company domain (no protocol) |
| website | string | URL | Full URL with protocol |
| phone | string | Any format | |
| industry | enumeration | See industry list | |
| numberofemployees | number | Integer | |
| annualrevenue | number | Decimal | In portal currency |
| city | string | Text | |
| state | string | Text | |
| country | string | Text | |
| address | string | Text | |
| zip | string | Text | |
| type | enumeration | PROSPECT, PARTNER, RESELLER, VENDOR, OTHER | |
| lifecyclestage | enumeration | Same as contacts | |

**Common Industry Values:**
- ACCOUNTING
- COMPUTER_SOFTWARE
- CONSUMER_SERVICES
- FINANCIAL_SERVICES
- GOVERNMENT
- HEALTHCARE
- MANUFACTURING
- MARKETING_AND_ADVERTISING
- REAL_ESTATE
- RETAIL
- TECHNOLOGY

---

## Deals

### Create Deal

**MCP Tool:** `crm_create_deal`

**Minimum Required:**
```json
{
  "properties": {
    "dealname": "New Business Opportunity"
  }
}
```

**Full Example:**
```json
{
  "properties": {
    "dealname": "Acme Corp - Enterprise License",
    "amount": 50000,
    "dealstage": "appointmentscheduled",
    "pipeline": "default",
    "closedate": "2024-12-31",
    "dealtype": "newbusiness",
    "hs_priority": "high",
    "description": "Enterprise license deal for 100 seats"
  }
}
```

**Field Reference:**

| Field | Type | Format/Values | Notes |
|-------|------|---------------|-------|
| dealname | string | Text | **Required** |
| amount | number | Decimal | Deal value |
| dealstage | string | Pipeline-specific | Use `pipelines_list` to get values |
| pipeline | string | Pipeline ID | Default: "default" |
| closedate | date | YYYY-MM-DD | Expected close date |
| dealtype | enumeration | newbusiness, existingbusiness | |
| hs_priority | enumeration | low, medium, high | |
| description | string | Text | |

**Default Pipeline Stages (may vary by portal):**
- appointmentscheduled
- qualifiedtobuy
- presentationscheduled
- decisionmakerboughtin
- contractsent
- closedwon
- closedlost

### Create Deal with Associations

```json
{
  "properties": {
    "dealname": "New Deal",
    "amount": 10000
  },
  "associations": [
    {
      "to": { "id": "CONTACT_ID" },
      "types": [{ "associationCategory": "HUBSPOT_DEFINED", "associationTypeId": 3 }]
    },
    {
      "to": { "id": "COMPANY_ID" },
      "types": [{ "associationCategory": "HUBSPOT_DEFINED", "associationTypeId": 5 }]
    }
  ]
}
```

---

## Tickets

### Create Ticket

**MCP Tool:** `crm_create_engagement` (objectType: "tickets")

**Minimum Required:**
```json
{
  "properties": {
    "subject": "Customer support request"
  }
}
```

**Full Example:**
```json
{
  "properties": {
    "subject": "Cannot access account",
    "content": "Customer reports being locked out of their account after password reset.",
    "hs_pipeline": "0",
    "hs_pipeline_stage": "1",
    "hs_ticket_priority": "HIGH",
    "hs_ticket_category": "PRODUCT_ISSUE"
  }
}
```

**Field Reference:**

| Field | Type | Format/Values | Notes |
|-------|------|---------------|-------|
| subject | string | Text | **Required** - Ticket title |
| content | string | Text | Ticket description |
| hs_pipeline | string | Pipeline ID | Use `pipelines_list` for tickets |
| hs_pipeline_stage | string | Stage ID | Pipeline-specific |
| hs_ticket_priority | enumeration | LOW, MEDIUM, HIGH | |
| hs_ticket_category | enumeration | PRODUCT_ISSUE, BILLING_ISSUE, etc. | Portal-specific |
| source_type | enumeration | EMAIL, CHAT, PHONE, etc. | |

---

## Products

### Create Product

**MCP Tool:** `products_create`

**Minimum Required:**
```json
{
  "properties": {
    "name": "Product Name"
  }
}
```

**Full Example:**
```json
{
  "properties": {
    "name": "Enterprise License",
    "description": "Annual enterprise software license",
    "price": 1000,
    "hs_sku": "ENT-001",
    "hs_cost_of_goods_sold": 200,
    "hs_recurring_billing_period": "P12M"
  }
}
```

**Field Reference:**

| Field | Type | Format/Values | Notes |
|-------|------|---------------|-------|
| name | string | Text | **Required** |
| description | string | Text | |
| price | number | Decimal | Unit price |
| hs_sku | string | Text | Product SKU |
| hs_cost_of_goods_sold | number | Decimal | Cost per unit |
| hs_recurring_billing_period | string | ISO 8601 duration | P1M (monthly), P12M (annual) |

---

## Engagements (Activities)

### Create Call

**MCP Tool:** `calls_create`

```json
{
  "properties": {
    "hs_timestamp": "2024-01-15T10:30:00.000Z",
    "hs_call_title": "Discovery Call",
    "hs_call_body": "Discussed requirements and timeline",
    "hs_call_duration": 1800000,
    "hs_call_status": "COMPLETED",
    "hs_call_direction": "OUTBOUND"
  }
}
```

### Create Email

**MCP Tool:** `emails_create`

```json
{
  "properties": {
    "hs_timestamp": "2024-01-15T10:30:00.000Z",
    "hs_email_subject": "Follow-up on our call",
    "hs_email_text": "Thank you for your time today...",
    "hs_email_direction": "EMAIL_SENT",
    "hs_email_status": "SENT"
  }
}
```

### Create Meeting

**MCP Tool:** `meetings_create`

```json
{
  "properties": {
    "hs_timestamp": "2024-01-15T10:30:00.000Z",
    "hs_meeting_title": "Product Demo",
    "hs_meeting_body": "Demo of new features",
    "hs_meeting_start_time": "2024-01-20T14:00:00.000Z",
    "hs_meeting_end_time": "2024-01-20T15:00:00.000Z",
    "hs_meeting_outcome": "SCHEDULED"
  }
}
```

### Create Note

**MCP Tool:** `notes_create`

```json
{
  "properties": {
    "hs_timestamp": "2024-01-15T10:30:00.000Z",
    "hs_note_body": "Customer mentioned they are evaluating competitors."
  }
}
```

### Create Task

**MCP Tool:** `tasks_create`

```json
{
  "properties": {
    "hs_timestamp": "2024-01-15T10:30:00.000Z",
    "hs_task_subject": "Send proposal",
    "hs_task_body": "Prepare and send pricing proposal",
    "hs_task_status": "NOT_STARTED",
    "hs_task_priority": "HIGH",
    "hs_task_type": "TODO"
  }
}
```

---

## Batch Operations

### Batch Create Contacts

**MCP Tool:** `crm_batch_create_contacts`

```json
{
  "inputs": [
    {
      "properties": {
        "email": "contact1@example.com",
        "firstname": "John"
      }
    },
    {
      "properties": {
        "email": "contact2@example.com",
        "firstname": "Jane"
      }
    }
  ]
}
```

**Limits:**
- Maximum 100 records per batch
- Use pagination for larger datasets

---

## Data Formats

### Dates

| Format | Example | Use Case |
|--------|---------|----------|
| YYYY-MM-DD | 2024-01-15 | Date-only fields (closedate) |
| ISO 8601 | 2024-01-15T10:30:00.000Z | Timestamp fields (hs_timestamp) |
| Unix ms | 1705315800000 | Some internal fields |

### Phone Numbers

Recommended: E.164 format (`+14155551234`)
Accepted: Any format, HubSpot will normalize

### Currency

- Use decimal numbers without currency symbols
- Values are in the portal's default currency
- Example: `10000.50` not `$10,000.50`

### Multi-select Values

Use semicolon-separated values:
```json
{
  "hs_some_multiselect": "value1;value2;value3"
}
```

---

## Common Errors

| Error | Cause | Solution |
|-------|-------|----------|
| Property doesn't exist | Invalid property name | Use `schema_get_object_properties` to verify |
| Invalid property value | Wrong format/enum value | Check field type and valid values |
| Record already exists | Duplicate unique value | Use update instead of create |
| Missing required property | Required field not provided | Include all required fields |
| Association type not found | Wrong associationTypeId | Use `schema_get_association_definitions` |

---

## Discovery Commands

Before creating records, discover your portal's configuration:

```bash
# Get all properties for an object
schema_get_object_properties(objectType: "contacts")

# Get pipeline stages
schema_get_all_pipelines()

# Get valid association types
schema_get_association_definitions(fromObjectType: "contacts", toObjectType: "companies")

# Full portal discovery
schema_discover_all()
```

---

## Workflow: Creating Related Records

**Step 1:** Create Company
```
crm_create_company(properties: { name: "Acme Corp", domain: "acme.com" })
# Returns: { id: "123456789" }
```

**Step 2:** Create Contact with Company Association
```
crm_create_contact(
  properties: { email: "john@acme.com", firstname: "John" },
  associations: [
    { to: { id: "123456789" }, types: [{ associationCategory: "HUBSPOT_DEFINED", associationTypeId: 1 }] }
  ]
)
# Returns: { id: "987654321" }
```

**Step 3:** Create Deal with Both Associations
```
crm_create_deal(
  properties: { dealname: "Acme Enterprise", amount: 50000 },
  associations: [
    { to: { id: "123456789" }, types: [{ associationCategory: "HUBSPOT_DEFINED", associationTypeId: 5 }] },
    { to: { id: "987654321" }, types: [{ associationCategory: "HUBSPOT_DEFINED", associationTypeId: 3 }] }
  ]
)
```

---

## Change Log

| Date | Version | Changes |
|------|---------|---------|
| | 1.0 | Initial creation guide |
