const express = require('express');
const { body } = require('express-validator');

const ctrl = require('../controllers/studentController');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

const profileRules = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ max: 100 })
    .withMessage('Name must be under 100 characters'),

  body('branch_id')
    .isInt({ min: 1 })
    .withMessage('Valid branch is required'),

  body('year')
    .isInt({ min: 1, max: 4 })
    .withMessage('Year must be between 1 and 4'),

  body('cgpa')
    .isFloat({ min: 0, max: 10 })
    .withMessage('CGPA must be between 0 and 10'),

  body('phone')
    .optional({ nullable: true, checkFalsy: true })
    .isLength({ max: 15 })
    .withMessage('Phone must be under 15 characters'),

  body('skills')
    .optional({ nullable: true, checkFalsy: true })
    .isLength({ max: 500 })
    .withMessage('Skills must be under 500 characters'),

  body('resume_url')
    .optional({ nullable: true, checkFalsy: true })
    .isURL()
    .withMessage('Resume URL must be valid'),

  body('bio')
    .optional({ nullable: true, checkFalsy: true })
    .isLength({ max: 1000 })
    .withMessage('Bio must be under 1000 characters'),
];

router.get('/branches', ctrl.getBranches);

router.get(
  '/',
  protect,
  authorize('admin'),
  ctrl.getAllStudents
);

router.get(
  '/me',
  protect,
  authorize('student'),
  ctrl.getMyProfile
);

router.put(
  '/me',
  protect,
  authorize('student'),
  profileRules,
  validate,
  ctrl.updateMyProfile
);

module.exports = router;