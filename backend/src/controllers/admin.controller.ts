import { Request, Response } from 'express';
import { query } from '../config/database';

// User Management
export async function getAllUsers(req: Request, res: Response) {
  try {
    const { search, role, status, page = 1, limit = 20 } = req.query;
    const offset = (Number(page) - 1) * Number(limit);

    let queryText = `
      SELECT u.user_id, u.email, u.name, u.role, u.verified_email, 
             u.verification_level, u.is_active, u.created_at, u.last_login,
             p.age, p.gender, p.budget_min, p.budget_max
      FROM users u
      LEFT JOIN profiles p ON u.user_id = p.user_id
      WHERE 1=1
    `;
    const params: any[] = [];
    let paramCount = 1;

    if (search) {
      queryText += ` AND (u.email ILIKE $${paramCount} OR u.name ILIKE $${paramCount})`;
      params.push(`%${search}%`);
      paramCount++;
    }

    if (role) {
      queryText += ` AND u.role = $${paramCount}`;
      params.push(role);
      paramCount++;
    }

    if (status === 'active') {
      queryText += ` AND u.is_active = true`;
    } else if (status === 'suspended') {
      queryText += ` AND u.is_active = false`;
    }

    const countResult = await query(`SELECT COUNT(*) FROM (${queryText}) as count_query`, params);
    const total = parseInt(countResult.rows[0].count);

    queryText += ` ORDER BY u.created_at DESC LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
    params.push(Number(limit), offset);

    const result = await query(queryText, params);

    res.json({
      users: result.rows,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({ message: 'Failed to fetch users' });
  }
}

export async function getUserDetails(req: Request, res: Response) {
  try {
    const { userId } = req.params;

    const userResult = await query(
      `SELECT u.*, p.* 
       FROM users u
       LEFT JOIN profiles p ON u.user_id = p.user_id
       WHERE u.user_id = $1`,
      [userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Get user's listings
    const listingsResult = await query(
      `SELECT listing_id, address, city, rent, status, created_at
       FROM listings
       WHERE user_id = $1
       ORDER BY created_at DESC
       LIMIT 10`,
      [userId]
    );

    // Get user's reports
    const reportsResult = await query(
      `SELECT report_id, issue_type, status, created_at
       FROM reports
       WHERE reported_user_id = $1 OR reporter_user_id = $1
       ORDER BY created_at DESC
       LIMIT 10`,
      [userId]
    );

    res.json({
      user: userResult.rows[0],
      listings: listingsResult.rows,
      reports: reportsResult.rows,
    });
  } catch (error) {
    console.error('Get user details error:', error);
    res.status(500).json({ message: 'Failed to fetch user details' });
  }
}

export async function suspendUser(req: Request, res: Response) {
  try {
    const { userId } = req.params;
    const { reason } = req.body;

    await query(
      `UPDATE users SET is_active = false, updated_at = CURRENT_TIMESTAMP WHERE user_id = $1`,
      [userId]
    );

    // Log the action
    await query(
      `INSERT INTO admin_actions (admin_id, action_type, target_user_id, reason, created_at)
       VALUES ($1, 'suspend_user', $2, $3, CURRENT_TIMESTAMP)`,
      [req.user?.userId, userId, reason]
    );

    res.json({ message: 'User suspended successfully' });
  } catch (error) {
    console.error('Suspend user error:', error);
    res.status(500).json({ message: 'Failed to suspend user' });
  }
}

export async function activateUser(req: Request, res: Response) {
  try {
    const { userId } = req.params;

    await query(
      `UPDATE users SET is_active = true, updated_at = CURRENT_TIMESTAMP WHERE user_id = $1`,
      [userId]
    );

    res.json({ message: 'User activated successfully' });
  } catch (error) {
    console.error('Activate user error:', error);
    res.status(500).json({ message: 'Failed to activate user' });
  }
}

export async function deleteUser(req: Request, res: Response) {
  try {
    const { userId } = req.params;

    // Soft delete - mark as deleted but keep data
    await query(
      `UPDATE users SET is_active = false, email = CONCAT(email, '_deleted_', user_id), updated_at = CURRENT_TIMESTAMP WHERE user_id = $1`,
      [userId]
    );

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ message: 'Failed to delete user' });
  }
}

// Listing Management
export async function getAllListings(req: Request, res: Response) {
  try {
    const { search, status, minRent, maxRent, page = 1, limit = 20 } = req.query;
    const offset = (Number(page) - 1) * Number(limit);

    let queryText = `
      SELECT l.*, u.name as owner_name, u.email as owner_email
      FROM listings l
      JOIN users u ON l.user_id = u.user_id
      WHERE 1=1
    `;
    const params: any[] = [];
    let paramCount = 1;

    if (search) {
      queryText += ` AND (l.address ILIKE $${paramCount} OR l.city ILIKE $${paramCount})`;
      params.push(`%${search}%`);
      paramCount++;
    }

    if (status) {
      queryText += ` AND l.status = $${paramCount}`;
      params.push(status);
      paramCount++;
    }

    if (minRent) {
      queryText += ` AND l.rent >= $${paramCount}`;
      params.push(Number(minRent));
      paramCount++;
    }

    if (maxRent) {
      queryText += ` AND l.rent <= $${paramCount}`;
      params.push(Number(maxRent));
      paramCount++;
    }

    const countResult = await query(`SELECT COUNT(*) FROM (${queryText}) as count_query`, params);
    const total = parseInt(countResult.rows[0].count);

    queryText += ` ORDER BY l.created_at DESC LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
    params.push(Number(limit), offset);

    const result = await query(queryText, params);

    res.json({
      listings: result.rows,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    console.error('Get all listings error:', error);
    res.status(500).json({ message: 'Failed to fetch listings' });
  }
}

export async function getListingDetails(req: Request, res: Response) {
  try {
    const { listingId } = req.params;

    const result = await query(
      `SELECT l.*, u.name as owner_name, u.email as owner_email, u.user_id as owner_id
       FROM listings l
       JOIN users u ON l.user_id = u.user_id
       WHERE l.listing_id = $1`,
      [listingId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Listing not found' });
    }

    res.json({ listing: result.rows[0] });
  } catch (error) {
    console.error('Get listing details error:', error);
    res.status(500).json({ message: 'Failed to fetch listing details' });
  }
}

export async function updateListing(req: Request, res: Response) {
  try {
    const { listingId } = req.params;
    const updates = req.body;

    const fields = Object.keys(updates).map((key, index) => `${key} = $${index + 2}`).join(', ');
    const values = Object.values(updates);

    await query(
      `UPDATE listings SET ${fields}, updated_at = CURRENT_TIMESTAMP WHERE listing_id = $1`,
      [listingId, ...values]
    );

    res.json({ message: 'Listing updated successfully' });
  } catch (error) {
    console.error('Update listing error:', error);
    res.status(500).json({ message: 'Failed to update listing' });
  }
}

export async function deleteListing(req: Request, res: Response) {
  try {
    const { listingId } = req.params;
    const { reason } = req.body;

    await query(
      `UPDATE listings SET status = 'removed', updated_at = CURRENT_TIMESTAMP WHERE listing_id = $1`,
      [listingId]
    );

    // Log the action
    await query(
      `INSERT INTO admin_actions (admin_id, action_type, target_listing_id, reason, created_at)
       VALUES ($1, 'delete_listing', $2, $3, CURRENT_TIMESTAMP)`,
      [req.user?.userId, listingId, reason]
    );

    res.json({ message: 'Listing deleted successfully' });
  } catch (error) {
    console.error('Delete listing error:', error);
    res.status(500).json({ message: 'Failed to delete listing' });
  }
}

export async function featureListing(req: Request, res: Response) {
  try {
    const { listingId } = req.params;
    const { featured } = req.body;

    await query(
      `UPDATE listings SET is_featured = $1, updated_at = CURRENT_TIMESTAMP WHERE listing_id = $2`,
      [featured, listingId]
    );

    res.json({ message: `Listing ${featured ? 'featured' : 'unfeatured'} successfully` });
  } catch (error) {
    console.error('Feature listing error:', error);
    res.status(500).json({ message: 'Failed to feature listing' });
  }
}

// Message Moderation
export async function getReportedMessages(req: Request, res: Response) {
  try {
    const result = await query(
      `SELECT DISTINCT c.conversation_id, c.created_at,
              u1.name as user1_name, u2.name as user2_name,
              r.report_id, r.issue_type, r.description
       FROM reports r
       JOIN conversations c ON r.target_conversation_id = c.conversation_id
       JOIN users u1 ON c.user1_id = u1.user_id
       JOIN users u2 ON c.user2_id = u2.user_id
       WHERE r.target_type = 'message' AND r.status = 'pending'
       ORDER BY r.created_at DESC`
    );

    res.json({ reportedConversations: result.rows });
  } catch (error) {
    console.error('Get reported messages error:', error);
    res.status(500).json({ message: 'Failed to fetch reported messages' });
  }
}

export async function getConversationMessages(req: Request, res: Response) {
  try {
    const { conversationId } = req.params;

    const result = await query(
      `SELECT m.*, u.name as sender_name
       FROM messages m
       JOIN users u ON m.sender_id = u.user_id
       WHERE m.conversation_id = $1
       ORDER BY m.created_at ASC`,
      [conversationId]
    );

    res.json({ messages: result.rows });
  } catch (error) {
    console.error('Get conversation messages error:', error);
    res.status(500).json({ message: 'Failed to fetch messages' });
  }
}

export async function deleteMessage(req: Request, res: Response) {
  try {
    const { messageId } = req.params;

    await query(
      `UPDATE messages SET content = '[Message deleted by moderator]', is_deleted = true WHERE message_id = $1`,
      [messageId]
    );

    res.json({ message: 'Message deleted successfully' });
  } catch (error) {
    console.error('Delete message error:', error);
    res.status(500).json({ message: 'Failed to delete message' });
  }
}

export async function banUserFromMessaging(req: Request, res: Response) {
  try {
    const { userId } = req.params;
    const { banned, reason } = req.body;

    await query(
      `UPDATE users SET messaging_banned = $1, updated_at = CURRENT_TIMESTAMP WHERE user_id = $2`,
      [banned, userId]
    );

    if (banned) {
      await query(
        `INSERT INTO admin_actions (admin_id, action_type, target_user_id, reason, created_at)
         VALUES ($1, 'ban_messaging', $2, $3, CURRENT_TIMESTAMP)`,
        [req.user?.userId, userId, reason]
      );
    }

    res.json({ message: `User ${banned ? 'banned from' : 'unbanned from'} messaging` });
  } catch (error) {
    console.error('Ban user from messaging error:', error);
    res.status(500).json({ message: 'Failed to update messaging ban' });
  }
}

// System Configuration
export async function getUniversities(req: Request, res: Response) {
  try {
    const result = await query(
      `SELECT * FROM universities ORDER BY name ASC`
    );
    res.json({ universities: result.rows });
  } catch (error) {
    console.error('Get universities error:', error);
    res.status(500).json({ message: 'Failed to fetch universities' });
  }
}

export async function addUniversity(req: Request, res: Response) {
  try {
    const { name, latitude, longitude, city, state, country } = req.body;

    const result = await query(
      `INSERT INTO universities (name, latitude, longitude, city, state, country)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [name, latitude, longitude, city, state, country || 'USA']
    );

    res.json({ university: result.rows[0] });
  } catch (error) {
    console.error('Add university error:', error);
    res.status(500).json({ message: 'Failed to add university' });
  }
}

export async function updateUniversity(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const updates = req.body;

    const fields = Object.keys(updates).map((key, index) => `${key} = $${index + 2}`).join(', ');
    const values = Object.values(updates);

    await query(
      `UPDATE universities SET ${fields} WHERE university_id = $1`,
      [id, ...values]
    );

    res.json({ message: 'University updated successfully' });
  } catch (error) {
    console.error('Update university error:', error);
    res.status(500).json({ message: 'Failed to update university' });
  }
}

export async function deleteUniversity(req: Request, res: Response) {
  try {
    const { id } = req.params;

    await query(`DELETE FROM universities WHERE university_id = $1`, [id]);

    res.json({ message: 'University deleted successfully' });
  } catch (error) {
    console.error('Delete university error:', error);
    res.status(500).json({ message: 'Failed to delete university' });
  }
}

export async function getCoworkingSpaces(req: Request, res: Response) {
  try {
    const result = await query(
      `SELECT * FROM coworking_spaces ORDER BY name ASC`
    );
    res.json({ coworkingSpaces: result.rows });
  } catch (error) {
    console.error('Get coworking spaces error:', error);
    res.status(500).json({ message: 'Failed to fetch coworking spaces' });
  }
}

export async function addCoworkingSpace(req: Request, res: Response) {
  try {
    const { name, brand, latitude, longitude, address, city, state } = req.body;

    const result = await query(
      `INSERT INTO coworking_spaces (name, brand, latitude, longitude, address, city, state)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [name, brand, latitude, longitude, address, city, state]
    );

    res.json({ coworkingSpace: result.rows[0] });
  } catch (error) {
    console.error('Add coworking space error:', error);
    res.status(500).json({ message: 'Failed to add coworking space' });
  }
}

export async function updateCoworkingSpace(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const updates = req.body;

    const fields = Object.keys(updates).map((key, index) => `${key} = $${index + 2}`).join(', ');
    const values = Object.values(updates);

    await query(
      `UPDATE coworking_spaces SET ${fields} WHERE space_id = $1`,
      [id, ...values]
    );

    res.json({ message: 'Coworking space updated successfully' });
  } catch (error) {
    console.error('Update coworking space error:', error);
    res.status(500).json({ message: 'Failed to update coworking space' });
  }
}

export async function deleteCoworkingSpace(req: Request, res: Response) {
  try {
    const { id } = req.params;

    await query(`DELETE FROM coworking_spaces WHERE space_id = $1`, [id]);

    res.json({ message: 'Coworking space deleted successfully' });
  } catch (error) {
    console.error('Delete coworking space error:', error);
    res.status(500).json({ message: 'Failed to delete coworking space' });
  }
}

// Feedback Management
export async function getAllFeedback(req: Request, res: Response) {
  try {
    const { type, page = 1, limit = 20 } = req.query;
    const offset = (Number(page) - 1) * Number(limit);

    let queryText = `
      SELECT f.*, u.name as user_name, u.email as user_email
      FROM feedback f
      JOIN users u ON f.user_id = u.user_id
      WHERE 1=1
    `;
    const params: any[] = [];
    let paramCount = 1;

    if (type) {
      queryText += ` AND f.feedback_type = $${paramCount}`;
      params.push(type);
      paramCount++;
    }

    const countResult = await query(`SELECT COUNT(*) FROM (${queryText}) as count_query`, params);
    const total = parseInt(countResult.rows[0].count);

    queryText += ` ORDER BY f.created_at DESC LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
    params.push(Number(limit), offset);

    const result = await query(queryText, params);

    res.json({
      feedback: result.rows,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    console.error('Get feedback error:', error);
    res.status(500).json({ message: 'Failed to fetch feedback' });
  }
}

export async function respondToFeedback(req: Request, res: Response) {
  try {
    const { feedbackId } = req.params;
    const { response } = req.body;

    await query(
      `UPDATE feedback SET admin_response = $1, responded_at = CURRENT_TIMESTAMP, responded_by = $2 WHERE feedback_id = $3`,
      [response, req.user?.userId, feedbackId]
    );

    res.json({ message: 'Response added successfully' });
  } catch (error) {
    console.error('Respond to feedback error:', error);
    res.status(500).json({ message: 'Failed to respond to feedback' });
  }
}

// Admin Management
export async function getAllAdmins(req: Request, res: Response) {
  try {
    const result = await query(
      `SELECT user_id, email, name, created_at, last_login, is_active
       FROM users
       WHERE role = 'admin'
       ORDER BY created_at DESC`
    );

    res.json({ admins: result.rows });
  } catch (error) {
    console.error('Get admins error:', error);
    res.status(500).json({ message: 'Failed to fetch admins' });
  }
}

export async function createAdmin(req: Request, res: Response) {
  try {
    const { email, name, password } = req.body;
    const bcrypt = require('bcrypt');
    const { v4: uuidv4 } = require('uuid');

    const passwordHash = await bcrypt.hash(password, 12);
    const userId = uuidv4();

    const result = await query(
      `INSERT INTO users (user_id, email, password_hash, name, role, verified_email, is_active)
       VALUES ($1, $2, $3, $4, 'admin', true, true)
       RETURNING user_id, email, name, role`,
      [userId, email, passwordHash, name]
    );

    res.json({ admin: result.rows[0] });
  } catch (error) {
    console.error('Create admin error:', error);
    res.status(500).json({ message: 'Failed to create admin' });
  }
}

export async function updateAdmin(req: Request, res: Response) {
  try {
    const { adminId } = req.params;
    const { name, email } = req.body;

    await query(
      `UPDATE users SET name = $1, email = $2, updated_at = CURRENT_TIMESTAMP WHERE user_id = $3 AND role = 'admin'`,
      [name, email, adminId]
    );

    res.json({ message: 'Admin updated successfully' });
  } catch (error) {
    console.error('Update admin error:', error);
    res.status(500).json({ message: 'Failed to update admin' });
  }
}

export async function deleteAdmin(req: Request, res: Response) {
  try {
    const { adminId } = req.params;

    // Prevent deleting yourself
    if (adminId === req.user?.userId) {
      return res.status(400).json({ message: 'Cannot delete your own admin account' });
    }

    await query(
      `UPDATE users SET is_active = false WHERE user_id = $1 AND role = 'admin'`,
      [adminId]
    );

    res.json({ message: 'Admin deleted successfully' });
  } catch (error) {
    console.error('Delete admin error:', error);
    res.status(500).json({ message: 'Failed to delete admin' });
  }
}

// Analytics
export async function getAnalyticsOverview(req: Request, res: Response) {
  try {
    const [users, listings, messages, reports] = await Promise.all([
      query(`SELECT COUNT(*) as total, COUNT(*) FILTER (WHERE created_at > NOW() - INTERVAL '30 days') as new_this_month FROM users WHERE role != 'admin'`),
      query(`SELECT COUNT(*) as total, COUNT(*) FILTER (WHERE created_at > NOW() - INTERVAL '30 days') as new_this_month FROM listings WHERE status = 'active'`),
      query(`SELECT COUNT(*) as total, COUNT(*) FILTER (WHERE created_at > NOW() - INTERVAL '30 days') as new_this_month FROM messages`),
      query(`SELECT COUNT(*) as total, COUNT(*) FILTER (WHERE status = 'pending') as pending FROM reports`),
    ]);

    res.json({
      users: users.rows[0],
      listings: listings.rows[0],
      messages: messages.rows[0],
      reports: reports.rows[0],
    });
  } catch (error) {
    console.error('Get analytics overview error:', error);
    res.status(500).json({ message: 'Failed to fetch analytics' });
  }
}

export async function getUserAnalytics(req: Request, res: Response) {
  try {
    const { period = '30' } = req.query;

    const result = await query(
      `SELECT DATE(created_at) as date, COUNT(*) as count
       FROM users
       WHERE created_at > NOW() - INTERVAL '${period} days' AND role != 'admin'
       GROUP BY DATE(created_at)
       ORDER BY date ASC`
    );

    const roleDistribution = await query(
      `SELECT role, COUNT(*) as count FROM users WHERE role != 'admin' GROUP BY role`
    );

    res.json({
      dailySignups: result.rows,
      roleDistribution: roleDistribution.rows,
    });
  } catch (error) {
    console.error('Get user analytics error:', error);
    res.status(500).json({ message: 'Failed to fetch user analytics' });
  }
}

export async function getListingAnalytics(req: Request, res: Response) {
  try {
    const { period = '30' } = req.query;

    const result = await query(
      `SELECT DATE(created_at) as date, COUNT(*) as count
       FROM listings
       WHERE created_at > NOW() - INTERVAL '${period} days'
       GROUP BY DATE(created_at)
       ORDER BY date ASC`
    );

    const statusDistribution = await query(
      `SELECT status, COUNT(*) as count FROM listings GROUP BY status`
    );

    const avgRent = await query(
      `SELECT AVG(rent) as average, MIN(rent) as minimum, MAX(rent) as maximum FROM listings WHERE status = 'active'`
    );

    res.json({
      dailyListings: result.rows,
      statusDistribution: statusDistribution.rows,
      rentStats: avgRent.rows[0],
    });
  } catch (error) {
    console.error('Get listing analytics error:', error);
    res.status(500).json({ message: 'Failed to fetch listing analytics' });
  }
}

export async function getMessageAnalytics(req: Request, res: Response) {
  try {
    const { period = '30' } = req.query;

    const result = await query(
      `SELECT DATE(created_at) as date, COUNT(*) as count
       FROM messages
       WHERE created_at > NOW() - INTERVAL '${period} days'
       GROUP BY DATE(created_at)
       ORDER BY date ASC`
    );

    const totalConversations = await query(
      `SELECT COUNT(*) as total FROM conversations`
    );

    res.json({
      dailyMessages: result.rows,
      totalConversations: totalConversations.rows[0].total,
    });
  } catch (error) {
    console.error('Get message analytics error:', error);
    res.status(500).json({ message: 'Failed to fetch message analytics' });
  }
}
