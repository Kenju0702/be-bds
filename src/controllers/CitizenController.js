import citizenService from "../services/CitizenService.js";

async function getAll(req, res) {
  try {
    const citizens = await citizenService.getAll();
    res.json(citizens);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function getById(req, res) {
  try {
    const citizen = await citizenService.getById(req.params.id);
    res.json(citizen);
  } catch (error) {
    res.status(404).json({ error: error.message });
  }
}

async function create(req, res) {
  try {
    const newCitizen = await citizenService.create(req.body);
    res.status(201).json(newCitizen);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
}

async function update(req, res) {
  try {
    const updated = await citizenService.update(req.params.id, req.body);
    res.json(updated);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
}

async function remove(req, res) {
  try {
    const result = await citizenService.remove(req.params.id);
    res.json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
}

export default {
  getAll,
  getById,
  create,
  update,
  remove
};
