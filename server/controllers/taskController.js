const Task = require("../models/Task");

// CREATE: Add a new task
exports.createTask = async (req, res) => {
  try {
    const newTask = new Task({ ...req.body, user: req.user.id });
    const task = await newTask.save();
    res.json(task);
  } catch (err) {
    res.status(500).send("Server Error");
  }
};

// READ: Get all tasks for the logged-in user
exports.getTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ user: req.user.id }).sort({
      createdAt: -1,
    });
    res.json(tasks);
  } catch (err) {
    res.status(500).send("Server Error");
  }
};

// UPDATE: Change task title or status
exports.updateTask = async (req, res) => {
  try {
    let task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ msg: "Task not found" });

    // Check if task belongs to user
    if (task.user.toString() !== req.user.id)
      return res.status(401).json({ msg: "Unauthorized" });

    task = await Task.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { returnDocument: "after" }, // This does the exact same thing
    );
    res.json(task);
  } catch (err) {
    res.status(500).send("Server Error");
  }
};

// DELETE: Remove a task
exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ msg: "Task not found" });

    if (task.user.toString() !== req.user.id)
      return res.status(401).json({ msg: "Unauthorized" });

    await Task.findByIdAndDelete(req.params.id);
    res.json({ msg: "Task removed" });
  } catch (err) {
    res.status(500).send("Server Error");
  }
};
