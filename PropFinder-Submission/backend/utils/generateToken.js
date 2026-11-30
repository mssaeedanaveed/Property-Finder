import jwt from 'jsonwebtoken';

/**
 * Generate a signed JWT containing the user's id and role.
 * Token expires in 30 days.
 */
const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '30d' }
  );
};

export default generateToken;
