import admin from "firebase-admin";
import dotenv from "dotenv";

dotenv.config();

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert({
      type: process.env.FIREBASE_TYPE,
      project_id: process.env.FIREBASE_PROJECT_ID,
      private_key: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'), // đổi \n thành newline thật
      client_email: process.env.FIREBASE_CLIENT_EMAIL,
      client_id: process.env.FIREBASE_CLIENT_ID,
      auth_uri: process.env.FIREBASE_AUTH_URI,
      token_uri: process.env.FIREBASE_TOKEN_URI,
      auth_provider_x509_cert_url: process.env.FIREBASE_AUTH_PROVIDER_CERT_URL,
      client_x509_cert_url: process.env.FIREBASE_CLIENT_CERT_URL,
    }),
    storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
  });
}

const db = admin.firestore();
const bucket = admin.storage().bucket();

const uploadFile = async (filePath, destFileName) => {
  const [file] = await bucket.upload(filePath, {
    destination: destFileName,
    public: true,
    metadata: { cacheControl: "public, max-age=31536000" },
  });
  const url = `https://storage.googleapis.com/${bucket.name}/${file.name}`;
  console.log(`✅ Upload thành công: ${url}`);
  return url;
};
//tét

export { db, bucket, admin, uploadFile };
