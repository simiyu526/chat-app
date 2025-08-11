import User from '../models/User.js';
import { signToken } from '../middleware/auth.js';
import speakeasy from 'speakeasy';
import qrcode from 'qrcode';

export async function register(req, res) {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) return res.status(400).json({ message: 'Missing fields' });
    const existing = await User.findOne({ $or: [{ email }, { username: username.toLowerCase() }] });
    if (existing) return res.status(409).json({ message: 'User already exists' });
    const user = await User.create({ username: username.toLowerCase(), email, password });
    const token = signToken(user._id.toString());
    res.status(201).json({ token, user: sanitize(user) });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
}

export async function login(req, res) {
  try {
    const { emailOrUsername, password, otp } = req.body;
    const query = emailOrUsername?.includes('@') ? { email: emailOrUsername } : { username: emailOrUsername?.toLowerCase() };
    const user = await User.findOne(query);
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });
    const ok = await user.comparePassword(password || '');
    if (!ok) return res.status(400).json({ message: 'Invalid credentials' });

    if (user.twoFactorEnabled) {
      if (!otp) return res.status(403).json({ message: '2FA_REQUIRED' });
      const verified = speakeasy.totp.verify({ secret: user.twoFactorSecret, encoding: 'base32', token: otp, window: 1 });
      if (!verified) return res.status(403).json({ message: 'INVALID_OTP' });
    }

    const token = signToken(user._id.toString());
    res.json({ token, user: sanitize(user) });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
}

export async function me(req, res) {
  const user = await User.findById(req.userId).select('-password -twoFactorSecret');
  res.json(user);
}

export async function setup2FA(req, res) {
  try {
    const user = await User.findById(req.userId);
    const secret = speakeasy.generateSecret({ name: `PhotoSocial (${user.username})` });
    const otpauth = secret.otpauth_url;
    const dataUrl = await qrcode.toDataURL(otpauth);
    user.twoFactorSecret = secret.base32;
    await user.save();
    res.json({ otpauthUrl: otpauth, qrCodeDataUrl: dataUrl, base32: secret.base32 });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
}

export async function enable2FA(req, res) {
  try {
    const { otp } = req.body;
    const user = await User.findById(req.userId);
    const verified = speakeasy.totp.verify({ secret: user.twoFactorSecret, encoding: 'base32', token: otp, window: 1 });
    if (!verified) return res.status(400).json({ message: 'Invalid OTP' });
    user.twoFactorEnabled = true;
    await user.save();
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
}

export async function disable2FA(req, res) {
  const user = await User.findById(req.userId);
  user.twoFactorEnabled = false;
  user.twoFactorSecret = '';
  await user.save();
  res.json({ ok: true });
}

function sanitize(user) {
  const obj = user.toObject();
  delete obj.password;
  delete obj.twoFactorSecret;
  return obj;
}