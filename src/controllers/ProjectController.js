import projectService from "../services/ProjectService.js";

// 🟢 Create
async function createProject(req, res) {
  try {
    const data = req.body;
    const project = await projectService.createProject(data);
    res.status(201).json(project);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// 🟢 Get All
async function getAllProjects(req, res) {
  try {
    const projects = await projectService.getAllProjects();
    res.status(200).json(projects);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// 🟢 Get By Id
async function getProjectById(req, res) {
  try {
    const { id } = req.params;
    const project = await projectService.getProjectById(id);
    res.status(200).json(project);
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
}

// 🟢 Update
async function updateProject(req, res) {
  try {
    const { id } = req.params;
    const data = req.body;
    const updatedProject = await projectService.updateProject(id, data);
    res.status(200).json(updatedProject);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// 🟢 Delete
async function deleteProject(req, res) {
  try {
    const { id } = req.params;
    const result = await projectService.deleteProject(id);
    res.status(200).json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// ✅ Export default 1 lần
export default {
  createProject,
  getAllProjects,
  getProjectById,
  updateProject,
  deleteProject,
};
