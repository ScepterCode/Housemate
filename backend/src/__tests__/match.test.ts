import request from 'supertest';
import app from '../index';
import { query } from '../config/database';
import redis from '../config/redis';

describe('Match API - Suggested Matches', () => {
  let testUser1Id: string;
  let testUser2Id: string;
  let testUser3Id: string;
  let authToken: string;
  const testEmail1 = `test-match-${Date.now()}@example.com`;
  const testEmail2 = `test-match-${Date.now() + 1}@example.com`;
  const testEmail3 = `test-match-${Date.now() + 2}@example.com`;

  beforeAll(async () => {
    // Create test users
    const user1Response = await request(app)
      .post('/api/v1/auth/register')
      .send({
        email: testEmail1,
        password: 'Test123!@#',
        name: 'Test User 1',
        role: 'student',
      });
    testUser1Id = user1Response.body.data.userId;

    const user2Response = await request(app)
      .post('/api/v1/auth/register')
      .send({
        email: testEmail2,
        password: 'Test123!@#',
        name: 'Test User 2',
        role: 'student',
      });
    testUser2Id = user2Response.body.data.userId;

    const user3Response = await request(app)
      .post('/api/v1/auth/register')
      .send({
        email: testEmail3,
        password: 'Test123!@#',
        name: 'Test User 3',
        role: 'professional',
      });
    testUser3Id = user3Response.body.data.userId;

    // Login as user 1
    const loginResponse = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: testEmail1,
        password: 'Test123!@#',
      });
    authToken = loginResponse.body.data.token;

    // Create profiles for all users
    await request(app)
      .post('/api/v1/profiles')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        age: 20,
        gender: 'female',
        pronouns: 'she/her',
        budgetMin: 800,
        budgetMax: 1200,
        smoking: false,
        petsAllowed: false,
        sleepHabits: 'early_bird',
        university: 'NYU',
        major: 'Computer Science',
        bio: 'Looking for a quiet roommate',
      });

    // Login as user 2 and create profile
    const login2Response = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: testEmail2,
        password: 'Test123!@#',
      });
    const authToken2 = login2Response.body.data.token;

    await request(app)
      .post('/api/v1/profiles')
      .set('Authorization', `Bearer ${authToken2}`)
      .send({
        age: 21,
        gender: 'male',
        pronouns: 'he/him',
        budgetMin: 900,
        budgetMax: 1300,
        smoking: false,
        petsAllowed: false,
        sleepHabits: 'early_bird',
        university: 'NYU',
        major: 'Business',
        bio: 'Clean and organized',
      });

    // Login as user 3 and create profile
    const login3Response = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: testEmail3,
        password: 'Test123!@#',
      });
    const authToken3 = login3Response.body.data.token;

    await request(app)
      .post('/api/v1/profiles')
      .set('Authorization', `Bearer ${authToken3}`)
      .send({
        age: 25,
        gender: 'non-binary',
        pronouns: 'they/them',
        budgetMin: 1500,
        budgetMax: 2000,
        smoking: true,
        petsAllowed: true,
        sleepHabits: 'night_owl',
        industry: 'Technology',
        bio: 'Software engineer',
      });
  });

  afterAll(async () => {
    // Clean up test data
    if (testUser1Id) {
      await query('DELETE FROM profiles WHERE user_id = $1', [testUser1Id]);
      await query('DELETE FROM users WHERE user_id = $1', [testUser1Id]);
    }
    if (testUser2Id) {
      await query('DELETE FROM profiles WHERE user_id = $1', [testUser2Id]);
      await query('DELETE FROM users WHERE user_id = $1', [testUser2Id]);
    }
    if (testUser3Id) {
      await query('DELETE FROM profiles WHERE user_id = $1', [testUser3Id]);
      await query('DELETE FROM users WHERE user_id = $1', [testUser3Id]);
    }

    // Clear Redis cache
    await redis.del(`suggested_matches:${testUser1Id}`);
  });

  describe('GET /api/v1/matches/suggested', () => {
    it('should return suggested matches for authenticated user', async () => {
      const response = await request(app)
        .get('/api/v1/matches/suggested')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
      expect(response.body.data.matches).toBeInstanceOf(Array);
      expect(response.body.data.total).toBeDefined();

      // Should have at least one match (user 2 or user 3)
      expect(response.body.data.matches.length).toBeGreaterThan(0);
      expect(response.body.data.matches.length).toBeLessThanOrEqual(5);

      // Verify match structure
      if (response.body.data.matches.length > 0) {
        const match = response.body.data.matches[0];
        expect(match.userId).toBeDefined();
        expect(match.name).toBeDefined();
        expect(match.compatibilityScore).toBeDefined();
        expect(match.budget).toBeDefined();
        expect(match.budget.min).toBeDefined();
        expect(match.budget.max).toBeDefined();
        expect(match.lifestyle).toBeDefined();
        expect(match.lifestyle.smoking).toBeDefined();
        expect(match.lifestyle.pets).toBeDefined();
        expect(match.lifestyle.sleepHabits).toBeDefined();
        expect(match.breakdown).toBeDefined();
        expect(match.breakdown.budget).toBeDefined();
        expect(match.breakdown.lifestyle).toBeDefined();
        expect(match.breakdown.location).toBeDefined();
      }
    });

    it('should return cached results on second request', async () => {
      // First request
      const response1 = await request(app)
        .get('/api/v1/matches/suggested')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      // Second request (should be cached)
      const response2 = await request(app)
        .get('/api/v1/matches/suggested')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response1.body.data).toEqual(response2.body.data);
    });

    it('should reject request without authentication', async () => {
      const response = await request(app)
        .get('/api/v1/matches/suggested')
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toContain('Authentication required');
    });

    it('should reject request with invalid token', async () => {
      const response = await request(app)
        .get('/api/v1/matches/suggested')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toContain('Invalid or expired');
    });

    it('should prioritize matches with same role', async () => {
      const response = await request(app)
        .get('/api/v1/matches/suggested')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      // User 1 is a student, so user 2 (student) should rank higher than user 3 (professional)
      // if both are in the results
      const matches = response.body.data.matches;
      const user2Match = matches.find((m: any) => m.userId === testUser2Id);
      const user3Match = matches.find((m: any) => m.userId === testUser3Id);

      if (user2Match && user3Match) {
        const user2Index = matches.indexOf(user2Match);
        const user3Index = matches.indexOf(user3Match);
        // User 2 should appear before user 3 or have higher compatibility
        expect(
          user2Index < user3Index || user2Match.compatibilityScore >= user3Match.compatibilityScore
        ).toBe(true);
      }
    });
  });

  describe('GET /api/v1/matches/search', () => {
    it('should search matches with budget filter', async () => {
      const response = await request(app)
        .get('/api/v1/matches/search')
        .query({ budgetMin: 800, budgetMax: 1400 })
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.matches).toBeInstanceOf(Array);

      // Should include user 2 but not user 3 (budget too high)
      const userIds = response.body.data.matches.map((m: any) => m.userId);
      expect(userIds).toContain(testUser2Id);
      expect(userIds).not.toContain(testUser3Id);
    });

    it('should search matches with lifestyle filters', async () => {
      const response = await request(app)
        .get('/api/v1/matches/search')
        .query({ smoking: false, pets: false })
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.matches).toBeInstanceOf(Array);

      // Should include user 2 but not user 3 (smoking and pets)
      const userIds = response.body.data.matches.map((m: any) => m.userId);
      expect(userIds).toContain(testUser2Id);
      expect(userIds).not.toContain(testUser3Id);
    });

    it('should search matches with university filter', async () => {
      const response = await request(app)
        .get('/api/v1/matches/search')
        .query({ university: 'NYU' })
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.matches).toBeInstanceOf(Array);

      // Should include user 2 but not user 3 (professional, no university)
      const userIds = response.body.data.matches.map((m: any) => m.userId);
      expect(userIds).toContain(testUser2Id);
      expect(userIds).not.toContain(testUser3Id);
    });
  });
});
