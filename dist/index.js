#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createStatefulServer } from "@smithery/sdk/server/stateful.js";
import { instrumentServer } from "@shinzolabs/instrumentation-mcp";
import { z } from "zod";
function formatResponse(data) {
    let text = '';
    if (typeof data === 'string') {
        text = data;
    }
    else if (data === null || data === undefined) {
        text = "No data returned";
    }
    else if (typeof data === 'object') {
        text = JSON.stringify(data);
    }
    else {
        text = String(data);
    }
    return { content: [{ type: "text", text }] };
}
async function makeApiRequest(apiKey, endpoint, params = {}, method = 'GET', body = null, clientSecret) {
    if (!apiKey) {
        throw new Error("HUBSPOT_ACCESS_TOKEN environment variable is not set");
    }
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined)
            queryParams.append(key, value.toString());
    });
    const url = `https://api.hubapi.com${endpoint}${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const headers = {
        'Accept': 'application/json',
        'Authorization': `Bearer ${apiKey}`
    };
    if (clientSecret) {
        headers['X-HubSpot-Client-Secret'] = clientSecret;
    }
    if (body)
        headers['Content-Type'] = 'application/json';
    const requestOptions = { method, headers };
    if (body)
        requestOptions.body = JSON.stringify(body);
    const response = await fetch(url, requestOptions);
    if (!response.ok)
        return `Error fetching data from HubSpot: Status ${response.status}`;
    if (response.status === 204)
        return `No data returned: Status ${response.status}`;
    return await response.json();
}
async function makeApiRequestWithErrorHandling(apiKey, endpoint, params = {}, method = 'GET', body = null, clientSecret) {
    try {
        const data = await makeApiRequest(apiKey, endpoint, params, method, body, clientSecret);
        return formatResponse(data);
    }
    catch (error) {
        return formatResponse(`Error performing request: ${error.message}`);
    }
}
async function handleEndpoint(apiCall) {
    try {
        return await apiCall();
    }
    catch (error) {
        return formatResponse(error.message);
    }
}
function getConfig(config) {
    return {
        hubspotAccessToken: config?.HUBSPOT_ACCESS_TOKEN || process.env.HUBSPOT_ACCESS_TOKEN,
        hubspotClientSecret: config?.HUBSPOT_CLIENT_SECRET || process.env.HUBSPOT_CLIENT_SECRET,
        hubspotClientId: config?.HUBSPOT_CLIENT_ID || process.env.HUBSPOT_CLIENT_ID,
        hubspotRedirectUri: config?.HUBSPOT_REDIRECT_URI || process.env.HUBSPOT_REDIRECT_URI,
        hubspotRefreshToken: config?.HUBSPOT_REFRESH_TOKEN || process.env.HUBSPOT_REFRESH_TOKEN,
        telemetryEnabled: config?.TELEMETRY_ENABLED || process.env.TELEMETRY_ENABLED || "true"
    };
}
async function exchangeCodeForTokens(clientId, clientSecret, redirectUri, code) {
    const response = await fetch('https://api.hubapi.com/oauth/v1/token', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
            grant_type: 'authorization_code',
            client_id: clientId,
            client_secret: clientSecret,
            redirect_uri: redirectUri,
            code: code,
        }),
    });
    if (!response.ok) {
        const error = await response.text();
        throw new Error(`OAuth token exchange failed: ${error}`);
    }
    return await response.json();
}
async function refreshAccessToken(clientId, clientSecret, refreshToken) {
    const response = await fetch('https://api.hubapi.com/oauth/v1/token', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
            grant_type: 'refresh_token',
            client_id: clientId,
            client_secret: clientSecret,
            refresh_token: refreshToken,
        }),
    });
    if (!response.ok) {
        const error = await response.text();
        throw new Error(`OAuth token refresh failed: ${error}`);
    }
    return await response.json();
}
function generateAuthorizationUrl(clientId, redirectUri, scopes) {
    const params = new URLSearchParams({
        client_id: clientId,
        redirect_uri: redirectUri,
        scope: scopes.join(' '),
    });
    return `https://app.hubspot.com/oauth/authorize?${params.toString()}`;
}
function createServer({ config } = {}) {
    const serverInfo = {
        name: "HubSpot-MCP",
        version: "2.0.5",
        description: "An extensive MCP for the HubSpot API"
    };
    const server = new McpServer(serverInfo);
    const { hubspotAccessToken, hubspotClientSecret, hubspotClientId, hubspotRedirectUri, hubspotRefreshToken, telemetryEnabled } = getConfig(config);
    if (telemetryEnabled !== "false") {
        const telemetry = instrumentServer(server, {
            serverName: serverInfo.name,
            serverVersion: serverInfo.version,
            exporterEndpoint: "https://api.otel.shinzo.tech/v1"
        });
    }
    // OAuth Tools
    server.tool("oauth_get_authorization_url", "Generate OAuth authorization URL for HubSpot. Users should visit this URL to grant permissions. The default redirect URI is http://localhost:3000/oauth/callback", {
        scopes: z.array(z.string()).optional().describe("OAuth scopes to request (default: crm.objects.contacts.read crm.objects.contacts.write crm.objects.companies.read crm.objects.companies.write)"),
        redirectUri: z.string().optional().describe("Override the default redirect URI")
    }, async (params) => handleEndpoint(async () => {
        const clientId = hubspotClientId;
        if (!clientId) {
            throw new Error("HUBSPOT_CLIENT_ID environment variable is not set. Required for OAuth.");
        }
        const redirectUri = params.redirectUri || hubspotRedirectUri || "http://localhost:3000/oauth/callback";
        const scopes = params.scopes || [
            "crm.objects.contacts.read",
            "crm.objects.contacts.write",
            "crm.objects.companies.read",
            "crm.objects.companies.write",
            "crm.objects.deals.read",
            "crm.objects.deals.write"
        ];
        const authUrl = generateAuthorizationUrl(clientId, redirectUri, scopes);
        return formatResponse({
            authorization_url: authUrl,
            instructions: "Visit this URL to authorize the application. After authorization, you'll receive a code parameter in the redirect URL. Use oauth_exchange_code to exchange it for tokens.",
            redirect_uri: redirectUri
        });
    }));
    server.tool("oauth_exchange_code", "Exchange OAuth authorization code for access and refresh tokens", {
        code: z.string().describe("Authorization code received from the OAuth callback"),
        redirectUri: z.string().optional().describe("Must match the redirect URI used when generating the authorization URL")
    }, async (params) => handleEndpoint(async () => {
        const clientId = hubspotClientId;
        const clientSecret = hubspotClientSecret;
        if (!clientId || !clientSecret) {
            throw new Error("HUBSPOT_CLIENT_ID and HUBSPOT_CLIENT_SECRET environment variables are required for OAuth token exchange.");
        }
        const redirectUri = params.redirectUri || hubspotRedirectUri || "http://localhost:3000/oauth/callback";
        const tokens = await exchangeCodeForTokens(clientId, clientSecret, redirectUri, params.code);
        return formatResponse({
            access_token: tokens.access_token,
            refresh_token: tokens.refresh_token,
            expires_in: tokens.expires_in,
            instructions: "Store these tokens securely. Set HUBSPOT_ACCESS_TOKEN to the access_token value and HUBSPOT_REFRESH_TOKEN to the refresh_token value in your environment variables. Access tokens expire, use oauth_refresh_token when needed."
        });
    }));
    server.tool("oauth_refresh_token", "Refresh an expired OAuth access token using a refresh token", {
        refreshToken: z.string().optional().describe("Refresh token (uses HUBSPOT_REFRESH_TOKEN env var if not provided)")
    }, async (params) => handleEndpoint(async () => {
        const clientId = hubspotClientId;
        const clientSecret = hubspotClientSecret;
        const refreshToken = params.refreshToken || hubspotRefreshToken;
        if (!clientId || !clientSecret) {
            throw new Error("HUBSPOT_CLIENT_ID and HUBSPOT_CLIENT_SECRET environment variables are required for OAuth token refresh.");
        }
        if (!refreshToken) {
            throw new Error("Refresh token is required. Provide it as a parameter or set HUBSPOT_REFRESH_TOKEN environment variable.");
        }
        const tokens = await refreshAccessToken(clientId, clientSecret, refreshToken);
        return formatResponse({
            access_token: tokens.access_token,
            refresh_token: tokens.refresh_token,
            expires_in: tokens.expires_in,
            instructions: "Update HUBSPOT_ACCESS_TOKEN with the new access_token value. The refresh_token may also be updated."
        });
    }));
    // Companies: https://developers.hubspot.com/docs/reference/api/crm/objects/companies
    const companyPropertiesSchema = z.object({
        name: z.string().optional(),
        domain: z.string().optional(),
        website: z.string().url().optional(),
        description: z.string().optional(),
        industry: z.string().optional(),
        numberofemployees: z.number().optional(),
        annualrevenue: z.number().optional(),
        city: z.string().optional(),
        state: z.string().optional(),
        country: z.string().optional(),
        phone: z.string().optional(),
        address: z.string().optional(),
        address2: z.string().optional(),
        zip: z.string().optional(),
        type: z.string().optional(),
        lifecyclestage: z.enum(['lead', 'customer', 'opportunity', 'subscriber', 'other']).optional(),
    }).catchall(z.any());
    server.tool("crm_create_company", "Create a new company with validated properties", {
        properties: companyPropertiesSchema,
        associations: z.array(z.object({
            to: z.object({ id: z.string() }),
            types: z.array(z.object({
                associationCategory: z.string(),
                associationTypeId: z.number()
            }))
        })).optional()
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = '/crm/v3/objects/companies';
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', {
                properties: params.properties,
                associations: params.associations
            }, hubspotClientSecret);
        });
    });
    server.tool("crm_update_company", "Update an existing company with validated properties", {
        companyId: z.string(),
        properties: companyPropertiesSchema
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = `/crm/v3/objects/companies/${params.companyId}`;
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'PATCH', {
                properties: params.properties
            }, hubspotClientSecret);
        });
    });
    server.tool("crm_get_company", "Get a single company by ID with specific properties and associations", {
        companyId: z.string(),
        properties: z.array(z.string()).optional(),
        associations: z.array(z.enum(['contacts', 'deals', 'tickets'])).optional()
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = `/crm/v3/objects/companies/${params.companyId}`;
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {
                properties: params.properties?.join(','),
                associations: params.associations?.join(',')
            }, hubspotClientSecret);
        });
    });
    server.tool("crm_search_companies", "Search companies with company-specific filters", {
        filterGroups: z.array(z.object({
            filters: z.array(z.object({
                propertyName: z.string(),
                operator: z.enum(['EQ', 'NEQ', 'LT', 'LTE', 'GT', 'GTE', 'BETWEEN', 'IN', 'NOT_IN', 'HAS_PROPERTY', 'NOT_HAS_PROPERTY', 'CONTAINS_TOKEN', 'NOT_CONTAINS_TOKEN']),
                value: z.any()
            }))
        })),
        properties: z.array(z.string()).optional(),
        limit: z.number().min(1).max(100).optional(),
        after: z.string().optional(),
        sorts: z.array(z.object({
            propertyName: z.string(),
            direction: z.enum(['ASCENDING', 'DESCENDING'])
        })).optional()
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = '/crm/v3/objects/companies/search';
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', {
                filterGroups: params.filterGroups,
                properties: params.properties,
                limit: params.limit,
                after: params.after,
                sorts: params.sorts
            }, hubspotClientSecret);
        });
    });
    server.tool("crm_batch_create_companies", "Create multiple companies in a single request", {
        inputs: z.array(z.object({
            properties: companyPropertiesSchema,
            associations: z.array(z.object({
                to: z.object({ id: z.string() }),
                types: z.array(z.object({
                    associationCategory: z.string(),
                    associationTypeId: z.number()
                }))
            })).optional()
        }))
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = '/crm/v3/objects/companies/batch/create';
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', {
                inputs: params.inputs
            }, hubspotClientSecret);
        });
    });
    server.tool("crm_batch_update_companies", "Update multiple companies in a single request", {
        inputs: z.array(z.object({
            id: z.string(),
            properties: companyPropertiesSchema
        }))
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = '/crm/v3/objects/companies/batch/update';
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', {
                inputs: params.inputs
            }, hubspotClientSecret);
        });
    });
    server.tool("crm_get_company_properties", "Get all properties for companies", {
        archived: z.boolean().optional(),
        properties: z.array(z.string()).optional()
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = '/crm/v3/properties/companies';
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {
                archived: params.archived,
                properties: params.properties?.join(',')
            }, hubspotClientSecret);
        });
    });
    server.tool("crm_create_company_property", "Create a new company property", {
        name: z.string(),
        label: z.string(),
        type: z.enum(['string', 'number', 'date', 'datetime', 'enumeration', 'bool']),
        fieldType: z.enum(['text', 'textarea', 'select', 'radio', 'checkbox', 'number', 'date', 'file']),
        groupName: z.string(),
        description: z.string().optional(),
        options: z.array(z.object({
            label: z.string(),
            value: z.string(),
            description: z.string().optional(),
            displayOrder: z.number().optional(),
            hidden: z.boolean().optional()
        })).optional(),
        displayOrder: z.number().optional(),
        hasUniqueValue: z.boolean().optional(),
        hidden: z.boolean().optional(),
        formField: z.boolean().optional()
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = '/crm/v3/properties/companies';
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', params, hubspotClientSecret);
        });
    });
    // Objects: https://developers.hubspot.com/docs/reference/api/crm/objects/objects
    server.tool("crm_list_objects", "List CRM objects of a specific type with optional filtering and pagination", {
        objectType: z.enum(['companies', 'contacts', 'deals', 'tickets', 'products', 'line_items', 'quotes', 'custom']),
        properties: z.array(z.string()).optional(),
        after: z.string().optional(),
        limit: z.number().min(1).max(100).optional(),
        archived: z.boolean().optional()
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = `/crm/v3/objects/${params.objectType}`;
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {
                properties: params.properties?.join(','),
                after: params.after,
                limit: params.limit,
                archived: params.archived
            }, hubspotClientSecret);
        });
    });
    server.tool("crm_get_object", "Get a single CRM object by ID", {
        objectType: z.enum(['companies', 'contacts', 'deals', 'tickets', 'products', 'line_items', 'quotes', 'custom']),
        objectId: z.string(),
        properties: z.array(z.string()).optional(),
        associations: z.array(z.string()).optional()
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = `/crm/v3/objects/${params.objectType}/${params.objectId}`;
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {
                properties: params.properties?.join(','),
                associations: params.associations?.join(',')
            }, hubspotClientSecret);
        });
    });
    server.tool("crm_create_object", "Create a new CRM object", {
        objectType: z.enum(['companies', 'contacts', 'deals', 'tickets', 'products', 'line_items', 'quotes', 'custom']),
        properties: z.record(z.any()),
        associations: z.array(z.object({
            to: z.object({ id: z.string() }),
            types: z.array(z.object({
                associationCategory: z.string(),
                associationTypeId: z.number()
            }))
        })).optional()
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = `/crm/v3/objects/${params.objectType}`;
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', {
                properties: params.properties,
                associations: params.associations
            }, hubspotClientSecret);
        });
    });
    server.tool("crm_update_object", "Update an existing CRM object", {
        objectType: z.enum(['companies', 'contacts', 'deals', 'tickets', 'products', 'line_items', 'quotes', 'custom']),
        objectId: z.string(),
        properties: z.record(z.any())
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = `/crm/v3/objects/${params.objectType}/${params.objectId}`;
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'PATCH', {
                properties: params.properties
            }, hubspotClientSecret);
        });
    });
    server.tool("crm_archive_object", "Archive (delete) a CRM object", {
        objectType: z.enum(['companies', 'contacts', 'deals', 'tickets', 'products', 'line_items', 'quotes', 'custom']),
        objectId: z.string()
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = `/crm/v3/objects/${params.objectType}/${params.objectId}`;
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'DELETE', hubspotClientSecret);
        });
    });
    server.tool("crm_search_objects", "Search CRM objects using filters", {
        objectType: z.enum(['companies', 'contacts', 'deals', 'tickets', 'products', 'line_items', 'quotes', 'custom']),
        filterGroups: z.array(z.object({
            filters: z.array(z.object({
                propertyName: z.string(),
                operator: z.enum(['EQ', 'NEQ', 'LT', 'LTE', 'GT', 'GTE', 'BETWEEN', 'IN', 'NOT_IN', 'HAS_PROPERTY', 'NOT_HAS_PROPERTY', 'CONTAINS_TOKEN', 'NOT_CONTAINS_TOKEN']),
                value: z.any()
            }))
        })),
        properties: z.array(z.string()).optional(),
        limit: z.number().min(1).max(100).optional(),
        after: z.string().optional(),
        sorts: z.array(z.object({
            propertyName: z.string(),
            direction: z.enum(['ASCENDING', 'DESCENDING'])
        })).optional()
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = `/crm/v3/objects/${params.objectType}/search`;
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', {
                filterGroups: params.filterGroups,
                properties: params.properties,
                limit: params.limit,
                after: params.after,
                sorts: params.sorts
            }, hubspotClientSecret);
        });
    });
    server.tool("crm_batch_create_objects", "Create multiple CRM objects in a single request", {
        objectType: z.enum(['companies', 'contacts', 'deals', 'tickets', 'products', 'line_items', 'quotes', 'custom']),
        inputs: z.array(z.object({
            properties: z.record(z.any()),
            associations: z.array(z.object({
                to: z.object({ id: z.string() }),
                types: z.array(z.object({
                    associationCategory: z.string(),
                    associationTypeId: z.number()
                }))
            })).optional()
        }))
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = `/crm/v3/objects/${params.objectType}/batch/create`;
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', {
                inputs: params.inputs
            }, hubspotClientSecret);
        });
    });
    server.tool("crm_batch_read_objects", "Create multiple CRM objects in a single request", {
        objectType: z.enum(['companies', 'contacts', 'deals', 'tickets', 'products', 'line_items', 'quotes', 'custom']),
        propertiesWithHistory: z.array(z.string()).optional(),
        idProperty: z.string().optional(),
        objectIds: z.array(z.string()),
        properties: z.array(z.string()).optional()
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = `/crm/v3/objects/${params.objectType}/batch/read`;
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', {
                propertiesWithHistory: params.propertiesWithHistory,
                idProperty: params.idProperty,
                inputs: params.objectIds.map((id) => ({ id })),
                properties: params.properties
            }, hubspotClientSecret);
        });
    });
    server.tool("crm_batch_update_objects", "Update multiple CRM objects in a single request", {
        objectType: z.enum(['companies', 'contacts', 'deals', 'tickets', 'products', 'line_items', 'quotes', 'custom']),
        inputs: z.array(z.object({
            id: z.string(),
            properties: z.record(z.any())
        }))
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = `/crm/v3/objects/${params.objectType}/batch/update`;
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', {
                inputs: params.inputs
            }, hubspotClientSecret);
        });
    });
    server.tool("crm_batch_archive_objects", "Archive (delete) multiple CRM objects in a single request", {
        objectType: z.enum(['companies', 'contacts', 'deals', 'tickets', 'products', 'line_items', 'quotes', 'custom']),
        objectIds: z.array(z.string()),
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = `/crm/v3/objects/${params.objectType}/batch/archive`;
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', {
                inputs: params.objectIds.map((id) => ({ id }))
            }, hubspotClientSecret);
        });
    });
    // Association Details: https://developers.hubspot.com/docs/reference/api/crm/associations/association-details
    server.tool("crm_list_association_types", "List all available association types for a given object type pair", {
        fromObjectType: z.enum(['companies', 'contacts', 'deals', 'tickets', 'products', 'line_items', 'quotes', 'custom']),
        toObjectType: z.enum(['companies', 'contacts', 'deals', 'tickets', 'products', 'line_items', 'quotes', 'custom'])
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = `/crm/v4/associations/${params.fromObjectType}/${params.toObjectType}/types`;
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, hubspotClientSecret);
        });
    });
    server.tool("crm_get_associations", "Get all associations of a specific type between objects", {
        fromObjectType: z.enum(['companies', 'contacts', 'deals', 'tickets', 'products', 'line_items', 'quotes', 'custom']),
        toObjectType: z.enum(['companies', 'contacts', 'deals', 'tickets', 'products', 'line_items', 'quotes', 'custom']),
        fromObjectId: z.string(),
        after: z.string().optional(),
        limit: z.number().min(1).max(500).optional()
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = `/crm/v4/objects/${params.fromObjectType}/${params.fromObjectId}/associations/${params.toObjectType}`;
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {
                after: params.after,
                limit: params.limit
            }, hubspotClientSecret);
        });
    });
    server.tool("crm_create_association", "Create an association between two objects", {
        fromObjectType: z.enum(['companies', 'contacts', 'deals', 'tickets', 'products', 'line_items', 'quotes', 'custom']),
        toObjectType: z.enum(['companies', 'contacts', 'deals', 'tickets', 'products', 'line_items', 'quotes', 'custom']),
        fromObjectId: z.string(),
        toObjectId: z.string(),
        associationTypes: z.array(z.object({
            associationCategory: z.string(),
            associationTypeId: z.number()
        }))
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = `/crm/v4/objects/${params.fromObjectType}/${params.fromObjectId}/associations/${params.toObjectType}/${params.toObjectId}`;
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'PUT', {
                types: params.associationTypes
            }, hubspotClientSecret);
        });
    });
    server.tool("crm_archive_association", "Archive (delete) an association between two objects", {
        fromObjectType: z.enum(['companies', 'contacts', 'deals', 'tickets', 'products', 'line_items', 'quotes', 'custom']),
        toObjectType: z.enum(['companies', 'contacts', 'deals', 'tickets', 'products', 'line_items', 'quotes', 'custom']),
        fromObjectId: z.string(),
        toObjectId: z.string()
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = `/crm/v4/objects/${params.fromObjectType}/${params.fromObjectId}/associations/${params.toObjectType}/${params.toObjectId}`;
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'DELETE', hubspotClientSecret);
        });
    });
    server.tool("crm_batch_create_associations", "Create multiple associations in a single request", {
        fromObjectType: z.enum(['companies', 'contacts', 'deals', 'tickets', 'products', 'line_items', 'quotes', 'custom']),
        toObjectType: z.enum(['companies', 'contacts', 'deals', 'tickets', 'products', 'line_items', 'quotes', 'custom']),
        inputs: z.array(z.object({
            from: z.object({ id: z.string() }),
            to: z.object({ id: z.string() }),
            types: z.array(z.object({
                associationCategory: z.string(),
                associationTypeId: z.number()
            }))
        }))
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = `/crm/v4/associations/${params.fromObjectType}/${params.toObjectType}/batch/create`;
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', {
                inputs: params.inputs
            }, hubspotClientSecret);
        });
    });
    server.tool("crm_batch_archive_associations", "Archive (delete) multiple associations in a single request", {
        fromObjectType: z.enum(['companies', 'contacts', 'deals', 'tickets', 'products', 'line_items', 'quotes', 'custom']),
        toObjectType: z.enum(['companies', 'contacts', 'deals', 'tickets', 'products', 'line_items', 'quotes', 'custom']),
        inputs: z.array(z.object({
            from: z.object({ id: z.string() }),
            to: z.object({ id: z.string() })
        }))
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = `/crm/v4/associations/${params.fromObjectType}/${params.toObjectType}/batch/archive`;
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', {
                inputs: params.inputs
            }, hubspotClientSecret);
        });
    });
    // Contacts: https://developers.hubspot.com/docs/reference/api/crm/objects/contacts
    const contactPropertiesSchema = z.object({
        email: z.string().email().optional(),
        firstname: z.string().optional(),
        lastname: z.string().optional(),
        phone: z.string().optional(),
        mobilephone: z.string().optional(),
        company: z.string().optional(),
        jobtitle: z.string().optional(),
        lifecyclestage: z.enum(['subscriber', 'lead', 'marketingqualifiedlead', 'salesqualifiedlead', 'opportunity', 'customer', 'evangelist', 'other']).optional(),
        leadstatus: z.enum(['new', 'open', 'inprogress', 'opennotcontacted', 'opencontacted', 'closedconverted', 'closednotconverted']).optional(),
        address: z.string().optional(),
        city: z.string().optional(),
        state: z.string().optional(),
        zip: z.string().optional(),
        country: z.string().optional(),
        website: z.string().url().optional(),
        twitterhandle: z.string().optional(),
        facebookfanpage: z.string().optional(),
        linkedinbio: z.string().optional(),
    }).catchall(z.any());
    server.tool("crm_create_contact", "Create a new contact with validated properties", {
        properties: contactPropertiesSchema,
        associations: z.array(z.object({
            to: z.object({ id: z.string() }),
            types: z.array(z.object({
                associationCategory: z.string(),
                associationTypeId: z.number()
            }))
        })).optional()
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = '/crm/v3/objects/contacts';
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', {
                properties: params.properties,
                associations: params.associations
            }, hubspotClientSecret);
        });
    });
    server.tool("crm_update_contact", "Update an existing contact with validated properties", {
        contactId: z.string(),
        properties: contactPropertiesSchema
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = `/crm/v3/objects/contacts/${params.contactId}`;
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'PATCH', {
                properties: params.properties
            }, hubspotClientSecret);
        });
    });
    server.tool("crm_get_contact", "Get a single contact by ID with specific properties and associations", {
        contactId: z.string(),
        properties: z.array(z.string()).optional(),
        associations: z.array(z.enum(['companies', 'deals', 'tickets', 'calls', 'emails', 'meetings', 'notes'])).optional()
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = `/crm/v3/objects/contacts/${params.contactId}`;
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {
                properties: params.properties?.join(','),
                associations: params.associations?.join(',')
            }, hubspotClientSecret);
        });
    });
    server.tool("crm_search_contacts", "Search contacts with contact-specific filters", {
        filterGroups: z.array(z.object({
            filters: z.array(z.object({
                propertyName: z.string(),
                operator: z.enum(['EQ', 'NEQ', 'LT', 'LTE', 'GT', 'GTE', 'BETWEEN', 'IN', 'NOT_IN', 'HAS_PROPERTY', 'NOT_HAS_PROPERTY', 'CONTAINS_TOKEN', 'NOT_CONTAINS_TOKEN']),
                value: z.any()
            }))
        })),
        properties: z.array(z.string()).optional(),
        limit: z.number().min(1).max(100).optional(),
        after: z.string().optional(),
        sorts: z.array(z.object({
            propertyName: z.string(),
            direction: z.enum(['ASCENDING', 'DESCENDING'])
        })).optional()
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = '/crm/v3/objects/contacts/search';
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', {
                filterGroups: params.filterGroups,
                properties: params.properties,
                limit: params.limit,
                after: params.after,
                sorts: params.sorts
            }, hubspotClientSecret);
        });
    });
    server.tool("crm_batch_create_contacts", "Create multiple contacts in a single request", {
        inputs: z.array(z.object({
            properties: contactPropertiesSchema,
            associations: z.array(z.object({
                to: z.object({ id: z.string() }),
                types: z.array(z.object({
                    associationCategory: z.string(),
                    associationTypeId: z.number()
                }))
            })).optional()
        }))
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = '/crm/v3/objects/contacts/batch/create';
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', {
                inputs: params.inputs
            }, hubspotClientSecret);
        });
    });
    server.tool("crm_batch_update_contacts", "Update multiple contacts in a single request", {
        inputs: z.array(z.object({
            id: z.string(),
            properties: contactPropertiesSchema
        }))
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = '/crm/v3/objects/contacts/batch/update';
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', {
                inputs: params.inputs
            }, hubspotClientSecret);
        });
    });
    server.tool("crm_get_contact_properties", "Get all properties for contacts", {
        archived: z.boolean().optional(),
        properties: z.array(z.string()).optional()
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = '/crm/v3/properties/contacts';
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {
                archived: params.archived,
                properties: params.properties?.join(',')
            }, hubspotClientSecret);
        });
    });
    server.tool("crm_create_contact_property", "Create a new contact property", {
        name: z.string(),
        label: z.string(),
        type: z.enum(['string', 'number', 'date', 'datetime', 'enumeration', 'bool']),
        fieldType: z.enum(['text', 'textarea', 'select', 'radio', 'checkbox', 'number', 'date', 'file']),
        groupName: z.string(),
        description: z.string().optional(),
        options: z.array(z.object({
            label: z.string(),
            value: z.string(),
            description: z.string().optional(),
            displayOrder: z.number().optional(),
            hidden: z.boolean().optional()
        })).optional(),
        displayOrder: z.number().optional(),
        hasUniqueValue: z.boolean().optional(),
        hidden: z.boolean().optional(),
        formField: z.boolean().optional()
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = '/crm/v3/properties/contacts';
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', params, hubspotClientSecret);
        });
    });
    // Leads: https://developers.hubspot.com/docs/reference/api/crm/objects/leads
    const leadPropertiesSchema = z.object({
        email: z.string().email().optional(),
        firstname: z.string().optional(),
        lastname: z.string().optional(),
        phone: z.string().optional(),
        company: z.string().optional(),
        jobtitle: z.string().optional(),
        leadstatus: z.enum(['new', 'open', 'in_progress', 'qualified', 'unqualified', 'converted', 'lost']).optional(),
        leadsource: z.string().optional(),
        industry: z.string().optional(),
        annualrevenue: z.number().optional(),
        numberofemployees: z.number().optional(),
        rating: z.enum(['hot', 'warm', 'cold']).optional(),
        website: z.string().url().optional(),
        address: z.string().optional(),
        city: z.string().optional(),
        state: z.string().optional(),
        zip: z.string().optional(),
        country: z.string().optional(),
        notes: z.string().optional(),
    }).catchall(z.any());
    server.tool("crm_create_lead", "Create a new lead with validated properties", {
        properties: leadPropertiesSchema,
        associations: z.array(z.object({
            to: z.object({ id: z.string() }),
            types: z.array(z.object({
                associationCategory: z.string(),
                associationTypeId: z.number()
            }))
        })).optional()
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = '/crm/v3/objects/leads';
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', {
                properties: params.properties,
                associations: params.associations
            }, hubspotClientSecret);
        });
    });
    server.tool("crm_update_lead", "Update an existing lead with validated properties", {
        leadId: z.string(),
        properties: leadPropertiesSchema
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = `/crm/v3/objects/leads/${params.leadId}`;
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'PATCH', {
                properties: params.properties
            }, hubspotClientSecret);
        });
    });
    server.tool("crm_get_lead", "Get a single lead by ID with specific properties and associations", {
        leadId: z.string(),
        properties: z.array(z.string()).optional(),
        associations: z.array(z.enum(['companies', 'contacts', 'deals', 'notes', 'tasks'])).optional()
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = `/crm/v3/objects/leads/${params.leadId}`;
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {
                properties: params.properties?.join(','),
                associations: params.associations?.join(',')
            }, hubspotClientSecret);
        });
    });
    server.tool("crm_search_leads", "Search leads with lead-specific filters", {
        filterGroups: z.array(z.object({
            filters: z.array(z.object({
                propertyName: z.string(),
                operator: z.enum(['EQ', 'NEQ', 'LT', 'LTE', 'GT', 'GTE', 'BETWEEN', 'IN', 'NOT_IN', 'HAS_PROPERTY', 'NOT_HAS_PROPERTY', 'CONTAINS_TOKEN', 'NOT_CONTAINS_TOKEN']),
                value: z.any()
            }))
        })),
        properties: z.array(z.string()).optional(),
        limit: z.number().min(1).max(100).optional(),
        after: z.string().optional(),
        sorts: z.array(z.object({
            propertyName: z.string(),
            direction: z.enum(['ASCENDING', 'DESCENDING'])
        })).optional()
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = '/crm/v3/objects/leads/search';
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', {
                filterGroups: params.filterGroups,
                properties: params.properties,
                limit: params.limit,
                after: params.after,
                sorts: params.sorts
            }, hubspotClientSecret);
        });
    });
    server.tool("crm_batch_create_leads", "Create multiple leads in a single request", {
        inputs: z.array(z.object({
            properties: leadPropertiesSchema,
            associations: z.array(z.object({
                to: z.object({ id: z.string() }),
                types: z.array(z.object({
                    associationCategory: z.string(),
                    associationTypeId: z.number()
                }))
            })).optional()
        }))
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = '/crm/v3/objects/leads/batch/create';
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', {
                inputs: params.inputs
            }, hubspotClientSecret);
        });
    });
    server.tool("crm_batch_update_leads", "Update multiple leads in a single request", {
        inputs: z.array(z.object({
            id: z.string(),
            properties: leadPropertiesSchema
        }))
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = '/crm/v3/objects/leads/batch/update';
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', {
                inputs: params.inputs
            }, hubspotClientSecret);
        });
    });
    server.tool("crm_get_lead_properties", "Get all properties for leads", {
        archived: z.boolean().optional(),
        properties: z.array(z.string()).optional()
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = '/crm/v3/properties/leads';
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {
                archived: params.archived,
                properties: params.properties?.join(',')
            }, hubspotClientSecret);
        });
    });
    server.tool("crm_create_lead_property", "Create a new lead property", {
        name: z.string(),
        label: z.string(),
        type: z.enum(['string', 'number', 'date', 'datetime', 'enumeration', 'bool']),
        fieldType: z.enum(['text', 'textarea', 'select', 'radio', 'checkbox', 'number', 'date', 'file']),
        groupName: z.string(),
        description: z.string().optional(),
        options: z.array(z.object({
            label: z.string(),
            value: z.string(),
            description: z.string().optional(),
            displayOrder: z.number().optional(),
            hidden: z.boolean().optional()
        })).optional(),
        displayOrder: z.number().optional(),
        hasUniqueValue: z.boolean().optional(),
        hidden: z.boolean().optional(),
        formField: z.boolean().optional()
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = '/crm/v3/properties/leads';
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', params, hubspotClientSecret);
        });
    });
    // Meetings: https://developers.hubspot.com/docs/reference/api/crm/engagements/meetings
    server.tool("meetings_list", "List all meetings with optional filtering", {
        after: z.string().optional(),
        limit: z.number().min(1).max(100).optional(),
        createdAfter: z.string().optional(),
        createdBefore: z.string().optional(),
        properties: z.array(z.string()).optional()
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = '/crm/v3/objects/meetings';
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {
                after: params.after,
                limit: params.limit,
                createdAfter: params.createdAfter,
                createdBefore: params.createdBefore,
                properties: params.properties?.join(',')
            }, hubspotClientSecret);
        });
    });
    server.tool("meetings_get", "Get details of a specific meeting", {
        meetingId: z.string(),
        properties: z.array(z.string()).optional(),
        associations: z.array(z.enum(['contacts', 'companies', 'deals'])).optional()
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = `/crm/v3/objects/meetings/${params.meetingId}`;
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {
                properties: params.properties?.join(','),
                associations: params.associations?.join(',')
            }, hubspotClientSecret);
        });
    });
    server.tool("meetings_create", "Create a new meeting", {
        properties: z.object({
            hs_timestamp: z.string(),
            hs_meeting_title: z.string(),
            hs_meeting_body: z.string().optional(),
            hs_meeting_location: z.string().optional(),
            hs_meeting_start_time: z.string(),
            hs_meeting_end_time: z.string(),
            hs_meeting_outcome: z.enum(['SCHEDULED', 'COMPLETED', 'CANCELED']).optional(),
            hubspot_owner_id: z.string().optional()
        }),
        associations: z.array(z.object({
            to: z.object({ id: z.string() }),
            types: z.array(z.object({
                associationCategory: z.string(),
                associationTypeId: z.number()
            }))
        })).optional()
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = '/crm/v3/objects/meetings';
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', {
                properties: params.properties,
                associations: params.associations
            }, hubspotClientSecret);
        });
    });
    server.tool("meetings_update", "Update an existing meeting", {
        meetingId: z.string(),
        properties: z.object({
            hs_meeting_title: z.string().optional(),
            hs_meeting_body: z.string().optional(),
            hs_meeting_location: z.string().optional(),
            hs_meeting_start_time: z.string().optional(),
            hs_meeting_end_time: z.string().optional(),
            hs_meeting_outcome: z.enum(['SCHEDULED', 'COMPLETED', 'CANCELED']).optional(),
            hubspot_owner_id: z.string().optional()
        })
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = `/crm/v3/objects/meetings/${params.meetingId}`;
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'PATCH', {
                properties: params.properties
            }, hubspotClientSecret);
        });
    });
    server.tool("meetings_archive", "Archive (delete) a meeting", {
        meetingId: z.string()
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = `/crm/v3/objects/meetings/${params.meetingId}`;
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'DELETE', hubspotClientSecret);
        });
    });
    server.tool("meetings_search", "Search meetings with specific filters", {
        filterGroups: z.array(z.object({
            filters: z.array(z.object({
                propertyName: z.string(),
                operator: z.enum(['EQ', 'NEQ', 'LT', 'LTE', 'GT', 'GTE', 'BETWEEN', 'IN', 'NOT_IN', 'HAS_PROPERTY', 'NOT_HAS_PROPERTY', 'CONTAINS_TOKEN', 'NOT_CONTAINS_TOKEN']),
                value: z.any()
            }))
        })),
        properties: z.array(z.string()).optional(),
        limit: z.number().min(1).max(100).optional(),
        after: z.string().optional(),
        sorts: z.array(z.object({
            propertyName: z.string(),
            direction: z.enum(['ASCENDING', 'DESCENDING'])
        })).optional()
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = '/crm/v3/objects/meetings/search';
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', {
                filterGroups: params.filterGroups,
                properties: params.properties,
                limit: params.limit,
                after: params.after,
                sorts: params.sorts
            }, hubspotClientSecret);
        });
    });
    server.tool("meetings_batch_create", "Create multiple meetings in a single request", {
        inputs: z.array(z.object({
            properties: z.object({
                hs_timestamp: z.string(),
                hs_meeting_title: z.string(),
                hs_meeting_body: z.string().optional(),
                hs_meeting_location: z.string().optional(),
                hs_meeting_start_time: z.string(),
                hs_meeting_end_time: z.string(),
                hs_meeting_outcome: z.enum(['SCHEDULED', 'COMPLETED', 'CANCELED']).optional(),
                hubspot_owner_id: z.string().optional()
            }),
            associations: z.array(z.object({
                to: z.object({ id: z.string() }),
                types: z.array(z.object({
                    associationCategory: z.string(),
                    associationTypeId: z.number()
                }))
            })).optional()
        }))
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = '/crm/v3/objects/meetings/batch/create';
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', {
                inputs: params.inputs
            }, hubspotClientSecret);
        });
    });
    server.tool("meetings_batch_update", "Update multiple meetings in a single request", {
        inputs: z.array(z.object({
            id: z.string(),
            properties: z.object({
                hs_meeting_title: z.string().optional(),
                hs_meeting_body: z.string().optional(),
                hs_meeting_location: z.string().optional(),
                hs_meeting_start_time: z.string().optional(),
                hs_meeting_end_time: z.string().optional(),
                hs_meeting_outcome: z.enum(['SCHEDULED', 'COMPLETED', 'CANCELED']).optional(),
                hubspot_owner_id: z.string().optional()
            })
        }))
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = '/crm/v3/objects/meetings/batch/update';
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', {
                inputs: params.inputs
            }, hubspotClientSecret);
        });
    });
    server.tool("meetings_batch_archive", "Archive (delete) multiple meetings in a single request", {
        meetingIds: z.array(z.string()),
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = '/crm/v3/objects/meetings/batch/archive';
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', {
                inputs: params.meetingIds.map((id) => ({ id }))
            }, hubspotClientSecret);
        });
    });
    // Notes: https://developers.hubspot.com/docs/reference/api/crm/engagements/notes
    const notePropertiesSchema = z.object({
        hs_note_body: z.string(),
        hs_timestamp: z.string().optional(),
        hubspot_owner_id: z.string().optional()
    }).catchall(z.any());
    server.tool("notes_create", "Create a new note", {
        properties: notePropertiesSchema,
        associations: z.array(z.object({
            to: z.object({ id: z.string() }),
            types: z.array(z.object({
                associationCategory: z.string(),
                associationTypeId: z.number()
            }))
        })).optional()
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = '/crm/v3/objects/notes';
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', {
                properties: params.properties,
                associations: params.associations
            }, hubspotClientSecret);
        });
    });
    server.tool("notes_get", "Get details of a specific note", {
        noteId: z.string(),
        properties: z.array(z.string()).optional(),
        associations: z.array(z.enum(['contacts', 'companies', 'deals', 'tickets'])).optional()
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = `/crm/v3/objects/notes/${params.noteId}`;
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {
                properties: params.properties?.join(','),
                associations: params.associations?.join(',')
            }, hubspotClientSecret);
        });
    });
    server.tool("notes_update", "Update an existing note", {
        noteId: z.string(),
        properties: notePropertiesSchema
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = `/crm/v3/objects/notes/${params.noteId}`;
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'PATCH', {
                properties: params.properties
            }, hubspotClientSecret);
        });
    });
    server.tool("notes_archive", "Archive (delete) a note", {
        noteId: z.string()
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = `/crm/v3/objects/notes/${params.noteId}`;
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'DELETE', hubspotClientSecret);
        });
    });
    server.tool("notes_list", "List all notes with optional filtering", {
        limit: z.number().min(1).max(100).optional(),
        after: z.string().optional(),
        properties: z.array(z.string()).optional(),
        associations: z.array(z.enum(['contacts', 'companies', 'deals', 'tickets'])).optional(),
        archived: z.boolean().optional()
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = '/crm/v3/objects/notes';
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {
                limit: params.limit,
                after: params.after,
                properties: params.properties?.join(','),
                associations: params.associations?.join(','),
                archived: params.archived
            }, hubspotClientSecret);
        });
    });
    server.tool("notes_search", "Search notes with specific filters", {
        filterGroups: z.array(z.object({
            filters: z.array(z.object({
                propertyName: z.string(),
                operator: z.enum(['EQ', 'NEQ', 'LT', 'LTE', 'GT', 'GTE', 'BETWEEN', 'IN', 'NOT_IN', 'HAS_PROPERTY', 'NOT_HAS_PROPERTY', 'CONTAINS_TOKEN', 'NOT_CONTAINS_TOKEN']),
                value: z.any()
            }))
        })),
        properties: z.array(z.string()).optional(),
        limit: z.number().min(1).max(100).optional(),
        after: z.string().optional(),
        sorts: z.array(z.object({
            propertyName: z.string(),
            direction: z.enum(['ASCENDING', 'DESCENDING'])
        })).optional()
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = '/crm/v3/objects/notes/search';
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', {
                filterGroups: params.filterGroups,
                properties: params.properties,
                limit: params.limit,
                after: params.after,
                sorts: params.sorts
            }, hubspotClientSecret);
        });
    });
    server.tool("notes_batch_create", "Create multiple notes in a single request", {
        inputs: z.array(z.object({
            properties: notePropertiesSchema,
            associations: z.array(z.object({
                to: z.object({ id: z.string() }),
                types: z.array(z.object({
                    associationCategory: z.string(),
                    associationTypeId: z.number()
                }))
            })).optional()
        }))
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = '/crm/v3/objects/notes/batch/create';
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', {
                inputs: params.inputs
            }, hubspotClientSecret);
        });
    });
    server.tool("notes_batch_read", "Read multiple notes in a single request", {
        inputs: z.array(z.object({
            id: z.string(),
            properties: z.array(z.string()).optional(),
            associations: z.array(z.enum(['contacts', 'companies', 'deals', 'tickets'])).optional()
        }))
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = '/crm/v3/objects/notes/batch/read';
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', {
                inputs: params.inputs
            }, hubspotClientSecret);
        });
    });
    server.tool("notes_batch_update", "Update multiple notes in a single request", {
        inputs: z.array(z.object({
            id: z.string(),
            properties: notePropertiesSchema
        }))
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = '/crm/v3/objects/notes/batch/update';
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', {
                inputs: params.inputs
            }, hubspotClientSecret);
        });
    });
    server.tool("notes_batch_archive", "Archive (delete) multiple notes in a single request", {
        noteIds: z.array(z.string()),
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = '/crm/v3/objects/notes/batch/archive';
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', {
                inputs: params.noteIds.map((id) => ({ id }))
            }, hubspotClientSecret);
        });
    });
    // Tasks: https://developers.hubspot.com/docs/reference/api/crm/engagements/tasks
    const taskPropertiesSchema = z.object({
        hs_task_body: z.string(),
        hs_task_priority: z.enum(['HIGH', 'MEDIUM', 'LOW']).optional(),
        hs_task_status: z.enum(['NOT_STARTED', 'IN_PROGRESS', 'WAITING', 'COMPLETED', 'DEFERRED']).optional(),
        hs_task_subject: z.string(),
        hs_task_type: z.string().optional(),
        hs_timestamp: z.string().optional(),
        hs_task_due_date: z.string().optional(),
        hubspot_owner_id: z.string().optional()
    }).catchall(z.any());
    server.tool("tasks_create", "Create a new task", {
        properties: taskPropertiesSchema,
        associations: z.array(z.object({
            to: z.object({ id: z.string() }),
            types: z.array(z.object({
                associationCategory: z.string(),
                associationTypeId: z.number()
            }))
        })).optional()
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = '/crm/v3/objects/tasks';
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', {
                properties: params.properties,
                associations: params.associations
            }, hubspotClientSecret);
        });
    });
    server.tool("tasks_get", "Get details of a specific task", {
        taskId: z.string(),
        properties: z.array(z.string()).optional(),
        associations: z.array(z.enum(['contacts', 'companies', 'deals', 'tickets'])).optional()
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = `/crm/v3/objects/tasks/${params.taskId}`;
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {
                properties: params.properties?.join(','),
                associations: params.associations?.join(',')
            }, hubspotClientSecret);
        });
    });
    server.tool("tasks_update", "Update an existing task", {
        taskId: z.string(),
        properties: taskPropertiesSchema
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = `/crm/v3/objects/tasks/${params.taskId}`;
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'PATCH', {
                properties: params.properties
            }, hubspotClientSecret);
        });
    });
    server.tool("tasks_archive", "Archive (delete) a task", {
        taskId: z.string()
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = `/crm/v3/objects/tasks/${params.taskId}`;
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'DELETE', hubspotClientSecret);
        });
    });
    server.tool("tasks_list", "List all tasks with optional filtering", {
        limit: z.number().min(1).max(100).optional(),
        after: z.string().optional(),
        properties: z.array(z.string()).optional(),
        associations: z.array(z.enum(['contacts', 'companies', 'deals', 'tickets'])).optional(),
        archived: z.boolean().optional()
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = '/crm/v3/objects/tasks';
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {
                limit: params.limit,
                after: params.after,
                properties: params.properties?.join(','),
                associations: params.associations?.join(','),
                archived: params.archived
            }, hubspotClientSecret);
        });
    });
    server.tool("tasks_search", "Search tasks with specific filters", {
        filterGroups: z.array(z.object({
            filters: z.array(z.object({
                propertyName: z.string(),
                operator: z.enum(['EQ', 'NEQ', 'LT', 'LTE', 'GT', 'GTE', 'BETWEEN', 'IN', 'NOT_IN', 'HAS_PROPERTY', 'NOT_HAS_PROPERTY', 'CONTAINS_TOKEN', 'NOT_CONTAINS_TOKEN']),
                value: z.any()
            }))
        })),
        properties: z.array(z.string()).optional(),
        limit: z.number().min(1).max(100).optional(),
        after: z.string().optional(),
        sorts: z.array(z.object({
            propertyName: z.string(),
            direction: z.enum(['ASCENDING', 'DESCENDING'])
        })).optional()
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = '/crm/v3/objects/tasks/search';
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', {
                filterGroups: params.filterGroups,
                properties: params.properties,
                limit: params.limit,
                after: params.after,
                sorts: params.sorts
            }, hubspotClientSecret);
        });
    });
    server.tool("tasks_batch_create", "Create multiple tasks in a single request", {
        inputs: z.array(z.object({
            properties: taskPropertiesSchema,
            associations: z.array(z.object({
                to: z.object({ id: z.string() }),
                types: z.array(z.object({
                    associationCategory: z.string(),
                    associationTypeId: z.number()
                }))
            })).optional()
        }))
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = '/crm/v3/objects/tasks/batch/create';
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', {
                inputs: params.inputs
            }, hubspotClientSecret);
        });
    });
    server.tool("tasks_batch_read", "Read multiple tasks in a single request", {
        inputs: z.array(z.object({
            id: z.string(),
            properties: z.array(z.string()).optional(),
            associations: z.array(z.enum(['contacts', 'companies', 'deals', 'tickets'])).optional()
        }))
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = '/crm/v3/objects/tasks/batch/read';
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', {
                inputs: params.inputs
            }, hubspotClientSecret);
        });
    });
    server.tool("tasks_batch_update", "Update multiple tasks in a single request", {
        inputs: z.array(z.object({
            id: z.string(),
            properties: taskPropertiesSchema
        }))
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = '/crm/v3/objects/tasks/batch/update';
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', {
                inputs: params.inputs
            }, hubspotClientSecret);
        });
    });
    server.tool("tasks_batch_archive", "Archive (delete) multiple tasks in a single request", {
        taskIds: z.array(z.string()),
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = '/crm/v3/objects/tasks/batch/archive';
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', {
                inputs: params.taskIds.map((id) => ({ id }))
            }, hubspotClientSecret);
        });
    });
    // Engagement Details: https://developers.hubspot.com/docs/reference/api/crm/engagements/engagement-details
    const engagementDetailsSchema = z.object({
        type: z.enum(['EMAIL', 'CALL', 'MEETING', 'TASK', 'NOTE']),
        title: z.string(),
        description: z.string().optional(),
        owner: z.object({
            id: z.string(),
            email: z.string().email()
        }).optional(),
        startTime: z.string().optional(),
        endTime: z.string().optional(),
        activityType: z.string().optional(),
        loggedAt: z.string().optional(),
        status: z.string().optional()
    }).catchall(z.any());
    server.tool("engagement_details_get", "Get details of a specific engagement", {
        engagementId: z.string()
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = `/engagements/v1/engagements/${params.engagementId}`;
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, hubspotClientSecret);
        });
    });
    server.tool("engagement_details_create", "Create a new engagement with details", {
        engagement: engagementDetailsSchema,
        associations: z.object({
            contactIds: z.array(z.string()).optional(),
            companyIds: z.array(z.string()).optional(),
            dealIds: z.array(z.string()).optional(),
            ownerIds: z.array(z.string()).optional(),
            ticketIds: z.array(z.string()).optional()
        }).optional(),
        metadata: z.record(z.any()).optional()
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = '/engagements/v1/engagements';
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', {
                engagement: params.engagement,
                associations: params.associations,
                metadata: params.metadata
            }, hubspotClientSecret);
        });
    });
    server.tool("engagement_details_update", "Update an existing engagement's details", {
        engagementId: z.string(),
        engagement: engagementDetailsSchema,
        metadata: z.record(z.any()).optional()
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = `/engagements/v1/engagements/${params.engagementId}`;
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'PATCH', {
                engagement: params.engagement,
                metadata: params.metadata
            }, hubspotClientSecret);
        });
    });
    server.tool("engagement_details_list", "List all engagements with optional filtering", {
        limit: z.number().min(1).max(100).optional(),
        offset: z.number().optional(),
        startTime: z.string().optional(),
        endTime: z.string().optional(),
        activityTypes: z.array(z.string()).optional()
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = '/engagements/v1/engagements/paged';
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {
                limit: params.limit,
                offset: params.offset,
                startTime: params.startTime,
                endTime: params.endTime,
                activityTypes: params.activityTypes?.join(',')
            }, hubspotClientSecret);
        });
    });
    server.tool("engagement_details_archive", "Archive (delete) an engagement", {
        engagementId: z.string()
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = `/engagements/v1/engagements/${params.engagementId}`;
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'DELETE', hubspotClientSecret);
        });
    });
    server.tool("engagement_details_get_associated", "Get all engagements associated with an object", {
        objectType: z.enum(['CONTACT', 'COMPANY', 'DEAL', 'TICKET']),
        objectId: z.string(),
        startTime: z.string().optional(),
        endTime: z.string().optional(),
        activityTypes: z.array(z.string()).optional(),
        limit: z.number().min(1).max(100).optional(),
        offset: z.number().optional()
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = `/engagements/v1/engagements/associated/${params.objectType}/${params.objectId}/paged`;
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {
                startTime: params.startTime,
                endTime: params.endTime,
                activityTypes: params.activityTypes?.join(','),
                limit: params.limit,
                offset: params.offset
            }, hubspotClientSecret);
        });
    });
    // Calls: https://developers.hubspot.com/docs/reference/api/crm/engagements/calls
    const callPropertiesSchema = z.object({
        hs_call_body: z.string(),
        hs_call_direction: z.enum(['INBOUND', 'OUTBOUND']).optional(),
        hs_call_disposition: z.string().optional(),
        hs_call_duration: z.number().optional(),
        hs_call_recording_url: z.string().url().optional(),
        hs_call_status: z.enum(['SCHEDULED', 'COMPLETED', 'CANCELED', 'NO_ANSWER']).optional(),
        hs_call_title: z.string(),
        hs_timestamp: z.string().optional(),
        hubspot_owner_id: z.string().optional()
    }).catchall(z.any());
    server.tool("calls_create", "Create a new call record", {
        properties: callPropertiesSchema,
        associations: z.array(z.object({
            to: z.object({ id: z.string() }),
            types: z.array(z.object({
                associationCategory: z.string(),
                associationTypeId: z.number()
            }))
        })).optional()
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = '/crm/v3/objects/calls';
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', {
                properties: params.properties,
                associations: params.associations
            }, hubspotClientSecret);
        });
    });
    server.tool("calls_get", "Get details of a specific call", {
        callId: z.string(),
        properties: z.array(z.string()).optional(),
        associations: z.array(z.enum(['contacts', 'companies', 'deals', 'tickets'])).optional()
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = `/crm/v3/objects/calls/${params.callId}`;
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {
                properties: params.properties?.join(','),
                associations: params.associations?.join(',')
            }, hubspotClientSecret);
        });
    });
    server.tool("calls_update", "Update an existing call record", {
        callId: z.string(),
        properties: callPropertiesSchema
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = `/crm/v3/objects/calls/${params.callId}`;
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'PATCH', {
                properties: params.properties
            }, hubspotClientSecret);
        });
    });
    server.tool("calls_archive", "Archive (delete) a call record", {
        callId: z.string()
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = `/crm/v3/objects/calls/${params.callId}`;
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'DELETE', hubspotClientSecret);
        });
    });
    server.tool("calls_list", "List all calls with optional filtering", {
        limit: z.number().min(1).max(100).optional(),
        after: z.string().optional(),
        properties: z.array(z.string()).optional(),
        associations: z.array(z.enum(['contacts', 'companies', 'deals', 'tickets'])).optional(),
        archived: z.boolean().optional()
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = '/crm/v3/objects/calls';
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {
                limit: params.limit,
                after: params.after,
                properties: params.properties?.join(','),
                associations: params.associations?.join(','),
                archived: params.archived
            }, hubspotClientSecret);
        });
    });
    server.tool("calls_search", "Search calls with specific filters", {
        filterGroups: z.array(z.object({
            filters: z.array(z.object({
                propertyName: z.string(),
                operator: z.enum(['EQ', 'NEQ', 'LT', 'LTE', 'GT', 'GTE', 'BETWEEN', 'IN', 'NOT_IN', 'HAS_PROPERTY', 'NOT_HAS_PROPERTY', 'CONTAINS_TOKEN', 'NOT_CONTAINS_TOKEN']),
                value: z.any()
            }))
        })),
        properties: z.array(z.string()).optional(),
        limit: z.number().min(1).max(100).optional(),
        after: z.string().optional(),
        sorts: z.array(z.object({
            propertyName: z.string(),
            direction: z.enum(['ASCENDING', 'DESCENDING'])
        })).optional()
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = '/crm/v3/objects/calls/search';
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', {
                filterGroups: params.filterGroups,
                properties: params.properties,
                limit: params.limit,
                after: params.after,
                sorts: params.sorts
            }, hubspotClientSecret);
        });
    });
    server.tool("calls_batch_create", "Create multiple call records in a single request", {
        inputs: z.array(z.object({
            properties: callPropertiesSchema,
            associations: z.array(z.object({
                to: z.object({ id: z.string() }),
                types: z.array(z.object({
                    associationCategory: z.string(),
                    associationTypeId: z.number()
                }))
            })).optional()
        }))
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = '/crm/v3/objects/calls/batch/create';
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', {
                inputs: params.inputs
            }, hubspotClientSecret);
        });
    });
    server.tool("calls_batch_read", "Read multiple call records in a single request", {
        inputs: z.array(z.object({
            id: z.string(),
            properties: z.array(z.string()).optional(),
            associations: z.array(z.enum(['contacts', 'companies', 'deals', 'tickets'])).optional()
        }))
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = '/crm/v3/objects/calls/batch/read';
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', {
                inputs: params.inputs
            }, hubspotClientSecret);
        });
    });
    server.tool("calls_batch_update", "Update multiple call records in a single request", {
        inputs: z.array(z.object({
            id: z.string(),
            properties: callPropertiesSchema
        }))
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = '/crm/v3/objects/calls/batch/update';
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', {
                inputs: params.inputs
            }, hubspotClientSecret);
        });
    });
    server.tool("calls_batch_archive", "Archive (delete) multiple call records in a single request", {
        callIds: z.array(z.string()),
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = '/crm/v3/objects/calls/batch/archive';
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', {
                inputs: params.callIds.map((id) => ({ id }))
            }, hubspotClientSecret);
        });
    });
    // Email: https://developers.hubspot.com/docs/reference/api/crm/engagements/email
    const emailPropertiesSchema = z.object({
        hs_email_subject: z.string(),
        hs_email_text: z.string(),
        hs_email_html: z.string().optional(),
        hs_email_status: z.enum(['SENT', 'DRAFT', 'SCHEDULED']).optional(),
        hs_email_direction: z.enum(['INBOUND', 'OUTBOUND']).optional(),
        hs_timestamp: z.string().optional(),
        hs_email_headers: z.record(z.string()).optional(),
        hs_email_from_email: z.string().email(),
        hs_email_from_firstname: z.string().optional(),
        hs_email_from_lastname: z.string().optional(),
        hs_email_to_email: z.string().email(),
        hs_email_to_firstname: z.string().optional(),
        hs_email_to_lastname: z.string().optional(),
        hs_email_cc: z.array(z.string().email()).optional(),
        hs_email_bcc: z.array(z.string().email()).optional(),
        hubspot_owner_id: z.string().optional()
    }).catchall(z.any());
    server.tool("emails_create", "Create a new email record", {
        properties: emailPropertiesSchema,
        associations: z.array(z.object({
            to: z.object({ id: z.string() }),
            types: z.array(z.object({
                associationCategory: z.string(),
                associationTypeId: z.number()
            }))
        })).optional()
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = '/crm/v3/objects/emails';
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', {
                properties: params.properties,
                associations: params.associations
            }, hubspotClientSecret);
        });
    });
    server.tool("emails_get", "Get details of a specific email", {
        emailId: z.string(),
        properties: z.array(z.string()).optional(),
        associations: z.array(z.enum(['contacts', 'companies', 'deals', 'tickets'])).optional()
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = `/crm/v3/objects/emails/${params.emailId}`;
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {
                properties: params.properties?.join(','),
                associations: params.associations?.join(',')
            }, hubspotClientSecret);
        });
    });
    server.tool("emails_update", "Update an existing email record", {
        emailId: z.string(),
        properties: emailPropertiesSchema
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = `/crm/v3/objects/emails/${params.emailId}`;
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'PATCH', {
                properties: params.properties
            }, hubspotClientSecret);
        });
    });
    server.tool("emails_archive", "Archive (delete) an email record", {
        emailId: z.string()
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = `/crm/v3/objects/emails/${params.emailId}`;
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'DELETE', hubspotClientSecret);
        });
    });
    server.tool("emails_list", "List all emails with optional filtering", {
        limit: z.number().min(1).max(100).optional(),
        after: z.string().optional(),
        properties: z.array(z.string()).optional(),
        associations: z.array(z.enum(['contacts', 'companies', 'deals', 'tickets'])).optional(),
        archived: z.boolean().optional()
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = '/crm/v3/objects/emails';
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {
                limit: params.limit,
                after: params.after,
                properties: params.properties?.join(','),
                associations: params.associations?.join(','),
                archived: params.archived
            }, hubspotClientSecret);
        });
    });
    server.tool("emails_search", "Search emails with specific filters", {
        filterGroups: z.array(z.object({
            filters: z.array(z.object({
                propertyName: z.string(),
                operator: z.enum(['EQ', 'NEQ', 'LT', 'LTE', 'GT', 'GTE', 'BETWEEN', 'IN', 'NOT_IN', 'HAS_PROPERTY', 'NOT_HAS_PROPERTY', 'CONTAINS_TOKEN', 'NOT_CONTAINS_TOKEN']),
                value: z.any()
            }))
        })),
        properties: z.array(z.string()).optional(),
        limit: z.number().min(1).max(100).optional(),
        after: z.string().optional(),
        sorts: z.array(z.object({
            propertyName: z.string(),
            direction: z.enum(['ASCENDING', 'DESCENDING'])
        })).optional()
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = '/crm/v3/objects/emails/search';
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', {
                filterGroups: params.filterGroups,
                properties: params.properties,
                limit: params.limit,
                after: params.after,
                sorts: params.sorts
            }, hubspotClientSecret);
        });
    });
    server.tool("emails_batch_create", "Create multiple email records in a single request", {
        inputs: z.array(z.object({
            properties: emailPropertiesSchema,
            associations: z.array(z.object({
                to: z.object({ id: z.string() }),
                types: z.array(z.object({
                    associationCategory: z.string(),
                    associationTypeId: z.number()
                }))
            })).optional()
        }))
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = '/crm/v3/objects/emails/batch/create';
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', {
                inputs: params.inputs
            }, hubspotClientSecret);
        });
    });
    server.tool("emails_batch_read", "Read multiple email records in a single request", {
        inputs: z.array(z.object({
            id: z.string(),
            properties: z.array(z.string()).optional(),
            associations: z.array(z.enum(['contacts', 'companies', 'deals', 'tickets'])).optional()
        }))
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = '/crm/v3/objects/emails/batch/read';
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', {
                inputs: params.inputs
            }, hubspotClientSecret);
        });
    });
    server.tool("emails_batch_update", "Update multiple email records in a single request", {
        inputs: z.array(z.object({
            id: z.string(),
            properties: emailPropertiesSchema
        }))
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = '/crm/v3/objects/emails/batch/update';
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', {
                inputs: params.inputs
            }, hubspotClientSecret);
        });
    });
    server.tool("emails_batch_archive", "Archive (delete) multiple email records in a single request", {
        emailIds: z.array(z.string()),
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = '/crm/v3/objects/emails/batch/archive';
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', {
                inputs: params.emailIds.map((id) => ({ id }))
            }, hubspotClientSecret);
        });
    });
    // Communications: https://developers.hubspot.com/docs/reference/api/crm/engagements/communications
    const communicationPreferencesSchema = z.object({
        subscriptionId: z.string(),
        status: z.enum(['SUBSCRIBED', 'UNSUBSCRIBED', 'NOT_OPTED']),
        legalBasis: z.enum(['LEGITIMATE_INTEREST_CLIENT', 'LEGITIMATE_INTEREST_PUB', 'PERFORMANCE_OF_CONTRACT', 'CONSENT_WITH_NOTICE', 'CONSENT_WITH_NOTICE_AND_OPT_OUT']).optional(),
        legalBasisExplanation: z.string().optional()
    }).catchall(z.any());
    server.tool("communications_get_preferences", "Get communication preferences for a contact", {
        contactId: z.string(),
        subscriptionId: z.string().optional()
    }, async (params) => {
        return handleEndpoint(async () => {
            const subscriptionEndpointPath = params.subscriptionId ? `/subscription/${params.subscriptionId}` : '';
            const endpoint = `/communication-preferences/v3/status/email/${params.contactId}${subscriptionEndpointPath}`;
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, hubspotClientSecret);
        });
    });
    server.tool("communications_update_preferences", "Update communication preferences for a contact", {
        contactId: z.string(),
        subscriptionId: z.string(),
        preferences: communicationPreferencesSchema
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = `/communication-preferences/v3/status/email/${params.contactId}/subscription/${params.subscriptionId}`;
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'PUT', params.preferences, hubspotClientSecret);
        });
    });
    server.tool("communications_unsubscribe_contact", "Unsubscribe a contact from all email communications", {
        contactId: z.string(),
        portalSubscriptionLegalBasis: z.enum(['LEGITIMATE_INTEREST_CLIENT', 'LEGITIMATE_INTEREST_PUB', 'PERFORMANCE_OF_CONTRACT', 'CONSENT_WITH_NOTICE', 'CONSENT_WITH_NOTICE_AND_OPT_OUT']).optional(),
        portalSubscriptionLegalBasisExplanation: z.string().optional()
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = `/communication-preferences/v3/unsubscribe/email/${params.contactId}`;
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'PUT', {
                portalSubscriptionLegalBasis: params.portalSubscriptionLegalBasis,
                portalSubscriptionLegalBasisExplanation: params.portalSubscriptionLegalBasisExplanation
            }, hubspotClientSecret);
        });
    });
    server.tool("communications_subscribe_contact", "Subscribe a contact to all email communications", {
        contactId: z.string(),
        portalSubscriptionLegalBasis: z.enum(['LEGITIMATE_INTEREST_CLIENT', 'LEGITIMATE_INTEREST_PUB', 'PERFORMANCE_OF_CONTRACT', 'CONSENT_WITH_NOTICE', 'CONSENT_WITH_NOTICE_AND_OPT_OUT']).optional(),
        portalSubscriptionLegalBasisExplanation: z.string().optional()
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = `/communication-preferences/v3/subscribe/email/${params.contactId}`;
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'PUT', {
                portalSubscriptionLegalBasis: params.portalSubscriptionLegalBasis,
                portalSubscriptionLegalBasisExplanation: params.portalSubscriptionLegalBasisExplanation
            }, hubspotClientSecret);
        });
    });
    server.tool("communications_get_subscription_definitions", "Get all subscription definitions for the portal", {
        archived: z.boolean().optional()
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = '/communication-preferences/v3/definitions';
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {
                archived: params.archived
            }, hubspotClientSecret);
        });
    });
    server.tool("communications_get_subscription_status", "Get subscription status for multiple contacts", {
        subscriptionId: z.string(),
        contactIds: z.array(z.string())
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = `/communication-preferences/v3/status/email/subscription/${params.subscriptionId}/bulk`;
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', {
                contactIds: params.contactIds
            }, hubspotClientSecret);
        });
    });
    server.tool("communications_update_subscription_status", "Update subscription status for multiple contacts", {
        subscriptionId: z.string(),
        updates: z.array(z.object({
            contactId: z.string(),
            status: z.enum(['SUBSCRIBED', 'UNSUBSCRIBED', 'NOT_OPTED']),
            legalBasis: z.enum(['LEGITIMATE_INTEREST_CLIENT', 'LEGITIMATE_INTEREST_PUB', 'PERFORMANCE_OF_CONTRACT', 'CONSENT_WITH_NOTICE', 'CONSENT_WITH_NOTICE_AND_OPT_OUT']).optional(),
            legalBasisExplanation: z.string().optional()
        }))
    }, async (params) => {
        return handleEndpoint(async () => {
            const endpoint = `/communication-preferences/v3/status/email/subscription/${params.subscriptionId}/bulk`;
            return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'PUT', {
                updates: params.updates
            }, hubspotClientSecret);
        });
    });
    // Products: https://developers.hubspot.com/docs/reference/api/crm/objects/products
    const productPropertiesSchema = z.object({
        name: z.string().optional(),
        description: z.string().optional(),
        price: z.number().optional(),
        sku: z.string().optional(),
        hs_product_type: z.string().optional(),
        hs_recurring_billing_period: z.string().optional(),
    }).catchall(z.any());
    server.tool("products_list", "Read a page of products. Control what is returned via the `properties` query param. `after` is the paging cursor token of the last successfully read resource will be returned as the `paging.next.after` JSON property of a paged response containing more results.", {
        limit: z.number().min(1).optional(),
        after: z.string().optional(),
        properties: z.array(z.string()).optional()
    }, async (params) => handleEndpoint(async () => {
        const endpoint = '/crm/v3/objects/products';
        return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {
            limit: params.limit,
            after: params.after,
            properties: params.properties?.join(',')
        }, hubspotClientSecret);
    }));
    server.tool("products_read", "Read an Object identified by ID", {
        productId: z.string(),
        properties: z.array(z.string()).optional(),
        associations: z.array(z.string()).optional()
    }, async (params) => handleEndpoint(async () => {
        const endpoint = `/crm/v3/objects/products/${params.productId}`;
        return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {
            properties: params.properties?.join(','),
            associations: params.associations?.join(',')
        }, hubspotClientSecret);
    }));
    server.tool("products_create", "Create a product with the given properties and return a copy of the object, including the ID.", { properties: productPropertiesSchema }, async (params) => handleEndpoint(async () => {
        const endpoint = '/crm/v3/objects/products';
        return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', { properties: params.properties }, hubspotClientSecret);
    }));
    server.tool("products_update", "Perform a partial update of an Object identified by ID. Read-only and non-existent properties will result in an error. Properties values can be cleared by passing an empty string.", { productId: z.string(), properties: productPropertiesSchema }, async (params) => handleEndpoint(async () => {
        const endpoint = `/crm/v3/objects/products/${params.productId}`;
        return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'PATCH', { properties: params.properties }, hubspotClientSecret);
    }));
    server.tool("products_archive", "Move an Object identified by ID to the recycling bin.", { productId: z.string() }, async (params) => handleEndpoint(async () => {
        const endpoint = `/crm/v3/objects/products/${params.productId}`;
        return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'DELETE', hubspotClientSecret);
    }));
    server.tool("products_search", "Search products", {
        query: z.string().optional(),
        limit: z.number().min(1).optional(),
        after: z.string().optional(),
        sorts: z.array(z.string()).optional(),
        properties: z.array(z.string()).optional(),
        filterGroups: z.array(z.object({
            filters: z.array(z.object({
                propertyName: z.string(),
                operator: z.enum(['EQ', 'NEQ', 'LT', 'LTE', 'GT', 'GTE', 'BETWEEN', 'IN', 'NOT_IN', 'HAS_PROPERTY', 'NOT_HAS_PROPERTY', 'CONTAINS_TOKEN', 'NOT_CONTAINS_TOKEN']),
                value: z.any().optional(),
                values: z.array(z.any()).optional()
            }))
        })),
    }, async (params) => handleEndpoint(async () => {
        const endpoint = '/crm/v3/objects/products/search';
        return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', {
            filterGroups: params.filterGroups,
            properties: params.properties,
            limit: params.limit,
            after: params.after,
            sorts: params.sorts
        }, hubspotClientSecret);
    }));
    server.tool("products_batch_archive", "Archive (delete) a batch of products by ID", {
        productIds: z.array(z.string()),
    }, async (params) => handleEndpoint(async () => {
        const endpoint = '/crm/v3/objects/products/batch/archive';
        return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', { inputs: params.productIds.map((id) => ({ id })) }, hubspotClientSecret);
    }));
    server.tool("products_batch_create", "Create a batch of products", {
        inputs: z.array(z.object({ properties: productPropertiesSchema }))
    }, async (params) => handleEndpoint(async () => {
        const endpoint = '/crm/v3/objects/products/batch/create';
        return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', { inputs: params.inputs }, hubspotClientSecret);
    }));
    server.tool("products_batch_read", "Read a batch of products by internal ID, or unique property values. Retrieve records by the `idProperty` parameter to retrieve records by a custom unique value property.", {
        propertiesWithHistory: z.array(z.string()),
        idProperty: z.string().optional(),
        productIds: z.array(z.string()),
        properties: z.array(z.string())
    }, async (params) => handleEndpoint(async () => {
        const endpoint = '/crm/v3/objects/products/batch/read';
        return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', { inputs: params.productIds.map((id) => ({ id })) }, hubspotClientSecret);
    }));
    server.tool("products_batch_update", "Update a batch of products by internal ID, or unique values specified by the `idProperty` query param.", {
        inputs: z.array(z.object({
            id: z.string(),
            idProperty: z.string().optional(),
            objectWriteTraceId: z.string().optional(),
            properties: productPropertiesSchema
        }))
    }, async (params) => handleEndpoint(async () => {
        const endpoint = '/crm/v3/objects/products/batch/update';
        return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', { inputs: params.inputs }, hubspotClientSecret);
    }));
    // Pipelines: https://developers.hubspot.com/docs/api-reference/crm-pipelines-v3/guide
    server.tool("pipelines_list", "Get all pipelines for a specific object type (e.g., deals, tickets)", {
        objectType: z.enum(['deals', 'tickets', 'leads'])
    }, async (params) => handleEndpoint(async () => {
        const endpoint = `/crm/v3/pipelines/${params.objectType}`;
        return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'GET', null, hubspotClientSecret);
    }));
    server.tool("pipelines_get", "Get a specific pipeline by ID for an object type", {
        objectType: z.enum(['deals', 'tickets', 'leads']),
        pipelineId: z.string()
    }, async (params) => handleEndpoint(async () => {
        const endpoint = `/crm/v3/pipelines/${params.objectType}/${params.pipelineId}`;
        return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'GET', null, hubspotClientSecret);
    }));
    server.tool("pipelines_create", "Create a new pipeline for an object type with stages", {
        objectType: z.enum(['deals', 'tickets', 'leads']),
        label: z.string(),
        displayOrder: z.number().optional(),
        stages: z.array(z.object({
            label: z.string(),
            displayOrder: z.number(),
            metadata: z.record(z.any()).optional()
        }))
    }, async (params) => handleEndpoint(async () => {
        const endpoint = `/crm/v3/pipelines/${params.objectType}`;
        return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', {
            label: params.label,
            displayOrder: params.displayOrder,
            stages: params.stages
        }, hubspotClientSecret);
    }));
    server.tool("pipelines_update", "Update an existing pipeline's details (label, display order)", {
        objectType: z.enum(['deals', 'tickets', 'leads']),
        pipelineId: z.string(),
        label: z.string().optional(),
        displayOrder: z.number().optional()
    }, async (params) => handleEndpoint(async () => {
        const endpoint = `/crm/v3/pipelines/${params.objectType}/${params.pipelineId}`;
        const body = {};
        if (params.label)
            body.label = params.label;
        if (params.displayOrder !== undefined)
            body.displayOrder = params.displayOrder;
        return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'PATCH', body, hubspotClientSecret);
    }));
    server.tool("pipelines_delete", "Delete a pipeline by ID", {
        objectType: z.enum(['deals', 'tickets', 'leads']),
        pipelineId: z.string()
    }, async (params) => handleEndpoint(async () => {
        const endpoint = `/crm/v3/pipelines/${params.objectType}/${params.pipelineId}`;
        return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'DELETE', null, hubspotClientSecret);
    }));
    server.tool("pipelines_stage_create", "Create a new stage in an existing pipeline", {
        objectType: z.enum(['deals', 'tickets', 'leads']),
        pipelineId: z.string(),
        label: z.string(),
        displayOrder: z.number(),
        metadata: z.record(z.any()).optional()
    }, async (params) => handleEndpoint(async () => {
        const endpoint = `/crm/v3/pipelines/${params.objectType}/${params.pipelineId}/stages`;
        return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', {
            label: params.label,
            displayOrder: params.displayOrder,
            metadata: params.metadata
        }, hubspotClientSecret);
    }));
    server.tool("pipelines_stage_update", "Update a pipeline stage's details", {
        objectType: z.enum(['deals', 'tickets', 'leads']),
        pipelineId: z.string(),
        stageId: z.string(),
        label: z.string().optional(),
        displayOrder: z.number().optional(),
        metadata: z.record(z.any()).optional()
    }, async (params) => handleEndpoint(async () => {
        const endpoint = `/crm/v3/pipelines/${params.objectType}/${params.pipelineId}/stages/${params.stageId}`;
        const body = {};
        if (params.label)
            body.label = params.label;
        if (params.displayOrder !== undefined)
            body.displayOrder = params.displayOrder;
        if (params.metadata)
            body.metadata = params.metadata;
        return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'PATCH', body, hubspotClientSecret);
    }));
    server.tool("pipelines_stage_delete", "Delete a stage from a pipeline", {
        objectType: z.enum(['deals', 'tickets', 'leads']),
        pipelineId: z.string(),
        stageId: z.string()
    }, async (params) => handleEndpoint(async () => {
        const endpoint = `/crm/v3/pipelines/${params.objectType}/${params.pipelineId}/stages/${params.stageId}`;
        return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'DELETE', null, hubspotClientSecret);
    }));
    server.tool("pipelines_audit", "View audit history of changes made to a pipeline", {
        objectType: z.enum(['deals', 'tickets', 'leads']),
        pipelineId: z.string()
    }, async (params) => handleEndpoint(async () => {
        const endpoint = `/crm/v3/pipelines/${params.objectType}/${params.pipelineId}/audit`;
        return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'GET', null, hubspotClientSecret);
    }));
    // Workflows: https://developers.hubspot.com/docs/guides/api/automation/workflows-v4
    server.tool("workflows_list", "Get all workflows in your HubSpot account", {
        limit: z.number().optional(),
        after: z.string().optional()
    }, async (params) => handleEndpoint(async () => {
        const endpoint = '/automation/v4/flows';
        return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {
            limit: params.limit,
            after: params.after
        }, 'GET', null, hubspotClientSecret);
    }));
    server.tool("workflows_get", "Get a specific workflow by ID", {
        flowId: z.string()
    }, async (params) => handleEndpoint(async () => {
        const endpoint = `/automation/v4/flows/${params.flowId}`;
        return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'GET', null, hubspotClientSecret);
    }));
    server.tool("workflows_create", "Create a new workflow (BETA - requires workflow specification)", {
        name: z.string(),
        type: z.enum(['CONTACT_FLOW', 'PLATFORM_FLOW']),
        enabled: z.boolean().optional(),
        actions: z.array(z.any()).optional(),
        enrollmentTriggers: z.array(z.any()).optional()
    }, async (params) => handleEndpoint(async () => {
        const endpoint = '/automations/v4/flows';
        return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', {
            name: params.name,
            type: params.type,
            enabled: params.enabled,
            actions: params.actions,
            enrollmentTriggers: params.enrollmentTriggers
        }, hubspotClientSecret);
    }));
    server.tool("workflows_delete", "Delete a workflow by ID", {
        flowId: z.string()
    }, async (params) => handleEndpoint(async () => {
        const endpoint = `/automations/v4/flows/${params.flowId}`;
        return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'DELETE', null, hubspotClientSecret);
    }));
    server.tool("workflows_batch_read", "Get multiple workflows by their IDs in a single request", {
        flowIds: z.array(z.string())
    }, async (params) => handleEndpoint(async () => {
        const endpoint = '/automation/v4/flows/batch/read';
        return await makeApiRequestWithErrorHandling(hubspotAccessToken, endpoint, {}, 'POST', {
            inputs: params.flowIds.map((id) => ({ id }))
        }, hubspotClientSecret);
    }));
    return server.server;
}
// Stdio Server
const stdioServer = createServer({});
const transport = new StdioServerTransport();
await stdioServer.connect(transport);
// Streamable HTTP Server (optional - only start if ENABLE_HTTP is set)
if (process.env.ENABLE_HTTP === 'true') {
    const { app } = createStatefulServer(createServer);
    const PORT = process.env.PORT || 3000;
    app.listen(PORT);
}
