
import { rateLimit } from "express-rate-limit";

// Signup and login protection
export const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,

    message: {
        success: false,
        message: "Too many authentication attempts. Please try again after 15 minutes."
    },

    standardHeaders: "draft-8",
    legacyHeaders: false
});

// File upload protection
export const uploadLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,

    handler: (req, res) => {

        return res.status(429).json({
            success: false,
            message: "Too many upload attempts. Please try again later."
        });
    },

    standardHeaders: "draft-8",
    legacyHeaders: false
});


export const downloadLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    limit: 30,
    message: {
        success: false,
        message: "Too many download attempts. Please try again later."
    },
    standardHeaders: "draft-8",
    legacyHeaders: false
});

// Share link creation protection
export const shareLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    message: {
        success: false,
        message: "Too many share-link attempts. Please try again later."
    },
    standardHeaders: "draft-8",
    legacyHeaders: false
});

export const publicShareLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 20,

    message: {
        success: false,
        message: "Too many download attempts. Please try again later."
    },

    standardHeaders: "draft-8",
    legacyHeaders: false
});