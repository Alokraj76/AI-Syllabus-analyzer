
import { adminAuth } from "../config/firebase.js";

const protect = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Authentication token required"
            });
        }

        const token = authHeader.split(" ")[1];

        const decodedToken = await adminAuth.verifyIdToken(token);

        req.user = {
            uid: decodedToken.uid,
            email: decodedToken.email
        };

        next();

    } catch (error) {
       console.error("Authentication error:", {
    code: error.code,
    message: error.message
});

        return res.status(401).json({
            success: false,
            message: "Invalid or expired token"
        });
    }
};

export default protect;
