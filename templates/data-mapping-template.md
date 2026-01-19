# HubSpot Data Mapping Template

Use this template to document your data mapping configuration for HubSpot integrations.

## Quick Start

1. Use the MCP schema discovery tools to auto-populate this template:
   - `schema_discover_all` - Comprehensive discovery of your HubSpot portal
   - `schema_generate_data_mapping` - Generate mapping document in markdown/csv/json format
   - `schema_export_configuration` - Export complete portal configuration

2. Fill in the "Source Field", "Transformation", and "Notes" columns for each mapping

---

## Portal Information

| Property | Value |
|----------|-------|
| Portal ID | _To be filled by discovery_ |
| Account Type | |
| Time Zone | |
| Currency | |
| Discovery Date | |

---

## Object Mapping Summary

| HubSpot Object | Source System | Total Fields | Mapped Fields | Status |
|----------------|---------------|--------------|---------------|--------|
| Contacts | | | | Not Started |
| Companies | | | | Not Started |
| Deals | | | | Not Started |
| Tickets | | | | Not Started |
| Custom Objects | | | | Not Started |

---

## Contacts

### Field Mappings

| HubSpot Field | Label | Type | Required | Source Field | Transformation | Notes |
|---------------|-------|------|----------|--------------|----------------|-------|
| email | Email | string | Yes | | | Primary identifier |
| firstname | First Name | string | No | | | |
| lastname | Last Name | string | No | | | |
| phone | Phone Number | string | No | | | |
| company | Company Name | string | No | | | |
| jobtitle | Job Title | string | No | | | |
| lifecyclestage | Lifecycle Stage | enumeration | No | | | |
| hs_lead_status | Lead Status | enumeration | No | | | |
| | | | | | | |

### Custom Contact Properties

| HubSpot Field | Label | Type | Required | Source Field | Transformation | Notes |
|---------------|-------|------|----------|--------------|----------------|-------|
| | | | | | | |

---

## Companies

### Field Mappings

| HubSpot Field | Label | Type | Required | Source Field | Transformation | Notes |
|---------------|-------|------|----------|--------------|----------------|-------|
| name | Company Name | string | Yes | | | Primary identifier |
| domain | Company Domain | string | No | | | |
| website | Website URL | string | No | | | |
| phone | Phone Number | string | No | | | |
| industry | Industry | enumeration | No | | | |
| numberofemployees | Number of Employees | number | No | | | |
| annualrevenue | Annual Revenue | number | No | | | |
| city | City | string | No | | | |
| state | State/Region | string | No | | | |
| country | Country | string | No | | | |
| | | | | | | |

### Custom Company Properties

| HubSpot Field | Label | Type | Required | Source Field | Transformation | Notes |
|---------------|-------|------|----------|--------------|----------------|-------|
| | | | | | | |

---

## Deals

### Field Mappings

| HubSpot Field | Label | Type | Required | Source Field | Transformation | Notes |
|---------------|-------|------|----------|--------------|----------------|-------|
| dealname | Deal Name | string | Yes | | | |
| amount | Amount | number | No | | | |
| dealstage | Deal Stage | enumeration | No | | | |
| pipeline | Pipeline | enumeration | No | | | |
| closedate | Close Date | date | No | | | |
| hs_priority | Priority | enumeration | No | | | |
| | | | | | | |

### Custom Deal Properties

| HubSpot Field | Label | Type | Required | Source Field | Transformation | Notes |
|---------------|-------|------|----------|--------------|----------------|-------|
| | | | | | | |

---

## Tickets

### Field Mappings

| HubSpot Field | Label | Type | Required | Source Field | Transformation | Notes |
|---------------|-------|------|----------|--------------|----------------|-------|
| subject | Ticket Name | string | Yes | | | |
| content | Ticket Description | string | No | | | |
| hs_pipeline | Pipeline | enumeration | No | | | |
| hs_pipeline_stage | Ticket Status | enumeration | No | | | |
| hs_ticket_priority | Priority | enumeration | No | | | |
| | | | | | | |

---

## Pipelines Configuration

### Deal Pipelines

| Pipeline ID | Pipeline Name | Stages | Default |
|-------------|---------------|--------|---------|
| | | | |

#### Pipeline: [Pipeline Name]

| Stage ID | Stage Name | Display Order | Probability | Closed Won/Lost |
|----------|------------|---------------|-------------|-----------------|
| | | | | |

### Ticket Pipelines

| Pipeline ID | Pipeline Name | Stages | Default |
|-------------|---------------|--------|---------|
| | | | |

---

## Associations

### Standard Associations

| From Object | To Object | Association Type | Cardinality | Notes |
|-------------|-----------|------------------|-------------|-------|
| Contact | Company | Primary | Many-to-One | |
| Contact | Deal | Associated | Many-to-Many | |
| Company | Deal | Associated | Many-to-Many | |
| Deal | Line Item | Associated | One-to-Many | |
| | | | | |

### Custom Associations

| From Object | To Object | Association Label | Type ID | Notes |
|-------------|-----------|-------------------|---------|-------|
| | | | | |

---

## Custom Objects

### Object: [Custom Object Name]

| Property | Value |
|----------|-------|
| Object Type ID | |
| API Name | |
| Singular Label | |
| Plural Label | |

#### Properties

| HubSpot Field | Label | Type | Required | Source Field | Transformation | Notes |
|---------------|-------|------|----------|--------------|----------------|-------|
| | | | | | | |

#### Associations

| Associated Object | Association Type | Notes |
|-------------------|------------------|-------|
| | | |

---

## Transformation Rules

Document any data transformation rules needed:

### Date Formats

| Source Format | HubSpot Format | Example |
|---------------|----------------|---------|
| | YYYY-MM-DD | 2024-01-15 |
| | Unix timestamp (ms) | 1705276800000 |

### Enumeration Mappings

#### Lifecycle Stage Mapping

| Source Value | HubSpot Value |
|--------------|---------------|
| | subscriber |
| | lead |
| | marketingqualifiedlead |
| | salesqualifiedlead |
| | opportunity |
| | customer |
| | evangelist |
| | other |

#### [Custom Enumeration Name]

| Source Value | HubSpot Value |
|--------------|---------------|
| | |

---

## Integration Notes

### API Scopes Required

| Scope | Description | Required For |
|-------|-------------|--------------|
| crm.objects.contacts.read | Read contacts | Contact sync |
| crm.objects.contacts.write | Write contacts | Contact sync |
| crm.objects.companies.read | Read companies | Company sync |
| crm.objects.companies.write | Write companies | Company sync |
| crm.objects.deals.read | Read deals | Deal sync |
| crm.objects.deals.write | Write deals | Deal sync |
| | | |

### Rate Limits

| Limit Type | Value | Notes |
|------------|-------|-------|
| Daily API calls | Varies by tier | |
| Burst rate | 100 requests/10 sec | |
| Batch size | 100 records | |

### Sync Strategy

| Object | Direction | Frequency | Conflict Resolution |
|--------|-----------|-----------|---------------------|
| Contacts | Bi-directional | Real-time | HubSpot wins |
| Companies | Source → HubSpot | Hourly | Source wins |
| Deals | HubSpot → Target | Daily | Last modified wins |

---

## Validation Rules

| Field | Rule | Error Message |
|-------|------|---------------|
| email | Valid email format | Invalid email address |
| phone | E.164 format | Invalid phone number |
| | | |

---

## Change Log

| Date | Author | Changes |
|------|--------|---------|
| | | Initial mapping document |
| | | |
