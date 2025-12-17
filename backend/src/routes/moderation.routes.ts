import { Router } from 'express';
import { moderationController } from '../controllers/moderation.controller';
import { authenticate } from '../middleware/auth.middleware';
import { upload } from '../middleware/upload.middleware';

const router = Router();

// ID Verification Routes
router.post(
  '/profiles/:userId/verify-id',
  authenticate,
  upload.single('document'),
  moderationController.submitIdVerification.bind(moderationController)
);

router.get(
  '/profiles/:userId/verification-status',
  authenticate,
  moderationController.getVerificationStatus.bind(moderationController)
);

router.get(
  '/verifications/pending',
  authenticate,
  moderationController.getPendingVerifications.bind(moderationController)
);

router.patch(
  '/verifications/:userId/approve',
  authenticate,
  moderationController.approveVerification.bind(moderationController)
);

router.patch(
  '/verifications/:userId/reject',
  authenticate,
  moderationController.rejectVerification.bind(moderationController)
);

// Listing Moderation Routes
router.get(
  '/listings/flagged',
  authenticate,
  moderationController.getFlaggedListings.bind(moderationController)
);

router.patch(
  '/listings/:listingId/approve',
  authenticate,
  moderationController.approveListing.bind(moderationController)
);

router.patch(
  '/listings/:listingId/reject',
  authenticate,
  moderationController.rejectListing.bind(moderationController)
);

// Report Routes
router.post(
  '/reports',
  authenticate,
  moderationController.createReport.bind(moderationController)
);

router.get(
  '/reports',
  authenticate,
  moderationController.getReports.bind(moderationController)
);

router.patch(
  '/reports/:reportId/resolve',
  authenticate,
  moderationController.resolveReport.bind(moderationController)
);

router.patch(
  '/reports/:reportId/dismiss',
  authenticate,
  moderationController.dismissReport.bind(moderationController)
);

export default router;
