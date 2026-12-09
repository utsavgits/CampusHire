const express = require('express');
const { body, param } = require('express-validator');

const ctrl = require('../controllers/applicationController');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

const applyRules = [
  body('job_id')
    .isInt({ min: 1 })
    .withMessage('Valid job id is required'),
];

const statusRules = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('Valid application id is required'),

  body('status')
    .isIn(['shortlisted', 'selected', 'rejected'])
    .withMessage('Status must be shortlisted, selected or rejected'),
];

const jobIdParamRule = [
  param('jobId')
    .isInt({ min: 1 })
    .withMessage('Valid job id is required'),
];

router.post(
  '/',
  protect,
  authorize('student'),
  applyRules,
  validate,
  ctrl.applyToJob
);

router.get(
  '/mine',
  protect,
  authorize('student'),
  ctrl.getMyApplications
);

router.get(
  '/job/:jobId',
  protect,
  authorize('company', 'admin'),
  jobIdParamRule,
  validate,
  ctrl.getJobApplicants
);

router.patch(
  '/:id/status',
  protect,
  authorize('company', 'admin'),
  statusRules,
  validate,
  ctrl.updateApplicationStatus
);

module.exports = router;