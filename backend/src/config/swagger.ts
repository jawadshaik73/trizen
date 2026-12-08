import { env } from './env';

export const swaggerSpec = {
  openapi: '3.0.3',
  info: {
    title: 'CraftBridge — Service Provider Onboarding Portal API',
    version: '1.0.0',
    description:
      'REST API for Service Provider Registration, Profile Onboarding, Document Verification, and Admin Review Workflows.',
  },
  servers: [
    {
      url: `http://localhost:${env.port}`,
      description: 'Local Development Server',
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
    schemas: {
      ApiError: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          message: { type: 'string' },
          code: { type: 'string' },
          details: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                field: { type: 'string' },
                message: { type: 'string' },
              },
            },
          },
        },
      },
      RegisterInput: {
        type: 'object',
        required: ['name', 'email', 'password'],
        properties: {
          name: { type: 'string', example: 'Priya Nair' },
          email: { type: 'string', format: 'email', example: 'priya@example.com' },
          password: { type: 'string', minLength: 8, example: 'StrongPass@123' },
          phone: { type: 'string', example: '+91 98765 43210' },
        },
      },
      LoginInput: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email', example: 'admin@craftbridge.io' },
          password: { type: 'string', example: 'Admin@12345' },
        },
      },
      UpdateProfileInput: {
        type: 'object',
        properties: {
          fullName: { type: 'string' },
          businessName: { type: 'string' },
          phone: { type: 'string' },
          bio: { type: 'string' },
          languages: { type: 'array', items: { type: 'string' } },
          hourlyRate: { type: 'number' },
          serviceCategories: {
            type: 'array',
            items: { type: 'string' },
            example: ['plumbing', 'hvac-cooling'],
          },
          skills: { type: 'array', items: { type: 'string' } },
          experienceYears: { type: 'number' },
          workHistory: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                title: { type: 'string' },
                organization: { type: 'string' },
                duration: { type: 'string' },
                summary: { type: 'string' },
              },
            },
          },
          location: {
            type: 'object',
            properties: {
              addressLine: { type: 'string' },
              city: { type: 'string' },
              state: { type: 'string' },
              postalCode: { type: 'string' },
              country: { type: 'string' },
              serviceRadiusKm: { type: 'number' },
            },
          },
        },
      },
      ReviewDecisionInput: {
        type: 'object',
        required: ['status'],
        properties: {
          status: { type: 'string', enum: ['under_review', 'approved', 'rejected'] },
          remarks: {
            type: 'string',
            example: 'Trade license scan is blurry; please upload a clear PDF copy.',
          },
        },
      },
    },
  },
  paths: {
    '/api/health': {
      get: {
        tags: ['System'],
        summary: 'API & Database Health Check',
        responses: { '200': { description: 'Service is healthy' } },
      },
    },
    '/api/categories': {
      get: {
        tags: ['Categories'],
        summary: 'List supported service categories',
        responses: { '200': { description: 'Array of service categories' } },
      },
    },
    '/api/auth/register': {
      post: {
        tags: ['Authentication'],
        summary: 'Register a new Service Provider account',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/RegisterInput' } } },
        },
        responses: {
          '201': { description: 'Provider registered and JWT returned' },
          '409': { description: 'Email already exists' },
        },
      },
    },
    '/api/auth/login': {
      post: {
        tags: ['Authentication'],
        summary: 'Authenticate as Provider or Admin',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/LoginInput' } } },
        },
        responses: {
          '200': { description: 'Authenticated with JWT' },
          '401': { description: 'Invalid credentials' },
        },
      },
    },
    '/api/auth/google': {
      post: {
        tags: ['Authentication'],
        summary: 'Authenticate using Google Identity ID Token',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['idToken'],
                properties: { idToken: { type: 'string' } },
              },
            },
          },
        },
        responses: { '200': { description: 'Google sign-in successful' } },
      },
    },
    '/api/auth/me': {
      get: {
        tags: ['Authentication'],
        summary: 'Get authenticated user session & onboarding completeness',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Current session data' } },
      },
    },
    '/api/providers/me': {
      get: {
        tags: ['Provider Onboarding'],
        summary: 'Get own provider profile and completeness checklist',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Provider profile' } },
      },
      put: {
        tags: ['Provider Onboarding'],
        summary: 'Update own profile (blocked once status is approved)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/UpdateProfileInput' } },
          },
        },
        responses: {
          '200': { description: 'Profile updated' },
          '403': { description: 'Profile locked after approval' },
        },
      },
    },
    '/api/providers/me/photo': {
      post: {
        tags: ['Provider Onboarding'],
        summary: 'Upload or replace profile photo (JPG/PNG/WebP)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                properties: { photo: { type: 'string', format: 'binary' } },
              },
            },
          },
        },
        responses: { '200': { description: 'Profile photo uploaded' } },
      },
    },
    '/api/providers/me/documents': {
      post: {
        tags: ['Provider Onboarding'],
        summary: 'Upload verification document (PDF/JPG/PNG/WebP)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                required: ['document', 'docType'],
                properties: {
                  document: { type: 'string', format: 'binary' },
                  docType: {
                    type: 'string',
                    enum: ['government_id', 'address_proof', 'trade_license', 'background_check', 'portfolio'],
                  },
                  title: { type: 'string' },
                },
              },
            },
          },
        },
        responses: { '201': { description: 'Document uploaded' } },
      },
    },
    '/api/providers/me/documents/{docId}': {
      delete: {
        tags: ['Provider Onboarding'],
        summary: 'Delete a verification document before approval',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'docId', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Document deleted' } },
      },
    },
    '/api/providers/me/submit': {
      post: {
        tags: ['Provider Onboarding'],
        summary: 'Submit completed application for admin verification',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': { description: 'Application submitted' },
          '400': { description: 'Missing required profile items' },
        },
      },
    },
    '/api/providers/files/documents/{filename}': {
      get: {
        tags: ['Provider Onboarding'],
        summary: 'Stream a protected verification document (owner or admin only)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'filename', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          '200': { description: 'Document binary stream' },
          '403': { description: 'Unauthorized document access' },
        },
      },
    },
    '/api/admin/stats': {
      get: {
        tags: ['Admin Verification'],
        summary: 'Get dashboard statistics, category breakdown, and pending queue',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Dashboard metrics' } },
      },
    },
    '/api/admin/providers': {
      get: {
        tags: ['Admin Verification'],
        summary: 'Search, filter, sort, and paginate all provider applications',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'search', in: 'query', schema: { type: 'string' } },
          {
            name: 'status',
            in: 'query',
            schema: {
              type: 'string',
              enum: ['all', 'draft', 'submitted', 'under_review', 'approved', 'rejected'],
            },
          },
          { name: 'category', in: 'query', schema: { type: 'string' } },
          { name: 'city', in: 'query', schema: { type: 'string' } },
          { name: 'minExperience', in: 'query', schema: { type: 'number' } },
          {
            name: 'sortBy',
            in: 'query',
            schema: { type: 'string', enum: ['newest', 'oldest', 'experience_desc', 'name_asc'] },
          },
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 10 } },
        ],
        responses: { '200': { description: 'Paginated provider applications' } },
      },
    },
    '/api/admin/providers/{id}': {
      get: {
        tags: ['Admin Verification'],
        summary: 'Get full provider profile & documents for review',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Provider detail' } },
      },
    },
    '/api/admin/providers/{id}/review': {
      patch: {
        tags: ['Admin Verification'],
        summary: 'Approve, reject (with mandatory remarks), or mark under review',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/ReviewDecisionInput' } },
          },
        },
        responses: {
          '200': { description: 'Review decision saved and notification dispatched' },
          '400': { description: 'Missing rejection remarks or invalid draft transition' },
        },
      },
    },
    '/api/notifications': {
      get: {
        tags: ['Notifications'],
        summary: 'List notification logs for authenticated user',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Notifications list' } },
      },
    },
    '/api/notifications/read-all': {
      patch: {
        tags: ['Notifications'],
        summary: 'Mark all notifications as read',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Notifications updated' } },
      },
    },
  },
};
