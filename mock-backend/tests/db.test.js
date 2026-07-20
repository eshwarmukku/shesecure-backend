const request = require('supertest');
const app = require('../server');

describe('SheSecure Backend Mock - Database Transaction Integrity', () => {

  it('DB-TEST-001: Should block adding contact with missing parent user_id (relational integrity)', async () => {
    const payload = {
      name: "Broken Parent Contact",
      phone: "+9999999999",
      relation_type: "Friend"
    };

    const res = await request(app)
      .post('/contacts/add')
      .send(payload);

    expect(res.statusCode).toEqual(400);
    expect(res.body.detail).toContain('Missing');
  });

  it('DB-TEST-002: Verify new entries do not overwrite existing tables (CRUD validation)', async () => {
    // Fetch initial count
    const initialRes = await request(app).get('/contacts/1');
    const initialCount = initialRes.body.length;

    // Add new
    await request(app)
      .post('/contacts/add')
      .send({ user_id: 1, name: "Second Contact", phone: "+2222222222", relation_type: "Sister" });

    // Fetch count again
    const finalRes = await request(app).get('/contacts/1');
    expect(finalRes.body.length).toEqual(initialCount + 1);
  });
});
