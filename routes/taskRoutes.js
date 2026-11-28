const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
    getAllTasks,
    createTask,
    getTasksById,
    deleteTaskById,
    updateTask,
    patchTask
} = require("../controllers/taskController");

router.get("/", authMiddleware, getAllTasks);

router.get("/:id", authMiddleware, getTasksById);

router.post("/", authMiddleware, createTask);

router.put("/:id", authMiddleware, updateTask);

router.patch("/:id", authMiddleware, patchTask);

router.delete("/:id", authMiddleware, deleteTaskById);

module.exports = router;