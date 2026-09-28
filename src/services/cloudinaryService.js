// src/services/cloudinaryService.js

import { launchImageLibrary, launchCamera } from 'react-native-image-picker';
import { PermissionsAndroid, Platform } from 'react-native';

const CLOUD_NAME = 'dii5mc6gv'; // ← from Cloudinary dashboard
const UPLOAD_PRESET = 'Profile_image'; // ← unsigned preset name
const UPLOAD_URL = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`;

// ─── Folder mapping per image type ───────────────────────────────────────────
const FOLDERS = {
  avatar: 'exclusivecircle/avatars',
  cover: 'exclusivecircle/covers',
  group: 'exclusivecircle/groups',
  capture: 'exclusivecircle/captures',
  chat: 'exclusivecircle/chat',
};

// ─── Pick from gallery ────────────────────────────────────────────────────────
export async function pickImage(options = {}) {
  return new Promise(resolve => {
    launchImageLibrary(
      {
        mediaType: 'photo',
        quality: 0.8,
        maxWidth: 1200,
        maxHeight: 1200,
        ...options,
      },
      response => {
        if (response.didCancel) {
          resolve({ success: false, cancelled: true });
          return;
        }
        if (response.errorCode) {
          resolve({ success: false, cancelled: false, error: response.errorMessage ?? response.errorCode });
          return;
        }
        resolve({ success: true, asset: response.assets[0] });
      },
    );
  });
}

// ─── Take photo with camera ───────────────────────────────────────────────────
export async function takePhoto(options = {}) {
  if (Platform.OS === 'android') {
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.CAMERA,
      {
        title: 'Camera Permission',
        message: 'ExclusiveCircle needs access to your camera to take a photo.',
        buttonPositive: 'Allow',
        buttonNegative: 'Deny',
      },
    );
    if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
      return { success: false, cancelled: false, error: 'Camera permission denied.' };
    }
  }

  return new Promise(resolve => {
    launchCamera(
      {
        mediaType: 'photo',
        quality: 0.8,
        maxWidth: 1200,
        maxHeight: 1200,
        saveToPhotos: false,
        cameraType: 'back',
        ...options,
      },
      response => {
        if (response.didCancel) {
          resolve({ success: false, cancelled: true });
          return;
        }
        if (response.errorCode) {
          resolve({ success: false, cancelled: false, error: response.errorMessage ?? response.errorCode });
          return;
        }
        resolve({ success: true, asset: response.assets[0] });
      },
    );
  });
}

// ─── Upload to Cloudinary ─────────────────────────────────────────────────────
// type: 'avatar' | 'cover' | 'group' | 'capture'
// asset: the object from pickImage() or takePhoto()
export async function uploadImage(asset, type = 'avatar', onProgress) {
  try {
    const folder = FOLDERS[type] ?? 'exclusivecircle/misc';

    const formData = new FormData();
    formData.append('file', {
      uri: asset.uri,
      type: asset.type ?? 'image/jpeg',
      name: asset.fileName ?? `${type}_${Date.now()}.jpg`,
    });
    formData.append('upload_preset', UPLOAD_PRESET);
    formData.append('folder', folder);

    // Optional: auto-generate a public_id so you can delete/replace later
    // formData.append('public_id', `${type}_${userId}`);

    const response = await fetch(UPLOAD_URL, {
      method: 'POST',
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      return { success: false, error: data.error?.message ?? 'Upload failed' };
    }

    return {
      success: true,
      url: data.secure_url, // ← save this in your DB
      publicId: data.public_id, // ← save this if you want to delete later
      width: data.width,
      height: data.height,
    };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

// ─── Convenience: pick then upload in one call ────────────────────────────────
export async function pickAndUpload(type = 'avatar', fromCamera = false) {
  const picked = fromCamera ? await takePhoto() : await pickImage();
  if (!picked.success) return picked;
  return uploadImage(picked.asset, type);
}

// ─── Get optimised URL (resize on the fly via Cloudinary transforms) ──────────
// width, height: desired dimensions
export function getOptimisedUrl(url, width = 400, height = 400) {
  if (!url || !url.includes('cloudinary.com')) return url;
  // Insert transformation before /upload/
  return url.replace(
    '/upload/',
    `/upload/w_${width},h_${height},c_fill,q_auto,f_auto/`,
  );
}
