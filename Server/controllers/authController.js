
import User from "../models/User.js";

// Synchronize Firebase user with MongoDB
export const syncUser = async (req, res) => {
    try {
        const { name, photoURL } = req.body;

        const user = await User.findOneAndUpdate(
            { firebaseUid: req.user.uid },
            {
                $set: {
                    email: req.user.email,
                    ...(name !== undefined && { name }),
                    ...(photoURL !== undefined && { photoURL })
                },
                $setOnInsert: {
                    firebaseUid: req.user.uid
                }
            },
            {
                new: true,
                upsert: true,
                runValidators: true,
                setDefaultsOnInsert: true
            }
        );

        return res.status(200).json({
            success: true,
            message: "User synchronized successfully",
            user
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Unable to synchronize user"
        });
    }
};

// Get current user profile
export const getMe = async (req, res) => {
    try {
        const user = await User.findOne({
            firebaseUid: req.user.uid
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User profile not found"
            });
        }

        return res.status(200).json({
            success: true,
            user
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
