import { admin, db } from "../firebaseConfig.js";

const projectCollection = db.collection("projects");

// 🟢 Create
async function createProject(data) {
  const docRef = await projectCollection.add({
    nameProject: data.nameProject,
    date: data.date ? new Date(data.date) : admin.firestore.FieldValue.serverTimestamp(),
    investor: data.investor,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  });
  return { id: docRef.id, ...data };
}

// 🟢 Get All
async function getAllProjects() {
  const snapshot = await projectCollection.get();
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

// 🟢 Get By Id
async function getProjectById(id) {
  const doc = await projectCollection.doc(id).get();
  if (!doc.exists) throw new Error("Project not found");
  return { id: doc.id, ...doc.data() };
}

// 🟢 Update
async function updateProject(id, data) {
  const docRef = projectCollection.doc(id);
  await docRef.update({
    ...data,
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  });
  const updatedDoc = await docRef.get();
  return { id: updatedDoc.id, ...updatedDoc.data() };
}

// 🟢 Delete
async function deleteProject(id) {
  await projectCollection.doc(id).delete();
  return { message: "Project deleted successfully" };
}

// ✅ Export default 1 lần
export default {
  createProject,
  getAllProjects,
  getProjectById,
  updateProject,
  deleteProject,
};
