const argon2 = require('argon2');
const { v4: uuid } = require('uuid');
const config = require('../../../config');
const AppError = require('../../shared/utils/AppError');
const tokenHelper = require('../../shared/utils/tokenHelper');
const emailService = require('../../shared/utils/emailService');
const AuthRepository = require('./auth.repository');

const authHelper = require('../../shared/utils/authHelper');

const AuthService = {

  //SIGNUP
  async signup({ username, email, password, fullName }, meta = {}) {
    const [existEmail, existUsername] = await Promise.all([
      AuthRepository.findByEmail(email),
      AuthRepository.findByUsername(username),
    ]);
    if (existEmail) throw new AppError('Email sudah terdaftar', 409);
    if (existUsername) throw new AppError('Username sudah dipakai', 409);

    const passwordHash = await argon2.hash(password, config.argon2);
    const userId = await AuthRepository.createUser({ username, email, passwordHash, fullName });

    await AuthRepository.assignDefaultRole(userId);

    // Gunakan helper
    const otp = authHelper.generateOtp();
    const otpHash = await argon2.hash(otp, { ...config.argon2, memoryCost: 19456, timeCost: 2 });
    await AuthRepository.createOtp({ userId, otpHash, purpose: 'EMAIL_VERIFY', expiresAt: authHelper.otpExpiresAt() });
    await emailService.sendOtp({ to: email, username, otp, purpose: 'EMAIL_VERIFY' });

    await AuthRepository.createAuditLog({
      userId, action: 'REGISTER', status: 'SUCCESS',
      ipAddress: meta.ip, userAgent: meta.userAgent,
      detail: `User ${username} registered`,
    });

    return { userId, email, message: `OTP verifikasi telah dikirim ke ${email}` };
  },

  //SEND OTP
  async sendOtp({ email, purpose }, meta = {}) {
    const user = await AuthRepository.findByEmail(email);
    if (!user) throw new AppError('Email tidak ditemukan', 404);

    if (purpose === 'EMAIL_VERIFY' && user.is_active)
      throw new AppError('Akun sudah terverifikasi', 400);

    // Gunakan helper
    const otp = authHelper.generateOtp();
    const otpHash = await argon2.hash(otp, { ...config.argon2, memoryCost: 19456, timeCost: 2 });
    await AuthRepository.createOtp({ userId: user.user_id, otpHash, purpose, expiresAt: authHelper.otpExpiresAt() });
    await emailService.sendOtp({ to: user.email, username: user.username, otp, purpose });

    return { message: `OTP baru telah dikirim ke ${email}` };
  },

  //VERIFY OTP 
  async verifyOtp({ email, otp, purpose }, meta = {}) {
    const user = await AuthRepository.findByEmail(email);
    if (!user) throw new AppError('Email tidak ditemukan', 404);

    const otpRecord = await AuthRepository.findActiveOtp(user.user_id, purpose);
    if (!otpRecord)
      throw new AppError('OTP tidak valid atau sudah expired. Minta OTP baru.', 400);

    if (otpRecord.attempts >= otpRecord.max_attempts) {
      await AuthRepository.markOtpUsed(otpRecord.otp_id);
      throw new AppError('Terlalu banyak percobaan. Minta OTP baru.', 429);
    }

    const valid = await argon2.verify(otpRecord.otp_hash, otp);
    if (!valid) {
      await AuthRepository.incrementOtpAttempts(otpRecord.otp_id);
      const remaining = otpRecord.max_attempts - (otpRecord.attempts + 1);
      throw new AppError(`OTP salah. Sisa percobaan: ${remaining}`, 400);
    }

    await AuthRepository.markOtpUsed(otpRecord.otp_id);

    if (purpose === 'EMAIL_VERIFY') {
      await AuthRepository.activateUser(user.user_id);
      const { roles, permissions } = await AuthRepository.getUserRolesAndPermissions(user.user_id);

      // Gunakan helper
      const payload = authHelper.buildJwtPayload({ ...user.toJSON(), is_active: true }, roles, permissions);
      const accessToken = tokenHelper.signAccess(payload);
      const refreshToken = uuid();
      const decoded = tokenHelper.decode(accessToken);

      await Promise.all([
        AuthRepository.saveToken({
          userId: user.user_id, tokenType: 'ACCESS_JTI',
          tokenValue: decoded.jti, expiresAt: new Date(decoded.exp * 1000), ipAddress: meta.ip,
        }),
        AuthRepository.saveToken({
          userId: user.user_id, tokenType: 'REFRESH',
          tokenValue: refreshToken, expiresAt: authHelper.refreshExpiresAt(),
          deviceInfo: meta.userAgent, ipAddress: meta.ip,
        }),
      ]);

      await AuthRepository.createAuditLog({
        userId: user.user_id, action: 'EMAIL_VERIFY', status: 'SUCCESS',
        ipAddress: meta.ip, detail: 'Email berhasil diverifikasi',
      });

      return {
        verified: true,
        message: 'Akun berhasil diverifikasi',
        // Gunakan helper
        ...authHelper.buildAuthResponse(
          { ...user.toJSON(), is_active: true },
          roles, permissions, accessToken, refreshToken
        ),
      };
    }

    return { verified: true, message: 'OTP berhasil diverifikasi', userId: user.user_id };
  },

  //LOGIN
  async login({ identifier, password }, meta = {}) {
    const user = identifier.includes('@')
      ? await AuthRepository.findByEmail(identifier)
      : await AuthRepository.findByUsername(identifier);

    const INVALID = 'Email/username atau password salah';
    if (!user) throw new AppError(INVALID, 401);

    if (!user.is_active)
      throw new AppError('Akun belum diverifikasi. Cek email untuk kode OTP.', 403);

    if (user.locked_until && new Date(user.locked_until) > new Date())
      throw new AppError(
        `Akun terkunci hingga ${new Date(user.locked_until).toLocaleString('id-ID')}.`,
        423
      );

    const valid = await argon2.verify(user.password_hash, password);

    if (!valid) {
      const newAttempts = (user.failed_attempts || 0) + 1;
      const shouldLock = newAttempts >= config.lockout.maxFailedAttempts;
      const lockoutAt = shouldLock
        ? new Date(Date.now() + config.lockout.lockMinutes * 60 * 1000)
        : null;

      await AuthRepository.incrementFailedAttempts(user.user_id, lockoutAt);
      await AuthRepository.createAuditLog({
        userId: user.user_id, action: 'LOGIN', status: 'FAILED',
        ipAddress: meta.ip, userAgent: meta.userAgent,
        detail: `Attempt ${newAttempts}/${config.lockout.maxFailedAttempts}`,
      });

      if (shouldLock)
        throw new AppError(
          `Akun dikunci ${config.lockout.lockMinutes} menit karena terlalu banyak percobaan gagal.`,
          423
        );

      throw new AppError(INVALID, 401);
    }

    await AuthRepository.resetFailedAttempts(user.user_id, meta.ip);
    const { roles, permissions } = await AuthRepository.getUserRolesAndPermissions(user.user_id);

    // Gunakan helper
    const payload = authHelper.buildJwtPayload(user.toJSON(), roles, permissions);
    const accessToken = tokenHelper.signAccess(payload);
    const refreshToken = uuid();
    const decoded = tokenHelper.decode(accessToken);

    await Promise.all([
      AuthRepository.saveToken({
        userId: user.user_id, tokenType: 'ACCESS_JTI',
        tokenValue: decoded.jti, expiresAt: new Date(decoded.exp * 1000), ipAddress: meta.ip,
      }),
      AuthRepository.saveToken({
        userId: user.user_id, tokenType: 'REFRESH',
        tokenValue: refreshToken, expiresAt: authHelper.refreshExpiresAt(),
        deviceInfo: meta.userAgent, ipAddress: meta.ip,
      }),
    ]);

    await AuthRepository.createAuditLog({
      userId: user.user_id, action: 'LOGIN', status: 'SUCCESS',
      ipAddress: meta.ip, userAgent: meta.userAgent,
      detail: `Login dari ${meta.ip || 'unknown'}`,
    });

    // Gunakan helper
    return authHelper.buildAuthResponse(user.toJSON(), roles, permissions, accessToken, refreshToken);
  },

  //REFRESH TOKEN 
  async refreshToken({ refreshToken }, meta = {}) {
    const tokenRecord = await AuthRepository.findRefreshToken(refreshToken);
    if (!tokenRecord)
      throw new AppError('Refresh token tidak valid atau sudah expired', 401);

    const user = await AuthRepository.findUserById(tokenRecord.user_id);
    if (!user || !user.is_active)
      throw new AppError('Akun tidak aktif', 403);

    const { roles, permissions } = await AuthRepository.getUserRolesAndPermissions(user.user_id);
    await AuthRepository.revokeToken(refreshToken, 'REFRESH');

    // Gunakan helper
    const payload = authHelper.buildJwtPayload(user.toJSON(), roles, permissions);
    const newAccessToken = tokenHelper.signAccess(payload);
    const newRefreshToken = uuid();
    const decoded = tokenHelper.decode(newAccessToken);

    await Promise.all([
      AuthRepository.saveToken({
        userId: user.user_id, tokenType: 'ACCESS_JTI',
        tokenValue: decoded.jti, expiresAt: new Date(decoded.exp * 1000), ipAddress: meta.ip,
      }),
      AuthRepository.saveToken({
        userId: user.user_id, tokenType: 'REFRESH',
        tokenValue: newRefreshToken, expiresAt: authHelper.refreshExpiresAt(), ipAddress: meta.ip,
      }),
    ]);

    await AuthRepository.createAuditLog({
      userId: user.user_id, action: 'TOKEN_REFRESH', status: 'SUCCESS', ipAddress: meta.ip,
    });

    // Gunakan helper
    return authHelper.buildAuthResponse(user.toJSON(), roles, permissions, newAccessToken, newRefreshToken);
  },

  //LOGOUT
  async logout({ userId, jti, refreshToken }, meta = {}) {
    await AuthRepository.revokeAllUserTokens(userId, 'LOGOUT');
    await AuthRepository.createAuditLog({
      userId, action: 'LOGOUT', status: 'SUCCESS', ipAddress: meta.ip,
    });
    return { message: 'Logout berhasil' };
  },

  //ME
  async me(userId) {
    const user = await AuthRepository.findUserById(userId);
    if (!user) throw new AppError('User tidak ditemukan', 404);

    const { roles, permissions } = await AuthRepository.getUserRolesAndPermissions(userId);

    return {
      user: {
        userId: user.user_id,
        username: user.username,
        email: user.email,
        fullName: user.full_name,
        phoneNumber: user.phone_number,
        profilePictureUrl: user.profile_picture_url,
        isActive: user.is_active,
        createdAt: user.created_at,
      },
      roles: roles.map(r => ({
        roleId: r.role_id, roleCode: r.role_code, roleName: r.role_name,
      })),
      permissions: permissions.map(p => ({
        permissionCode: p.permission_code, module: p.module, action: p.action,
      })),
    };
  },

 /*  async getUsers(query = {}) {
    const page = Math.max(1, parseInt(query.page) || 1);
    const limit = Math.min(100, parseInt(query.limit) || 10);
    const search = query.search?.trim() || undefined;

    return AuthRepository.findAllUsers({ page, limit, search });
  }, */

  async getUsers(query = {}) {
    const page = Math.max(1, parseInt(query.page) || 1);
    const limit = Math.min(100, parseInt(query.limit) || 10);
    const search = query.search?.trim() || undefined;

    const result = await AuthRepository.findAllUsers({ page, limit, search });

    // Transform alias panjang jadi 'roles' yang lebih bersih
    const data = result.data.map(user => {
      const plain = user.toJSON();
      plain.roles = plain.role_id_roles_user_roles || [];
      delete plain.role_id_roles_user_roles;
      return plain;
    });

    return { data, pagination: result.pagination };
  },

};

module.exports = AuthService;