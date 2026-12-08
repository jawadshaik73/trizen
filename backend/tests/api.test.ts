import fs from 'fs';
import path from 'path';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { connectDatabase, disconnectDatabase } from '../src/config/db';
import { DOCUMENTS_DIR, PHOTOS_DIR } from '../src/middleware/upload';
import { seedDemoDatabase } from '../src/seeds/seedData';

const app = createApp();
const createdFiles: string[] = [];

// Minimal valid 1x1 PNG buffer
const TINY_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64'
);

// Minimal valid PDF buffer
const TINY_PDF = Buffer.from(
  '%PDF-1.4\n1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n2 0 obj << /Type /Pages /Kids [] /Count 0 >> endobj\ntrailer << /Root 1 0 R >>\n%%EOF',
  'utf-8'
);

describe('Service Provider Onboarding Portal API', () => {
  let providerToken = '';
  let otherProviderToken = '';
  let adminToken = '';
  let providerProfileId = '';
  let uploadedDocId = '';
  let uploadedDocFilename = '';

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    await connectDatabase();
    await seedDemoDatabase();
  });

  afterAll(async () => {
    for (const filePath of createdFiles) {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
    await disconnectDatabase();
  });

  it('serves health status and canonical service categories', async () => {
    const healthRes = await request(app).get('/api/health');
    expect(healthRes.status).toBe(200);
    expect(healthRes.body.success).toBe(true);
    expect(healthRes.body.data.database.state).toBe('connected');

    const catRes = await request(app).get('/api/categories');
    expect(catRes.status).toBe(200);
    expect(Array.isArray(catRes.body.data)).toBe(true);
    expect(catRes.body.data.length).toBeGreaterThanOrEqual(8);
  });

  it('registers a new provider, prevents duplicate registration, and validates login', async () => {
    const regRes = await request(app).post('/api/auth/register').send({
      name: 'Kabir Verma',
      email: 'kabir.verma@example.com',
      password: 'Password@123',
      phone: '+91 98100 11223',
    });

    expect(regRes.status).toBe(201);
    expect(regRes.body.data.token).toBeTruthy();
    expect(regRes.body.data.user.role).toBe('provider');
    expect(regRes.body.data.profile.status).toBe('draft');
    providerToken = regRes.body.data.token;
    providerProfileId = regRes.body.data.profile._id;

    const dupRes = await request(app).post('/api/auth/register').send({
      name: 'Kabir Duplicate',
      email: 'kabir.verma@example.com',
      password: 'Password@123',
    });
    expect(dupRes.status).toBe(409);

    const badLogin = await request(app).post('/api/auth/login').send({
      email: 'kabir.verma@example.com',
      password: 'WrongPassword!',
    });
    expect(badLogin.status).toBe(401);

    const secondReg = await request(app).post('/api/auth/register').send({
      name: 'Riya Sen',
      email: 'riya.sen@example.com',
      password: 'Password@123',
    });
    otherProviderToken = secondReg.body.data.token;

    const adminLogin = await request(app).post('/api/auth/login').send({
      email: 'admin@craftbridge.io',
      password: 'Admin@12345',
    });
    expect(adminLogin.status).toBe(200);
    expect(adminLogin.body.data.user.role).toBe('admin');
    adminToken = adminLogin.body.data.token;
  });

  it('enforces role-based access control on protected routes', async () => {
    const unauth = await request(app).get('/api/providers/me');
    expect(unauth.status).toBe(401);

    const providerHitsAdmin = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${providerToken}`);
    expect(providerHitsAdmin.status).toBe(403);

    const adminHitsProvider = await request(app)
      .get('/api/providers/me')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(adminHitsProvider.status).toBe(403);
  });

  it('blocks premature submission, accepts profile updates & uploads, then submits', async () => {
    const earlySubmit = await request(app)
      .post('/api/providers/me/submit')
      .set('Authorization', `Bearer ${providerToken}`);
    expect(earlySubmit.status).toBe(400);
    expect(earlySubmit.body.code).toBe('INCOMPLETE_APPLICATION');

    const updateRes = await request(app)
      .put('/api/providers/me')
      .set('Authorization', `Bearer ${providerToken}`)
      .send({
        fullName: 'Kabir Verma',
        businessName: 'Verma Precision Plumbing',
        phone: '+91 98100 11223',
        bio: 'Certified residential plumber with 6 years handling leak detection and bathroom fixtures.',
        languages: ['English', 'Hindi'],
        hourlyRate: 42,
        serviceCategories: ['plumbing', 'hvac-cooling'],
        skills: ['Leak Detection', 'Copper Piping', 'Water Heater Setup'],
        experienceYears: 6,
        workHistory: [
          {
            title: 'Senior Pipe Technician',
            organization: 'Metro Home Services',
            duration: '2021 - 2026',
            summary: 'Completed 900+ residential plumbing visits.',
          },
        ],
        location: {
          addressLine: '21 Residency Road',
          city: 'Bengaluru',
          state: 'Karnataka',
          postalCode: '560025',
          country: 'India',
          serviceRadiusKm: 20,
        },
      });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.profile.serviceCategories).toContain('plumbing');

    // Invalid file extension rejected
    const badPhoto = await request(app)
      .post('/api/providers/me/photo')
      .set('Authorization', `Bearer ${providerToken}`)
      .attach('photo', Buffer.from('not-an-image'), {
        filename: 'test.txt',
        contentType: 'text/plain',
      });
    expect(badPhoto.status).toBe(400);

    // Valid PNG photo accepted
    const photoRes = await request(app)
      .post('/api/providers/me/photo')
      .set('Authorization', `Bearer ${providerToken}`)
      .attach('photo', TINY_PNG, { filename: 'avatar.png', contentType: 'image/png' });
    expect(photoRes.status).toBe(200);
    expect(photoRes.body.data.profile.profilePhoto.fileUrl).toContain('/uploads/photos/');
    createdFiles.push(path.join(PHOTOS_DIR, photoRes.body.data.profile.profilePhoto.fileName));

    // Upload Government ID PDF
    const docRes = await request(app)
      .post('/api/providers/me/documents')
      .set('Authorization', `Bearer ${providerToken}`)
      .field('docType', 'government_id')
      .field('title', 'National Identity Card')
      .attach('document', TINY_PDF, { filename: 'gov_id.pdf', contentType: 'application/pdf' });
    expect(docRes.status).toBe(201);
    expect(docRes.body.data.completeness.isReadyToSubmit).toBe(true);
    expect(docRes.body.data.completeness.percentage).toBe(100);
    const savedDoc = docRes.body.data.profile.documents[0];
    uploadedDocId = savedDoc._id;
    uploadedDocFilename = savedDoc.fileName;
    createdFiles.push(path.join(DOCUMENTS_DIR, uploadedDocFilename));

    // Submit application
    const submitRes = await request(app)
      .post('/api/providers/me/submit')
      .set('Authorization', `Bearer ${providerToken}`);
    expect(submitRes.status).toBe(200);
    expect(submitRes.body.data.profile.status).toBe('submitted');
  });

  it('protects verification documents so other providers cannot view them', async () => {
    const ownerDoc = await request(app)
      .get(`/api/providers/files/documents/${uploadedDocFilename}`)
      .set('Authorization', `Bearer ${providerToken}`);
    expect(ownerDoc.status).toBe(200);

    const adminDoc = await request(app)
      .get(`/api/providers/files/documents/${uploadedDocFilename}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(adminDoc.status).toBe(200);

    const otherDoc = await request(app)
      .get(`/api/providers/files/documents/${uploadedDocFilename}`)
      .set('Authorization', `Bearer ${otherProviderToken}`);
    expect(otherDoc.status).toBe(403);
  });

  it('supports admin search, filtering, pagination, stats, rejection remarks, resubmission, and post-approval lock', async () => {
    const statsRes = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(statsRes.status).toBe(200);
    expect(statsRes.body.data.totals.total).toBeGreaterThanOrEqual(12);

    const listRes = await request(app)
      .get('/api/admin/providers?search=Kabir&status=submitted&page=1&limit=5')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.data.length).toBe(1);
    expect(listRes.body.meta.total).toBe(1);

    // Reject without remarks must fail
    const badReject = await request(app)
      .patch(`/api/admin/providers/${providerProfileId}/review`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'rejected', remarks: '' });
    expect(badReject.status).toBe(400);

    // Reject with clear remarks
    const rejectRes = await request(app)
      .patch(`/api/admin/providers/${providerProfileId}/review`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        status: 'rejected',
        remarks: 'Please also upload your municipal trade license before final verification.',
      });
    expect(rejectRes.status).toBe(200);
    expect(rejectRes.body.data.profile.status).toBe('rejected');
    expect(rejectRes.body.data.profile.rejectionRemarks).toContain('municipal trade license');

    // Provider deletes/replaces or updates profile before approval, then resubmits
    const editAfterReject = await request(app)
      .put('/api/providers/me')
      .set('Authorization', `Bearer ${providerToken}`)
      .send({ experienceYears: 7 });
    expect(editAfterReject.status).toBe(200);
    expect(editAfterReject.body.data.profile.experienceYears).toBe(7);

    const resubmitRes = await request(app)
      .post('/api/providers/me/submit')
      .set('Authorization', `Bearer ${providerToken}`);
    expect(resubmitRes.status).toBe(200);
    expect(resubmitRes.body.data.profile.status).toBe('submitted');

    // Admin approves application
    const approveRes = await request(app)
      .patch(`/api/admin/providers/${providerProfileId}/review`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'approved', remarks: 'Verified all credentials.' });
    expect(approveRes.status).toBe(200);
    expect(approveRes.body.data.profile.status).toBe('approved');
    expect(approveRes.body.data.profile.rejectionRemarks).toBe('');

    // Notification log recorded for provider
    const notifRes = await request(app)
      .get('/api/notifications')
      .set('Authorization', `Bearer ${providerToken}`);
    expect(notifRes.status).toBe(200);
    expect(notifRes.body.data.items.some((n: { type: string }) => n.type === 'approved')).toBe(true);

    // Post-approval edit & document deletion blocked
    const lockedEdit = await request(app)
      .put('/api/providers/me')
      .set('Authorization', `Bearer ${providerToken}`)
      .send({ bio: 'Trying to edit after approval' });
    expect(lockedEdit.status).toBe(403);
    expect(lockedEdit.body.code).toBe('PROFILE_LOCKED');

    const lockedDeleteDoc = await request(app)
      .delete(`/api/providers/me/documents/${uploadedDocId}`)
      .set('Authorization', `Bearer ${providerToken}`);
    expect(lockedDeleteDoc.status).toBe(403);
  });

  it('blocks common attack vectors: weak passwords, NoSQL injection, CORS bypass, query tokens, magic-byte spoofing, and ReDoS', async () => {
    // 1. Weak password rejected
    const weakReg = await request(app).post('/api/auth/register').send({
      name: 'Weak User',
      email: 'weak@example.com',
      password: 'password123',
    });
    expect(weakReg.status).toBe(400);
    expect(weakReg.body.code).toBe('VALIDATION_ERROR');

    // 2. NoSQL operator injection neutralized by sanitizeMongoInput
    const nosqlLogin = await request(app)
      .post('/api/auth/login')
      .send({
        email: { $ne: '' },
        password: { $ne: '' },
      });
    expect(nosqlLogin.status).toBe(400);

    // 3. Unauthorized CORS origin rejected
    const badCors = await request(app)
      .get('/api/categories')
      .set('Origin', 'https://attacker.evil.example');
    expect(badCors.status).toBe(403);
    expect(badCors.body.code).toBe('CORS_ORIGIN_DENIED');

    // 4. Algorithm-none / tampered JWT rejected
    const algNoneToken = `${Buffer.from('{"alg":"none","typ":"JWT"}').toString('base64url')}.${Buffer.from(
      '{"userId":"000000000000000000000001","email":"admin@craftbridge.io","role":"admin"}'
    ).toString('base64url')}.`;
    const forgedRes = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${algNoneToken}`);
    expect(forgedRes.status).toBe(401);

    // 5. URL query token rejected on protected documents (must use Bearer header)
    const queryTokenRes = await request(app).get(
      `/api/providers/files/documents/${uploadedDocFilename}?token=${encodeURIComponent(adminToken)}`
    );
    expect(queryTokenRes.status).toBe(401);

    // 6. Security headers enforced on protected document download
    const secureDocHeaders = await request(app)
      .get(`/api/providers/files/documents/${uploadedDocFilename}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(secureDocHeaders.status).toBe(200);
    expect(secureDocHeaders.headers['x-content-type-options']).toBe('nosniff');
    expect(secureDocHeaders.headers['content-security-policy']).toContain('sandbox');

    // 7. Magic-byte / MIME spoofing rejected and file cleaned up
    const beforeFiles = new Set(fs.readdirSync(PHOTOS_DIR));
    const spoofedPhoto = await request(app)
      .post('/api/providers/me/photo')
      .set('Authorization', `Bearer ${otherProviderToken}`)
      .attach('photo', Buffer.from('<html><script>alert(1)</script></html>'), {
        filename: 'xss.png',
        contentType: 'image/png',
      });
    expect(spoofedPhoto.status).toBe(400);
    expect(spoofedPhoto.body.code).toBe('FILE_SIGNATURE_MISMATCH');
    const afterFiles = fs.readdirSync(PHOTOS_DIR);
    expect(afterFiles.filter((f) => !beforeFiles.has(f))).toHaveLength(0);

    const beforeDocs = new Set(fs.readdirSync(DOCUMENTS_DIR));
    const spoofedDoc = await request(app)
      .post('/api/providers/me/documents')
      .set('Authorization', `Bearer ${otherProviderToken}`)
      .field('docType', 'government_id')
      .attach('document', Buffer.from('MZ\x90\x00FAKE_EXECUTABLE_PAYLOAD_BYTES'), {
        filename: 'payload.pdf',
        contentType: 'application/pdf',
      });
    expect(spoofedDoc.status).toBe(400);
    expect(spoofedDoc.body.code).toBe('FILE_SIGNATURE_MISMATCH');
    const afterDocs = fs.readdirSync(DOCUMENTS_DIR);
    expect(afterDocs.filter((f) => !beforeDocs.has(f))).toHaveLength(0);

    // 8. ReDoS-safe city filter executes without throwing
    const redosRes = await request(app)
      .get('/api/admin/providers?city=' + encodeURIComponent('((((a+)+)+)+$'))
      .set('Authorization', `Bearer ${adminToken}`);
    expect(redosRes.status).toBe(200);
  });
});
