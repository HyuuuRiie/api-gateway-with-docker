const express = require('express');
const AuthController = require('./auth.controller');
const {
  validateSignup,
  validateLogin,
  validateSendOtp,
  validateVerifyOtp,
  validateRefresh,
  validateLogout,
} = require('./auth.validator');
const authenticate = require('../../shared/middlewares/authenticate');

const router = express.Router();

router.post('/signup', validateSignup, AuthController.signup);
router.post('/send-otp', validateSendOtp, AuthController.sendOtp);
router.post('/verify-otp', validateVerifyOtp, AuthController.verifyOtp);
router.post('/login', validateLogin, AuthController.login);
router.post('/refresh', validateRefresh, AuthController.refresh);


router.get('/validate-token', authenticate, (req, res) => {
  // if  token valid
  // Set header untuk di forward ke hr service via nginx
  res
    .set('X-User-Id',    String(req.user.sub))
    .set('X-Username',   req.user.username   || '')
    .set('X-User-Roles', (req.user.roles || []).join(','))
    .status(200)
    .end();
});

router.get(
  '/users',
  authenticate,
  //authorize.roles('ADMIN', 'SUPER_ADMIN'),
  AuthController.getUsers
);

router.post('/logout', authenticate, validateLogout, AuthController.logout);
router.get('/me', authenticate, AuthController.me);

module.exports = router;
