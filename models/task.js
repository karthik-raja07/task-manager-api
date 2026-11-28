
const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, "Task title is required"],
        minlength: [3, "Title must have at least 3 characters"],
        maxlength: [100, "Title cannot exceed 100 characters"],
        trim: true
    },

    completed: {
        type: Boolean,
        default: false
    },

    priority: {
        type: String,
        enum: ["low", "medium", "high"],
        default: "medium"
    },

    estimatedHours: {
        type: Number,
        min: [1, "Minimum is 1 hour"],
        max: [100, "Maximum is 100 hours"]
    },
    userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
    }

}, {
    timestamps: true
});

taskSchema.pre("save", function() {
    this.title = this.title.trim();
});


taskSchema.post("save", function(doc) {
    console.log("Task saved:", doc.title);
});

const Task = mongoose.model("Task", taskSchema);

module.exports = Task;
