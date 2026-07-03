import jwt from "jsonwebtoken";
export const Middleware = (req, res, next) => {
    const authHeader = req.headers["authorization"];
    if (!authHeader) {
        return res.status(401).json({ message: "No token provided" });
    }
    const token = authHeader.startsWith("Bearer ")
        ? authHeader.split(" ")[1]
        : authHeader;
    if (!token) {
        return res.status(401).json({ message: "No token provided" });
    }
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        //@ts-ignore
        req.userId = decoded.userId;
        next();
        return;
    }
    catch (err) {
        return res.status(403).json({ message: "Invalid or expired token" });
    }
};
//# sourceMappingURL=middleware.js.map