import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

function authenticateToken(req, res, next) {
    const token = req.headers.authorization;

    if (!token) {
        return res.json({
            message: "Token is Required"
        });
    }
    else {
        jwt.verify(token.split(" ")[1], process.env.JWT_SECRET, (err, user) => {
            if (err) {
                return res.json({
                    message: "Invalid Token"
                });
            }
            else {
                req.user = user;
                next();
            }
        });
    }
}

export default authenticateToken;