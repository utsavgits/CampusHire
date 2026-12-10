
const express = require('express');
const { body } = require('express-validator');

const ctrl = require('../controllers/authController');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');

const router = express.Router();

const signupRules = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ max: 100 })
    .withMessage('Name must be under 100 characters'),

  body('email')
    .trim()
    .isEmail()
    .withMessage('Valid email is required')
    .normalizeEmail(),

  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long')
    .matches(/[A-Z]/)
    .withMessage('Password must contain at least one uppercase letter')
    .matches(/[0-9]/)
    .withMessage('Password must contain at least one number'),

  body('role')
    .isIn(['student', 'company'])
    .withMessage('Role must be student or company'),

  body('roll_no')
    .if(body('role').equals('student'))
    .trim()
    .notEmpty()
    .withMessage('Roll number is required for student signup'),

  body('branch_id')
    .if(body('role').equals('student'))
    .isInt({ min: 1 })
    .withMessage('Branch is required for student signup'),

  body('year')
    .if(body('role').equals('student'))
    .isInt({ min: 1, max: 4 })
    .withMessage('Year must be between 1 and 4'),

  body('cgpa')
    .if(body('role').equals('student'))
    .isFloat({ min: 0, max: 10 })
    .withMessage('CGPA must be between 0 and 10'),

  body('company_name')
    .if(body('role').equals('company'))
    .trim()
    .notEmpty()
    .withMessage('Company name is required for company signup'),
];

const loginRules = [
  body('email')
    .trim()
    .isEmail()
    .withMessage('Valid email is required')
    .normalizeEmail(),

  body('password')
    .notEmpty()
    .withMessage('Password is required'),
];

const forgotPasswordRules = [
  body('email')
    .trim()
    .isEmail()
    .withMessage('Valid email is required')
    .normalizeEmail(),
];

const resetPasswordRules = [
  body('token')
    .trim()
    .notEmpty()
    .withMessage('Reset token is required'),

  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long')
    .matches(/[A-Z]/)
    .withMessage('Password must contain at least one uppercase letter')
    .matches(/[0-9]/)
    .withMessage('Password must contain at least one number'),
];

router.post('/signup', signupRules, validate, ctrl.signup);

router.post('/login', loginRules, validate, ctrl.login);

router.post(
  '/forgot-password',
  forgotPasswordRules,
  validate,
  ctrl.forgotPassword
);

router.post(
  '/reset-password',
  resetPasswordRules,
  validate,
  ctrl.resetPassword
);

router.get('/me', protect, ctrl.me);

module.exports = router;
