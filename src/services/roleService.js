import { db } from "../firebaseConfig.js";

const createRole = async (name, description, adminUid) => {
  const roleRef = await db.collection('roles').add({
    name,
    description,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    updatedAt: admin.firestore.FieldValue.serverTimestamp()
  });

  await db.collection('role_logs').add({
    action: 'createRole',
    adminUid,
    roleId: roleRef.id,
    timestamp: admin.firestore.FieldValue.serverTimestamp(),
    details: `Tạo quyền: ${name}`
  });

  return roleRef.id;
};

const updateRole = async (id, name, description, adminUid) => {
  await db.collection('roles').doc(id).update({
    name,
    description,
    updatedAt: admin.firestore.FieldValue.serverTimestamp()
  });

  await db.collection('role_logs').add({
    action: 'updateRole',
    adminUid,
    roleId: id,
    timestamp: admin.firestore.FieldValue.serverTimestamp(),
    details: `Sửa quyền: ${name}`
  });
};

const deleteRole = async (id, adminUid) => {
  const usersWithRole = await db.collection('users').where('roles', 'array-contains', id).get();
  if (!usersWithRole.empty) throw new Error('Role đang được gán cho nhân viên');

  await db.collection('roles').doc(id).delete();
  await db.collection('role_logs').add({
    action: 'deleteRole',
    adminUid,
    roleId: id,
    timestamp: admin.firestore.FieldValue.serverTimestamp(),
    details: `Xóa quyền: ${id}`
  });
};

export default { createRole, updateRole, deleteRole };
