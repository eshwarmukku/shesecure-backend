const request = require('supertest');
const app = require('../server');

describe('SheSecure Backend Mock - API Integrations', () => {
  
  it('GET /health - Should verify mock service status is healthy', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toEqual(200);
    expect(res.body.status).toEqual('healthy');
  });

  it('POST /auth/signup - Should successfully register a new user', async () => {
    const payload = {
      full_name: "Alice Green",
      email: "alice.green@shesecure.org",
      password: "strongPassword456",
      phone: "+918888888888"
    };

    const res = await request(app)
      .post('/auth/signup')
      .send(payload);

    expect(res.statusCode).toEqual(201);
    expect(res.body).toHaveProperty('token');
    expect(res.body.user.email).toEqual(payload.email);
  });

  it('POST /auth/login - Should successfully authenticate preloaded or newly created user', async () => {
    const payload = {
      email: "testuser@shesecure.org",
      password: "securePassword123"
    };

    const res = await request(app)
      .post('/auth/login')
      .send(payload);

    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('token');
  });

  it('GET /contacts/:userId - Should retrieve user emergency contacts', async () => {
    const res = await request(app).get('/contacts/1');
    expect(res.statusCode).toEqual(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
  });

  it('POST /contacts/add - Should append new contact to user list', async () => {
    const payload = {
      user_id: 1,
      name: "Emergency Police Station",
      phone: "100",
      relation_type: "Authority"
    };

    const res = await request(app)
      .post('/contacts/add')
      .send(payload);

    expect(res.statusCode).toEqual(200);
    expect(res.body.message).toContain('successfully');
  });

  it('POST /alerts/trigger - Should trigger emergency SOS broadcast', async () => {
    const payload = {
      user_id: 1,
      alert_type: "voice"
    };

    const res = await request(app)
      .post('/alerts/trigger')
      .send(payload);

    expect(res.statusCode).toEqual(200);
    expect(res.body.message).toContain('Emergency alert triggered');
  });
});
