const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader) {
            console.log("token", authHeader);
            return res.status(401).json({ message: "No token provided" });
        }

        // Format: Bearer TOKEN
        const token = authHeader.split(" ")[1];

        if (!token) {
            return res.status(401).json({ message: "Invalid token format" });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.user = decoded; // attach user data to request
        req.userId = decoded.id;  

        next();
    } catch (error) {
        return res.status(401).json({ message: "Unauthorized" });
    }
};

module.exports = authMiddleware;

// const jwt = require('jsonwebtoken');

// const authMiddleware = (req, res, next) => {
//     try {

//         const authHeader = req.headers.authorization;

//         if (!authHeader) {
//             return res.status(401).json({
//                 success: false,
//                 message: "No token provided"
//             });
//         }

//         // Bearer TOKEN
//         const token = authHeader.split(" ")[1];
        
//         if (!token) {
//             return res.status(401).json({
//                 success: false,
//                 message: "Token missing"
//             });
//         }

//         const decoded = jwt.verify(token, process.env.JWT_SECRET);

//         // Attach user info to request
//         req.userId = decoded.userId;
//         req.user = decoded;

//         next();

//     } catch (error) {
//         return res.status(401).json({
//             success: false,
//             message: "Invalid or expired token"
//         });
//     }
// };

// module.exports = authMiddleware;