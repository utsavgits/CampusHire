const express = require('express');
const { body, param } = require('express-validator');

const ctrl = require('../controllers/jobController');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

const idParamRule = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('Valid job id is required'),
];

const jobRules = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Job title is required')
    .isLength({ max: 150 })
    .withMessage('Job title must be under 150 characters'),

  body('description')
    .trim()
    .notEmpty()
    .withMessage('Job description is required')
    .isLength({ max: 5000 })
    .withMessage('Job description must be under 5000 characters'),

  body('job_type')
    .optional()
    .isIn(['full_time', 'internship'])
    .withMessage('Job type must be full_time or internship'),

  body('package_lpa')
    .isFloat({ min: 0 })
    .withMessage('Package must be a positive number'),

  body('location')
    .optional({ nullable: true, checkFalsy: true })
    .isLength({ max: 100 })
    .withMessage('Location must be under 100 characters'),

  body('min_cgpa')
    .optional()
    .isFloat({ min: 0, max: 10 })
    .withMessage('Minimum CGPA must be between 0 and 10'),

  body('eligible_year')
    .optional()
    .isInt({ min: 1, max: 4 })
    .withMessage('Eligible year must be between 1 and 4'),

  body('deadline')
    .isISO8601()
    .withMessage('Deadline must be a valid date'),

  body('branch_ids')
    .isArray({ min: 1 })
    .withMessage('Select at least one eligible branch'),

  body('branch_ids.*')
    .isInt({ min: 1 })
    .withMessage('Every branch id must be valid'),
];

router.get(
  '/',
  protect,
  authorize('admin'),
  ctrl.getAllJobs
);

router.get(
  '/eligible',
  protect,
  authorize('student'),
  ctrl.getEligibleJobs
);

router.get(
  '/mine',
  protect,
  authorize('company'),
  ctrl.getMyJobs
);

router.get(
  '/:id',
  protect,
  authorize('company', 'admin'),
  idParamRule,
  validate,
  ctrl.getJobById
);

router.post(
  '/',
  protect,
  authorize('company'),
  jobRules,
  validate,
  ctrl.createJob
);

router.put(
  '/:id',
  protect,
  authorize('company'),
  [...idParamRule, ...jobRules],
  validate,
  ctrl.updateJob
);

router.patch(
  '/:id/close',
  protect,
  authorize('company', 'admin'),
  idParamRule,
  validate,
  ctrl.closeJob
);

module.exports = router;