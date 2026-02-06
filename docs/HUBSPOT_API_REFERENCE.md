# HubSpot API Reference - Data Deployment

This document covers all API endpoints used when deploying data to HubSpot, including both individual and batch operations.

**Portal ID:** 245099662
**Base URL:** `https://api.hubapi.com`
**Authentication:** `Authorization: Bearer {access_token}`

---

## Table of Contents

1. [Pipelines](#1-pipelines)
2. [Companies](#2-companies)
3. [Contacts](#3-contacts)
4. [Deals](#4-deals)
5. [Associations](#5-associations)
6. [Error Responses](#6-error-responses)
7. [Valid Industry Values](#7-valid-industry-values)

---

## 1. Pipelines

### Get All Deal Pipelines

```http
GET /crm/v3/pipelines/deals
Authorization: Bearer {access_token}
```

**Response 200:**
```json
{
  "results": [
    {
      "id": "default",
      "label": "Sales Pipeline",
      "stages": [
        { "id": "appointmentscheduled", "label": "Appointment Scheduled" },
        { "id": "qualifiedtobuy", "label": "Qualified To Buy" },
        { "id": "presentationscheduled", "label": "Presentation Scheduled" },
        { "id": "decisionmakerboughtin", "label": "Decision Maker Bought-In" },
        { "id": "contractsent", "label": "Contract Sent" },
        { "id": "closedwon", "label": "Closed Won" },
        { "id": "closedlost", "label": "Closed Lost" }
      ]
    },
    {
      "id": "1940636370",
      "label": "Tender Pipeline",
      "stages": [
        { "id": "3072670429", "label": "Tender Identified" },
        { "id": "3072670430", "label": "Preparing Response" },
        { "id": "3072670431", "label": "Submitted" },
        { "id": "3072670432", "label": "Shortlisted" },
        { "id": "3072670433", "label": "Awarded" },
        { "id": "3072670434", "label": "Contract Signed" },
        { "id": "3072670435", "label": "Not Awarded" }
      ]
    }
  ]
}
```

---

## 2. Companies

### Create Single Company

```http
POST /crm/v3/objects/companies
Authorization: Bearer {access_token}
Content-Type: application/json
```

**Request:**
```json
{
  "properties": {
    "name": "BlueSky Aviation Services",
    "domain": "bluesky.test-example.com",
    "industry": "AIRLINES_AVIATION",
    "annualrevenue": "2700000"
  }
}
```

**Response 201:**
```json
{
  "id": "286089104070",
  "properties": {
    "name": "BlueSky Aviation Services",
    "domain": "bluesky.test-example.com",
    "industry": "AIRLINES_AVIATION",
    "annualrevenue": "2700000",
    "createdate": "2026-02-06T09:59:49.533Z",
    "lifecyclestage": "lead",
    "hs_object_id": "286089104070"
  },
  "createdAt": "2026-02-06T09:59:49.533Z",
  "updatedAt": "2026-02-06T09:59:49.533Z",
  "archived": false,
  "url": "https://app-na2.hubspot.com/contacts/245099662/record/0-2/286089104070"
}
```

---

### Batch Create Companies

```http
POST /crm/v3/objects/companies/batch/create
Authorization: Bearer {access_token}
Content-Type: application/json
```

**Request:**
```json
{
  "inputs": [
    {
      "properties": {
        "name": "Batch Test Co Alpha",
        "domain": "batch-alpha.test-example.com",
        "industry": "CONSTRUCTION",
        "annualrevenue": "500000"
      }
    },
    {
      "properties": {
        "name": "Batch Test Co Beta",
        "domain": "batch-beta.test-example.com",
        "industry": "MINING_METALS",
        "annualrevenue": "750000"
      }
    }
  ]
}
```

**Response 201:**
```json
{
  "status": "COMPLETE",
  "results": [
    {
      "id": "286090988254",
      "properties": {
        "name": "Batch Test Co Alpha",
        "domain": "batch-alpha.test-example.com",
        "industry": "CONSTRUCTION",
        "annualrevenue": "500000",
        "createdate": "2026-02-06T10:15:23.456Z"
      }
    },
    {
      "id": "286090988255",
      "properties": {
        "name": "Batch Test Co Beta",
        "domain": "batch-beta.test-example.com",
        "industry": "MINING_METALS",
        "annualrevenue": "750000",
        "createdate": "2026-02-06T10:15:23.456Z"
      }
    }
  ],
  "startedAt": "2026-02-06T10:15:23.400Z",
  "completedAt": "2026-02-06T10:15:23.500Z"
}
```

---

## 3. Contacts

### Create Single Contact

```http
POST /crm/v3/objects/contacts
Authorization: Bearer {access_token}
Content-Type: application/json
```

**Request:**
```json
{
  "properties": {
    "firstname": "Michael",
    "lastname": "Patterson",
    "email": "m.patterson@apexconst.test-example.com",
    "phone": "0412 345 678",
    "jobtitle": "Site Manager",
    "company": "Apex Construction Group",
    "lead_source": "inbound",
    "follow_up_count": "1"
  }
}
```

**Response 201:**
```json
{
  "id": "417315002055",
  "properties": {
    "firstname": "Michael",
    "lastname": "Patterson",
    "email": "m.patterson@apexconst.test-example.com",
    "phone": "0412 345 678",
    "jobtitle": "Site Manager",
    "company": "Apex Construction Group",
    "lead_source": "inbound",
    "createdate": "2026-02-06T10:00:01.123Z",
    "hs_object_id": "417315002055"
  },
  "createdAt": "2026-02-06T10:00:01.123Z",
  "updatedAt": "2026-02-06T10:00:01.123Z",
  "archived": false
}
```

---

### Batch Create Contacts

```http
POST /crm/v3/objects/contacts/batch/create
Authorization: Bearer {access_token}
Content-Type: application/json
```

**Request:**
```json
{
  "inputs": [
    {
      "properties": {
        "firstname": "Alice",
        "lastname": "BatchTest",
        "email": "alice@batch-alpha.test-example.com",
        "jobtitle": "Site Manager",
        "company": "Batch Test Co Alpha",
        "lead_source": "inbound"
      }
    },
    {
      "properties": {
        "firstname": "Bob",
        "lastname": "BatchTest",
        "email": "bob@batch-beta.test-example.com",
        "jobtitle": "Safety Officer",
        "company": "Batch Test Co Beta",
        "lead_source": "referral"
      }
    }
  ]
}
```

**Response 201:**
```json
{
  "status": "COMPLETE",
  "results": [
    {
      "id": "417315198696",
      "properties": {
        "firstname": "Alice",
        "lastname": "BatchTest",
        "email": "alice@batch-alpha.test-example.com",
        "createdate": "2026-02-06T10:15:24.123Z"
      }
    },
    {
      "id": "417315198695",
      "properties": {
        "firstname": "Bob",
        "lastname": "BatchTest",
        "email": "bob@batch-beta.test-example.com",
        "createdate": "2026-02-06T10:15:24.123Z"
      }
    }
  ]
}
```

---

## 4. Deals

### Create Single Deal (Sales Pipeline)

```http
POST /crm/v3/objects/deals
Authorization: Bearer {access_token}
Content-Type: application/json
```

**Request:**
```json
{
  "properties": {
    "dealname": "Engineering Site Safety Equipment",
    "amount": "31500",
    "pipeline": "default",
    "dealstage": "closedwon",
    "deal_source": "qualified_lead",
    "customer_type": "new_customer",
    "quote_number": "Q24152",
    "quote_sent_date": "2025-11-28",
    "closedate": "2026-01-10",
    "odoo_sales_order_id": "SO-7892"
  }
}
```

**Response 201:**
```json
{
  "id": "288555850475",
  "properties": {
    "dealname": "Engineering Site Safety Equipment",
    "amount": "31500",
    "dealstage": "closedwon",
    "pipeline": "default",
    "deal_source": "qualified_lead",
    "customer_type": "new_customer",
    "hs_is_closed_won": "true",
    "createdate": "2026-02-06T10:00:49.662Z",
    "hs_object_id": "288555850475"
  },
  "createdAt": "2026-02-06T10:00:49.662Z",
  "updatedAt": "2026-02-06T10:00:49.662Z",
  "archived": false,
  "url": "https://app-na2.hubspot.com/contacts/245099662/record/0-3/288555850475"
}
```

---

### Create Single Deal (Tender Pipeline)

```http
POST /crm/v3/objects/deals
Authorization: Bearer {access_token}
Content-Type: application/json
```

**Request:**
```json
{
  "properties": {
    "dealname": "State Hospital Network PPE Standing Offer",
    "amount": "680000",
    "pipeline": "1940636370",
    "dealstage": "3072670432",
    "deal_source": "qualified_lead",
    "tender_reference": "T-HEALTH-2024-112",
    "tender_close_date": "2026-03-15",
    "tender_portal": "tendersnsw",
    "go_no_go_decision": "go",
    "tender_type": "panel",
    "contract_value_annual": "680000",
    "contract_term": "3_plus_1_plus_1"
  }
}
```

**Response 201:**
```json
{
  "id": "288667531965",
  "properties": {
    "dealname": "State Hospital Network PPE Standing Offer",
    "amount": "680000",
    "pipeline": "1940636370",
    "dealstage": "3072670432",
    "tender_type": "panel",
    "tender_portal": "tendersnsw",
    "go_no_go_decision": "go",
    "createdate": "2026-02-06T10:01:06.297Z",
    "hs_object_id": "288667531965"
  },
  "createdAt": "2026-02-06T10:01:06.297Z",
  "updatedAt": "2026-02-06T10:01:06.297Z",
  "archived": false,
  "url": "https://app-na2.hubspot.com/contacts/245099662/record/0-3/288667531965"
}
```

---

### Batch Create Deals

```http
POST /crm/v3/objects/deals/batch/create
Authorization: Bearer {access_token}
Content-Type: application/json
```

**Request:**
```json
{
  "inputs": [
    {
      "properties": {
        "dealname": "Batch Deal - Alpha PPE Supply",
        "amount": "15000",
        "pipeline": "default",
        "dealstage": "closedwon",
        "deal_source": "qualified_lead",
        "customer_type": "new_customer",
        "closedate": "2026-02-06"
      }
    },
    {
      "properties": {
        "dealname": "Batch Deal - Beta Mining Gear",
        "amount": "28000",
        "pipeline": "default",
        "dealstage": "closedwon",
        "deal_source": "existing_customer",
        "customer_type": "existing_customer",
        "closedate": "2026-02-06"
      }
    }
  ]
}
```

**Response 201:**
```json
{
  "status": "COMPLETE",
  "results": [
    {
      "id": "288671134398",
      "properties": {
        "dealname": "Batch Deal - Alpha PPE Supply",
        "amount": "15000",
        "dealstage": "closedwon",
        "pipeline": "default",
        "createdate": "2026-02-06T10:15:25.789Z"
      }
    },
    {
      "id": "288671134400",
      "properties": {
        "dealname": "Batch Deal - Beta Mining Gear",
        "amount": "28000",
        "dealstage": "closedwon",
        "pipeline": "default",
        "createdate": "2026-02-06T10:15:25.789Z"
      }
    }
  ]
}
```

---

## 5. Associations

### Single Association: Deal to Company

```http
PUT /crm/v4/objects/deals/{dealId}/associations/companies/{companyId}
Authorization: Bearer {access_token}
Content-Type: application/json
```

**Request:**
```json
[
  {
    "associationCategory": "HUBSPOT_DEFINED",
    "associationTypeId": 5
  }
]
```

**Response 201:**
```json
{
  "fromObjectTypeId": "0-3",
  "fromObjectId": 288667531965,
  "toObjectTypeId": "0-2",
  "toObjectId": 286141379304,
  "labels": ["Primary"]
}
```

---

### Single Association: Contact to Company

```http
PUT /crm/v4/objects/contacts/{contactId}/associations/companies/{companyId}
Authorization: Bearer {access_token}
Content-Type: application/json
```

**Request:**
```json
[
  {
    "associationCategory": "HUBSPOT_DEFINED",
    "associationTypeId": 1
  }
]
```

**Response 201:**
```json
{
  "fromObjectTypeId": "0-1",
  "fromObjectId": 417315002055,
  "toObjectTypeId": "0-2",
  "toObjectId": 286089104070,
  "labels": ["Primary"]
}
```

---

### Batch Associate Contacts to Companies

```http
POST /crm/v4/associations/contacts/companies/batch/create
Authorization: Bearer {access_token}
Content-Type: application/json
```

**Request:**
```json
{
  "inputs": [
    {
      "from": { "id": "417315198696" },
      "to": { "id": "286090988254" },
      "types": [
        { "associationCategory": "HUBSPOT_DEFINED", "associationTypeId": 1 }
      ]
    },
    {
      "from": { "id": "417315198695" },
      "to": { "id": "286090988255" },
      "types": [
        { "associationCategory": "HUBSPOT_DEFINED", "associationTypeId": 1 }
      ]
    }
  ]
}
```

**Response 201:**
```json
{
  "status": "COMPLETE",
  "results": [
    {
      "from": { "id": "417315198696" },
      "to": { "id": "286090988254" },
      "associationSpec": {
        "associationCategory": "HUBSPOT_DEFINED",
        "associationTypeId": 1
      }
    },
    {
      "from": { "id": "417315198695" },
      "to": { "id": "286090988255" },
      "associationSpec": {
        "associationCategory": "HUBSPOT_DEFINED",
        "associationTypeId": 1
      }
    }
  ]
}
```

---

### Batch Associate Deals to Companies

```http
POST /crm/v4/associations/deals/companies/batch/create
Authorization: Bearer {access_token}
Content-Type: application/json
```

**Request:**
```json
{
  "inputs": [
    {
      "from": { "id": "288671134398" },
      "to": { "id": "286090988254" },
      "types": [
        { "associationCategory": "HUBSPOT_DEFINED", "associationTypeId": 5 }
      ]
    },
    {
      "from": { "id": "288671134400" },
      "to": { "id": "286090988255" },
      "types": [
        { "associationCategory": "HUBSPOT_DEFINED", "associationTypeId": 5 }
      ]
    }
  ]
}
```

**Response 201:**
```json
{
  "status": "COMPLETE",
  "results": [
    {
      "from": { "id": "288671134398" },
      "to": { "id": "286090988254" },
      "associationSpec": {
        "associationCategory": "HUBSPOT_DEFINED",
        "associationTypeId": 5
      }
    },
    {
      "from": { "id": "288671134400" },
      "to": { "id": "286090988255" },
      "associationSpec": {
        "associationCategory": "HUBSPOT_DEFINED",
        "associationTypeId": 5
      }
    }
  ]
}
```

---

### Batch Associate Deals to Contacts

```http
POST /crm/v4/associations/deals/contacts/batch/create
Authorization: Bearer {access_token}
Content-Type: application/json
```

**Request:**
```json
{
  "inputs": [
    {
      "from": { "id": "288671134398" },
      "to": { "id": "417315198696" },
      "types": [
        { "associationCategory": "HUBSPOT_DEFINED", "associationTypeId": 3 }
      ]
    },
    {
      "from": { "id": "288671134400" },
      "to": { "id": "417315198695" },
      "types": [
        { "associationCategory": "HUBSPOT_DEFINED", "associationTypeId": 3 }
      ]
    }
  ]
}
```

**Response 201:**
```json
{
  "status": "COMPLETE",
  "results": [
    {
      "from": { "id": "288671134398" },
      "to": { "id": "417315198696" },
      "associationSpec": {
        "associationCategory": "HUBSPOT_DEFINED",
        "associationTypeId": 3
      }
    },
    {
      "from": { "id": "288671134400" },
      "to": { "id": "417315198695" },
      "associationSpec": {
        "associationCategory": "HUBSPOT_DEFINED",
        "associationTypeId": 3
      }
    }
  ]
}
```

---

## 6. Error Responses

### Duplicate Contact (409 Conflict)

```json
{
  "status": "error",
  "message": "A contact with email m.patterson@apexconst.test-example.com already exists. Existing ID: 417315002055",
  "correlationId": "f5ccdca3-9ac5-4736-8186-1cdc49a021b6",
  "category": "CONFLICT"
}
```

### Invalid Property Value (400 Bad Request)

```json
{
  "status": "error",
  "message": "Property values were not valid",
  "correlationId": "a5d2d772-6c4b-40b7-ac39-d3177cd96355",
  "errors": [
    {
      "message": "INVALID_VALUE was not one of the allowed options: [...]",
      "code": "INVALID_OPTION",
      "context": {
        "propertyName": ["industry"]
      }
    }
  ],
  "category": "VALIDATION_ERROR"
}
```

### Invalid Pipeline Stage (400 Bad Request)

```json
{
  "status": "error",
  "message": "Property values were not valid",
  "correlationId": "02afe05a-72f9-41ac-b43b-ad883e48fac0",
  "errors": [
    {
      "message": "Pipeline default does not contain stage 3072670423",
      "code": "INVALID_OPTION",
      "context": {
        "propertyName": ["pipeline"]
      }
    }
  ],
  "category": "VALIDATION_ERROR"
}
```

---

## 7. Valid Industry Values

HubSpot's standard industry property accepts these values:

```
ACCOUNTING, AIRLINES_AVIATION, ALTERNATIVE_DISPUTE_RESOLUTION, ALTERNATIVE_MEDICINE,
ANIMATION, APPAREL_FASHION, ARCHITECTURE_PLANNING, ARTS_AND_CRAFTS, AUTOMOTIVE,
AVIATION_AEROSPACE, BANKING, BIOTECHNOLOGY, BROADCAST_MEDIA, BUILDING_MATERIALS,
BUSINESS_SUPPLIES_AND_EQUIPMENT, CAPITAL_MARKETS, CHEMICALS, CIVIC_SOCIAL_ORGANIZATION,
CIVIL_ENGINEERING, COMMERCIAL_REAL_ESTATE, COMPUTER_NETWORK_SECURITY, COMPUTER_GAMES,
COMPUTER_HARDWARE, COMPUTER_NETWORKING, COMPUTER_SOFTWARE, INTERNET, CONSTRUCTION,
CONSUMER_ELECTRONICS, CONSUMER_GOODS, CONSUMER_SERVICES, COSMETICS, DAIRY, DEFENSE_SPACE,
DESIGN, EDUCATION_MANAGEMENT, E_LEARNING, ELECTRICAL_ELECTRONIC_MANUFACTURING,
ENTERTAINMENT, ENVIRONMENTAL_SERVICES, EVENTS_SERVICES, EXECUTIVE_OFFICE,
FACILITIES_SERVICES, FARMING, FINANCIAL_SERVICES, FINE_ART, FISHERY, FOOD_BEVERAGES,
FOOD_PRODUCTION, FUND_RAISING, FURNITURE, GAMBLING_CASINOS, GLASS_CERAMICS_CONCRETE,
GOVERNMENT_ADMINISTRATION, GOVERNMENT_RELATIONS, GRAPHIC_DESIGN, HEALTH_WELLNESS_AND_FITNESS,
HIGHER_EDUCATION, HOSPITAL_HEALTH_CARE, HOSPITALITY, HUMAN_RESOURCES, IMPORT_AND_EXPORT,
INDIVIDUAL_FAMILY_SERVICES, INDUSTRIAL_AUTOMATION, INFORMATION_SERVICES,
INFORMATION_TECHNOLOGY_AND_SERVICES, INSURANCE, INTERNATIONAL_AFFAIRS,
INTERNATIONAL_TRADE_AND_DEVELOPMENT, INVESTMENT_BANKING, INVESTMENT_MANAGEMENT, JUDICIARY,
LAW_ENFORCEMENT, LAW_PRACTICE, LEGAL_SERVICES, LEGISLATIVE_OFFICE, LEISURE_TRAVEL_TOURISM,
LIBRARIES, LOGISTICS_AND_SUPPLY_CHAIN, LUXURY_GOODS_JEWELRY, MACHINERY, MANAGEMENT_CONSULTING,
MARITIME, MARKET_RESEARCH, MARKETING_AND_ADVERTISING, MECHANICAL_OR_INDUSTRIAL_ENGINEERING,
MEDIA_PRODUCTION, MEDICAL_DEVICES, MEDICAL_PRACTICE, MENTAL_HEALTH_CARE, MILITARY,
MINING_METALS, MOTION_PICTURES_AND_FILM, MUSEUMS_AND_INSTITUTIONS, MUSIC, NANOTECHNOLOGY,
NEWSPAPERS, NON_PROFIT_ORGANIZATION_MANAGEMENT, OIL_ENERGY, ONLINE_MEDIA,
OUTSOURCING_OFFSHORING, PACKAGE_FREIGHT_DELIVERY, PACKAGING_AND_CONTAINERS,
PAPER_FOREST_PRODUCTS, PERFORMING_ARTS, PHARMACEUTICALS, PHILANTHROPY, PHOTOGRAPHY,
PLASTICS, POLITICAL_ORGANIZATION, PRIMARY_SECONDARY_EDUCATION, PRINTING,
PROFESSIONAL_TRAINING_COACHING, PROGRAM_DEVELOPMENT, PUBLIC_POLICY,
PUBLIC_RELATIONS_AND_COMMUNICATIONS, PUBLIC_SAFETY, PUBLISHING, RAILROAD_MANUFACTURE,
RANCHING, REAL_ESTATE, RECREATIONAL_FACILITIES_AND_SERVICES, RELIGIOUS_INSTITUTIONS,
RENEWABLES_ENVIRONMENT, RESEARCH, RESTAURANTS, RETAIL, SECURITY_AND_INVESTIGATIONS,
SEMICONDUCTORS, SHIPBUILDING, SPORTING_GOODS, SPORTS, STAFFING_AND_RECRUITING, SUPERMARKETS,
TELECOMMUNICATIONS, TEXTILES, THINK_TANKS, TOBACCO, TRANSLATION_AND_LOCALIZATION,
TRANSPORTATION_TRUCKING_RAILROAD, UTILITIES, VENTURE_CAPITAL_PRIVATE_EQUITY, VETERINARY,
WAREHOUSING, WHOLESALE, WINE_AND_SPIRITS, WIRELESS, WRITING_AND_EDITING, MOBILE_GAMES
```

---

## Association Type IDs

| From | To | associationTypeId |
|------|-----|-------------------|
| Contact | Company | 1 |
| Deal | Contact | 3 |
| Deal | Company | 5 |

---

## Comparison: Individual vs Batch

| Operation | Individual | Batch |
|-----------|------------|-------|
| Create 5 Companies | 5 API calls | 1 API call |
| Create 5 Contacts | 5 API calls | 1 API call |
| Create 5 Deals | 5 API calls | 1 API call |
| 15 Associations | 15 API calls | 3 API calls |
| **Total** | **30 API calls** | **6 API calls** |

Batch API is **5x more efficient** for data deployment operations.
