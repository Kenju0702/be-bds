import { admin, db } from "../firebaseConfig.js";
const citizenRef = db.collection("citizens");

async function getAll() {
  const snapshot = await citizenRef.get();
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

async function getById(id) {
  const doc = await citizenRef.doc(id).get();
  if (!doc.exists) throw new Error("Citizen not found");
  return { id: doc.id, ...doc.data() };
}

async function create(data) {
  const docRef = await citizenRef.add({
    ...data,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    updatedAt: admin.firestore.FieldValue.serverTimestamp()
  });
  return { id: docRef.id, ...data };
}

async function update(id, data) {
  await citizenRef.doc(id).update({
    ...data,
    updatedAt: admin.firestore.FieldValue.serverTimestamp()
  });
  return getById(id);
}

async function remove(id) {
  await citizenRef.doc(id).delete();
  return { message: "Deleted successfully" };
}

export default {
  getAll,
  getById,
  create,
  update,
  remove
};
