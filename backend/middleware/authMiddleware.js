const jwt = require('jsonwebtoken');

function authMiddleware(req, res, next) {
    const authHeader = req.headers['authorization'] || req.headers['x-access-token'];

    if (!authHeader) {
        return res.status(401).json({ message: "No token provided, authorization denied" });
    }

    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : authHeader;

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
        req.user = decoded.id || decoded.userId;
        req.userData = decoded;
        next();
    } catch (err) {
        return res.status(403).json({ message: "Token is not valid or has expired" });
    }
}

module.exports = authMiddleware;
