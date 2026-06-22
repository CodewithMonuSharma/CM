import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models/User';
import { Session } from '../models/Session';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken, authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

// POST /api/auth/register (public - citizen self-registration)
router.post('/register', async (req: Request, res: Response) => {
  try {
    const { fullName, email, phone, password } = req.body;

    if (!fullName || !email || !phone || !password) {
      return res.status(400).json({ success: false, message: 'All fields are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    }

    const existing = await User.findOne({ $or: [{ email: email.toLowerCase() }, { phone }] });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Email or phone number already registered' });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({
      fullName: fullName.trim(),
      email: email.toLowerCase().trim(),
      phone: phone.trim(),
      passwordHash,
      role: 'citizen',
    });

    return res.status(201).json({
      success: true,
      message: 'Account created successfully',
      data: {
        user: {
          _id: user._id,
          fullName: user.fullName,
          email: user.email,
          phone: user.phone,
          role: user.role,
        },
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error', error: err });
  }
});

// POST /api/auth/login
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase(), isActive: true });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Incorrect email or password' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Incorrect email or password' });
    }

    const accessToken = generateAccessToken({
      userId: user._id.toString(),
      role: user.role,
      departmentId: user.departmentId?.toString(),
    });

    const refreshToken = generateRefreshToken({ userId: user._id.toString() });

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);
    await Session.create({
      userId: user._id,
      refreshToken,
      ipAddress: req.ip,
      deviceInfo: req.headers['user-agent'],
      expiresAt,
    });

    user.lastLogin = new Date();
    await user.save();

    return res.json({
      success: true,
      data: {
        accessToken,
        refreshToken,
        user: {
          _id: user._id,
          fullName: user.fullName,
          email: user.email,
          phone: user.phone,
          role: user.role,
          departmentId: user.departmentId,
          profileImage: user.profileImage,
        },
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error', error: err });
  }
});

// POST /api/auth/refresh
router.post('/refresh', async (req: Request, res: Response) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(400).json({ success: false, message: 'Refresh token required' });
    }

    const decoded: any = verifyRefreshToken(refreshToken);
    const session = await Session.findOne({ userId: decoded.userId, refreshToken });
    if (!session || session.expiresAt < new Date()) {
      return res.status(401).json({ success: false, message: 'Invalid or expired refresh token' });
    }

    const user = await User.findById(decoded.userId);
    if (!user || !user.isActive) {
      return res.status(401).json({ success: false, message: 'User not found' });
    }

    const newAccessToken = generateAccessToken({
      userId: user._id.toString(),
      role: user.role,
      departmentId: user.departmentId?.toString(),
    });

    const newRefreshToken = generateRefreshToken({ userId: user._id.toString() });

    // Rotate refresh token
    const newExpiry = new Date();
    newExpiry.setDate(newExpiry.getDate() + 30);
    await Session.findByIdAndUpdate(session._id, {
      refreshToken: newRefreshToken,
      expiresAt: newExpiry,
    });

    return res.json({ success: true, data: { accessToken: newAccessToken, refreshToken: newRefreshToken } });
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid refresh token' });
  }
});

// POST /api/auth/logout
router.post('/logout', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { refreshToken } = req.body;
    if (refreshToken) {
      await Session.deleteOne({ userId: req.user?.userId, refreshToken });
    }
    return res.json({ success: true, message: 'Logged out successfully' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/auth/change-password
router.post('/change-password', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user?.userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) return res.status(400).json({ success: false, message: 'Current password is incorrect' });

    user.passwordHash = await bcrypt.hash(newPassword, 12);
    await user.save();

    // Invalidate all sessions
    await Session.deleteMany({ userId: user._id });

    return res.json({ success: true, message: 'Password updated successfully' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

export default router;
