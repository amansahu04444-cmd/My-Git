function authorizeMiddleware(requiredRole) {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ message: "Unauthorized access" });
        }
        if (requiredRole && req.userData?.role !== requiredRole) {
            return res.status(403).json({ message: "Forbidden: insufficient permissions" });
        }
        next();
    };
}

module.exports = authorizeMiddleware;
