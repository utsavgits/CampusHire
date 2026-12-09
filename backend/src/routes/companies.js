const express = require('express');
const { body } = require('express-validator');

const ctrl = require('../controllers/companyController');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

const companyProfileRules = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Contact name is required')
    .isLength({ max: 100 })
    .withMessage('Contact name must be under 100 characters'),

  body('company_name')
    .trim()
    .notEmpty()
    .withMessage('Company name is required')
    .isLength({ max: 150 })
    .withMessage('Company name must be under 150 characters'),

  body('website')
    .optional({ nullable: true, checkFalsy: true })
    .isURL()
    .withMessage('Website must be a valid URL'),

  body('location')
    .optional({ nullable: true, checkFalsy: true })
    .isLength({ max: 100 })
    .withMessage('Location must be under 100 characters'),

  body('description')
    .optional({ nullable: true, checkFalsy: true })
    .isLength({ max: 1000 })
    .withMessage('Description must be under 1000 characters'),
];

const approvalRules = [
  body('is_approved')
    .isBoolean()
    .withMessage('is_approved must be true or false'),
];

router.get(
  '/',
  protect,
  authorize('admin'),
  ctrl.getAllCompanies
);

router.get(
  '/me',
  protect,
  authorize('company'),
  ctrl.getMyProfile
);

router.put(
  '/me',
  protect,
  authorize('company'),
  companyProfileRules,
  validate,
  ctrl.updateMyProfile
);

router.patch(
  '/:id/approve',
  protect,
  authorize('admin'),
  approvalRules,
  validate,
  ctrl.setApproval
);

module.exports = router;