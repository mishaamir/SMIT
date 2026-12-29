const jwt = require("jsonwebtoken");

function authenticateToken(req, res, next) {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.startsWith("Bearer ")
        ? authHeader.slice(7)
        : null;

    if (!token) {
        return res.status(401).json({ message: "Access token required" });
    }

    try {
        const payload = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);

        if (payload.type !== "access") {
            return res.status(401).json({ message: "Invalid token type" });
        }

        req.user = { id: payload.userId, role: payload.role };
        next();
    } 
    
    catch (error) {
        return res.status(401).json({ message: "Invalid or expired token" });
    }
}

module.exports = authenticateToken;
