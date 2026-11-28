
const mongoose = require("mongoose");
const Task = require("../models/Task");
const User = require("../models/user");

// Helper function for safe text searching
const escapeRegex = (text) => {
    return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};


// CREATE TASK
exports.createTask = async (req, res, next) => {
    try {
        const {
            title,
            completed,
            priority,
            estimatedHours
        } = req.body;

        if (typeof title !== "string" || !title.trim()) {
            return res.status(400).json({
                message: "Task title is required"
            });
        }

        // Get logged-in user's ID from authentication middleware
        const user = await User.findById(req.userId);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        // Automatically assign task to logged-in user
        const task = await Task.create({
            title,
            completed,
            priority,
            estimatedHours,
            userId: req.userId
        });

        res.status(201).json(task);

    } catch (error) {
        next(error);
    }
};


// GET ALL TASKS
// Search, filter, sorting and pagination
exports.getAllTasks = async (req, res, next) => {
    try {
        const {
            search,
            completed,
            priority,
            page = 1,
            limit = 10,
            sort = "newest"
        } = req.query;

        // Only retrieve the logged-in user's tasks
        const filter = {
            userId: req.userId
        };

        // Search by title
        if (search) {
            filter.title = {
                $regex: escapeRegex(search),
                $options: "i"
            };
        }

        // Filter by completed status
        if (completed !== undefined) {
            if (completed !== "true" && completed !== "false") {
                return res.status(400).json({
                    message: "completed must be true or false"
                });
            }

            filter.completed = completed === "true";
        }

        // Filter by priority
        if (priority !== undefined) {
            if (!["low", "medium", "high"].includes(priority)) {
                return res.status(400).json({
                    message: "Invalid priority"
                });
            }

            filter.priority = priority;
        }

        // Pagination
        const currentPage = Math.max(
            1,
            Number.parseInt(page, 10) || 1
        );

        const perPage = Math.min(
            50,
            Math.max(1, Number.parseInt(limit, 10) || 10)
        );

        const skip = (currentPage - 1) * perPage;

        // Sorting
        const sortOptions = {
            newest: { createdAt: -1 },
            oldest: { createdAt: 1 },
            title: { title: 1 }
        };

        if (!sortOptions[sort]) {
            return res.status(400).json({
                message: "Invalid sort option"
            });
        }

        // Retrieve only this user's matching tasks
        const tasks = await Task.find(filter)
            .populate("userId", "name email")
            .sort(sortOptions[sort])
            .skip(skip)
            .limit(perPage);

        // Count only this user's matching tasks
        const totalTasks = await Task.countDocuments(filter);

        res.json({
            currentPage,
            totalTasks,
            totalPages: Math.ceil(totalTasks / perPage),
            tasks
        });

    } catch (error) {
        next(error);
    }
};


// GET TASK BY ID
exports.getTasksById = async (req, res, next) => {
    try {
        const id = req.params.id;

        if (!mongoose.isObjectIdOrHexString(id)) {
            return res.status(400).json({
                message: "Invalid task ID"
            });
        }

        // Find task using both task ID and logged-in user's ID
        const task = await Task.findOne({
            _id: id,
            userId: req.userId
        }).populate("userId", "name email");

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.json(task);

    } catch (error) {
        next(error);
    }
};


// UPDATE COMPLETE TASK - PUT
exports.updateTask = async (req, res, next) => {
    try {
        const id = req.params.id;

        if (!mongoose.isObjectIdOrHexString(id)) {
            return res.status(400).json({
                message: "Invalid task ID"
            });
        }

        const {
            title,
            completed,
            priority,
            estimatedHours
        } = req.body;

        if (title === undefined || completed === undefined) {
            return res.status(400).json({
                message: "Title and completed are required for PUT"
            });
        }

        if (typeof title !== "string" || !title.trim()) {
            return res.status(400).json({
                message: "Valid title is required"
            });
        }

        if (typeof completed !== "boolean") {
            return res.status(400).json({
                message: "Completed must be true or false"
            });
        }

        const updates = {
            title,
            completed
        };

        if (priority !== undefined) {
            updates.priority = priority;
        }

        if (estimatedHours !== undefined) {
            updates.estimatedHours = estimatedHours;
        }

        // Update only if the task belongs to the logged-in user
        const task = await Task.findOneAndUpdate(
            {
                _id: id,
                userId: req.userId
            },
            updates,
            {
                new: true,
                runValidators: true
            }
        );

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.json(task);

    } catch (error) {
        next(error);
    }
};


// PARTIALLY UPDATE TASK - PATCH
exports.patchTask = async (req, res, next) => {
    try {
        const id = req.params.id;

        if (!mongoose.isObjectIdOrHexString(id)) {
            return res.status(400).json({
                message: "Invalid task ID"
            });
        }

        const {
            title,
            completed,
            priority,
            estimatedHours
        } = req.body;

        const updates = {};

        if (title !== undefined) {
            if (typeof title !== "string" || !title.trim()) {
                return res.status(400).json({
                    message: "Valid title is required"
                });
            }

            updates.title = title;
        }

        if (completed !== undefined) {
            if (typeof completed !== "boolean") {
                return res.status(400).json({
                    message: "Completed must be true or false"
                });
            }

            updates.completed = completed;
        }

        if (priority !== undefined) {
            updates.priority = priority;
        }

        if (estimatedHours !== undefined) {
            updates.estimatedHours = estimatedHours;
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "Provide at least one field to update"
            });
        }

        // Update only this user's task
        const task = await Task.findOneAndUpdate(
            {
                _id: id,
                userId: req.userId
            },
            updates,
            {
                new: true,
                runValidators: true
            }
        );

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.json(task);

    } catch (error) {
        next(error);
    }
};


// DELETE TASK
exports.deleteTaskById = async (req, res, next) => {
    try {
        const id = req.params.id;

        if (!mongoose.isObjectIdOrHexString(id)) {
            return res.status(400).json({
                message: "Invalid task ID"
            });
        }

        // Delete only if the task belongs to the logged-in user
        const task = await Task.findOneAndDelete({
            _id: id,
            userId: req.userId
        });

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.json({
            message: "Task deleted successfully"
        });

    } catch (error) {
        next(error);
    }
};
