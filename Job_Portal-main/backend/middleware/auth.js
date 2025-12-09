import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// compute __dirname in ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from backend folder if not already loaded
dotenv.config({ path: path.join(__dirname, '..', '.env') });

export function authenticate(req, res, next) {
	// Allow public access to external jobs endpoints when enabled
	if (process.env.EXTERNAL_JOBS_PUBLIC === 'true' && req.path && req.path.startsWith('/api/external-jobs')) {
		return next();
	}

	// Get token from header
	const authHeader = req.headers['authorization'] || req.headers['Authorization'];
	if (!authHeader || !authHeader.startsWith('Bearer ')) {
		return res.status(401).json({ message: 'No token provided' });
	}
	const token = authHeader.split(' ')[1];

	const secret = process.env.JWT_SECRET;
	if (!secret) {
		console.error('Auth Middleware Error: JWT_SECRET not set');
		return res.status(500).json({ message: 'Server misconfiguration' });
	}

	try {
		const payload = jwt.verify(token, secret);
		req.user = payload;
		return next();
	} catch (err) {
		console.error('Auth Middleware Error:', err);
		if (err.name === 'TokenExpiredError') {
			return res.status(401).json({ message: 'Token expired' });
		}
		return res.status(401).json({ message: 'Invalid token' });
	}
}

export default authenticate;