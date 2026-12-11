
import mongoose from "mongoose";
import StudyPlan from "../models/StudyPlan.js";
import Syllabus from "../models/Syllabus.js";
import generateStudySchedule from "../services/studyPlannerService.js";

// Create a study plan
export const createStudyPlan = async (req, res) => {
    try {
        const {
            syllabusId,
            title,
            dailyStudyHours,
            planningMethod,
            startDate
        } = req.body;

        if (!mongoose.Types.ObjectId.isValid(syllabusId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid syllabus ID."
            });
        }

        const syllabus = await Syllabus.findOne({
            _id: syllabusId,
            userId: req.user.uid
        });

        if (!syllabus || !syllabus.breakdown) {
            return res.status(404).json({
                success: false,
                message: "Analyzed syllabus not found."
            });
        }

        const hours = Number(dailyStudyHours ?? 3);

        if (!Number.isFinite(hours) || hours <= 0 || hours > 24) {
            return res.status(400).json({
                success: false,
                message: "Daily study hours must be between 1 and 24."
            });
        }

        const method = planningMethod || "both";

        if (!["ai", "manual", "both"].includes(method)) {
            return res.status(400).json({
                success: false,
                message: "Invalid planning method."
            });
        }

        const start = startDate ? new Date(startDate) : new Date();

        if (Number.isNaN(start.getTime())) {
            return res.status(400).json({
                success: false,
                message: "Invalid start date."
            });
        }

        let tasks = [];

        if (method === "ai" || method === "both") {
            const generatedTasks = await generateStudySchedule(
                syllabus.breakdown,
                hours,
                start.toISOString().split("T")[0]
            );

            tasks = generatedTasks.map((task) => ({
                ...task,
                source: "ai",
                status: "pending"
            }));
        }

        const studyPlan = await StudyPlan.create({
            userId: req.user.uid,
            syllabusId,
            title: title || syllabus.title,
            dailyStudyHours: hours,
            planningMethod: method,
            startDate: start,
            tasks
        });

        res.status(201).json({
            success: true,
            message: "AI study plan generated successfully!",
            studyPlan
        });

    } catch (error) {
        console.error("Study plan generation error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to generate study plan.",
            error: error.message
        });
    }
};


// Get all study plans
export const getMyStudyPlans = async (req, res) => {
    try {
        const studyPlans = await StudyPlan.find({
            userId: req.user.uid
        }).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: studyPlans.length,
            studyPlans
        });

    } catch (error) {
        console.error("Fetch study plans error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch study plans."
        });
    }
};


// Get one study plan
export const getStudyPlanById = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid study plan ID."
            });
        }

        const studyPlan = await StudyPlan.findOne({
            _id: req.params.id,
            userId: req.user.uid
        });

        if (!studyPlan) {
            return res.status(404).json({
                success: false,
                message: "Study plan not found."
            });
        }

        res.status(200).json({
            success: true,
            studyPlan
        });

    } catch (error) {
        console.error("Get study plan error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch study plan."
        });
    }
};


// Add a manual task
export const addStudyTask = async (req, res) => {
    try {
        const {
            unitName,
            topicName,
            date,
            estimatedHours,
            difficulty
        } = req.body;

        if (!unitName || !topicName || !date) {
            return res.status(400).json({
                success: false,
                message: "Unit, topic and date are required."
            });
        }

        const studyPlan = await StudyPlan.findOne({
            _id: req.params.id,
            userId: req.user.uid
        });

        if (!studyPlan) {
            return res.status(404).json({
                success: false,
                message: "Study plan not found."
            });
        }

        studyPlan.tasks.push({
            unitName,
            topicName,
            date,
            estimatedHours: estimatedHours ?? 1,
            difficulty: difficulty || "Medium",
            source: "manual"
        });

        await studyPlan.save();

        res.status(201).json({
            success: true,
            message: "Manual task added successfully!",
            studyPlan
        });

    } catch (error) {
        console.error("Add study task error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to add study task."
        });
    }
};


// Mark task as completed or pending
export const updateTaskStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const { id, taskId } = req.params;

        if (!["pending", "completed"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid task status."
            });
        }

        const studyPlan = await StudyPlan.findOne({
            _id: id,
            userId: req.user.uid
        });

        if (!studyPlan) {
            return res.status(404).json({
                success: false,
                message: "Study plan not found."
            });
        }

        const task = studyPlan.tasks.id(taskId);

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found."
            });
        }

        task.status = status;

        await studyPlan.save();

        res.status(200).json({
            success: true,
            message: "Task status updated successfully!",
            studyPlan
        });

    } catch (error) {
        console.error("Update task error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to update task status."
        });
    }
};


// Get study plan analytics
export const getStudyPlanAnalytics = async (req, res) => {
    try {
        const userId = req.user.uid;

        const [studyPlans, totalSyllabi] = await Promise.all([
            StudyPlan.find({ userId }),
            Syllabus.countDocuments({ userId })
        ]);

        // Collect all tasks
        const allTasks = studyPlans.flatMap((plan) =>
            plan.tasks.map((task) => ({
                ...task.toObject(),
                planTitle: plan.title
            }))
        );

        const completedTasks = allTasks.filter(
            (task) => task.status === "completed"
        );

        const pendingTasks = allTasks.filter(
            (task) => task.status === "pending"
        );

        const totalTasks = allTasks.length;

        // Calculate completion percentage
        const completionPercentage = totalTasks
            ? Math.round(
                (completedTasks.length / totalTasks) * 100
            )
            : 0;

        // Calculate study hours
        const totalEstimatedStudyHours = allTasks.reduce(
            (total, task) =>
                total + (Number(task.estimatedHours) || 0),
            0
        );

        const totalStudyHours = completedTasks.reduce(
            (total, task) =>
                total + (Number(task.estimatedHours) || 0),
            0
        );

        // Today's tasks
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const todayTasks = allTasks.filter((task) => {
            const taskDate = new Date(task.date);
            return taskDate >= today && taskDate < tomorrow;
        });

        // Weekly activity
        const weeklyActivity = Array.from(
            { length: 7 },
            (_, index) => {
                const date = new Date();
                date.setHours(0, 0, 0, 0);
                date.setDate(date.getDate() - (6 - index));

                const nextDate = new Date(date);
                nextDate.setDate(nextDate.getDate() + 1);

                const completed = completedTasks.filter((task) => {
                    const taskDate = new Date(task.date);
                    return taskDate >= date && taskDate < nextDate;
                }).length;

                return {
                    date: date.toISOString().split("T")[0],
                    completed
                };
            }
        );

        res.status(200).json({
            success: true,
            analytics: {
                totalSyllabi,
                totalTasks,
                completedTasks: completedTasks.length,
                pendingTasks: pendingTasks.length,
                completionPercentage,
                totalStudyHours,
                totalEstimatedStudyHours,
                todayTasks,
                todayTaskCount: todayTasks.length,
                weeklyActivity
            }
        });

    } catch (error) {
        console.error("Analytics error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch study analytics."
        });
    }
};

// Delete a study plan
export const deleteStudyPlan = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid study plan ID."
            });
        }

        const deletedPlan = await StudyPlan.findOneAndDelete({
            _id: id,
            userId: req.user.uid
        });

        if (!deletedPlan) {
            return res.status(404).json({
                success: false,
                message: "Study plan not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Study plan deleted successfully!"
        });

    } catch (error) {
        console.error("Delete study plan error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to delete study plan."
        });
    }
};
