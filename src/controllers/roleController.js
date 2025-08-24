import roleService from "../services/roleService.js"

// controllers/roleController.js
export const createRole = async (req, res) => {
  try {
    const { name, description, adminUid } = req.body;
    // gọi service tạo role
    const id = await roleService.createRole(name, description, adminUid);
    res.status(201).json({ id, message: "Role created" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const updateRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, adminUid } = req.body;
    await roleService.updateRole(id, name, description, adminUid);
    res.json({ message: "Role updated" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const deleteRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { adminUid } = req.body;
    await roleService.deleteRole(id, adminUid);
    res.json({ message: "Role deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


export default { createRole, updateRole, deleteRole };
