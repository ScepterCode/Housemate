import { Router } from 'express';
import { authenticateToken, requireAdmin } from '../middleware/auth.middleware';
import * as adminController from '../controllers/admin.controller';

const router = Router();

// All routes require admin authentication
router.use(authenticateToken, requireAdmin);

// User Management
router.get('/users', adminController.getAllUsers);
router.get('/users/:userId', adminController.getUserDetails);
router.patch('/users/:userId/suspend', adminController.suspendUser);
router.patch('/users/:userId/activate', adminController.activateUser);
router.delete('/users/:userId', adminController.deleteUser);

// Listing Management
router.get('/listings', adminController.getAllListings);
router.get('/listings/:listingId', adminController.getListingDetails);
router.patch('/listings/:listingId', adminController.updateListing);
router.delete('/listings/:listingId', adminController.deleteListing);
router.patch('/listings/:listingId/feature', adminController.featureListing);

// Message Moderation
router.get('/messages/reported', adminController.getReportedMessages);
router.get('/messages/conversation/:conversationId', adminController.getConversationMessages);
router.delete('/messages/:messageId', adminController.deleteMessage);
router.patch('/users/:userId/ban-messaging', adminController.banUserFromMessaging);

// System Configuration
router.get('/config/universities', adminController.getUniversities);
router.post('/config/universities', adminController.addUniversity);
router.patch('/config/universities/:id', adminController.updateUniversity);
router.delete('/config/universities/:id', adminController.deleteUniversity);

router.get('/config/coworking-spaces', adminController.getCoworkingSpaces);
router.post('/config/coworking-spaces', adminController.addCoworkingSpace);
router.patch('/config/coworking-spaces/:id', adminController.updateCoworkingSpace);
router.delete('/config/coworking-spaces/:id', adminController.deleteCoworkingSpace);

// Feedback Management
router.get('/feedback', adminController.getAllFeedback);
router.patch('/feedback/:feedbackId/respond', adminController.respondToFeedback);

// Admin Management
router.get('/admins', adminController.getAllAdmins);
router.post('/admins', adminController.createAdmin);
router.patch('/admins/:adminId', adminController.updateAdmin);
router.delete('/admins/:adminId', adminController.deleteAdmin);

// Analytics
router.get('/analytics/overview', adminController.getAnalyticsOverview);
router.get('/analytics/users', adminController.getUserAnalytics);
router.get('/analytics/listings', adminController.getListingAnalytics);
router.get('/analytics/messages', adminController.getMessageAnalytics);

export default router;
