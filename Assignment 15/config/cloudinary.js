const cloudinary = require("cloudinary").v2;

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

function uploadImage(buffer) {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            { folder: "student-profiles", resource_type: "image" },
            (error, result) => {
                if (error) return reject(error);
                resolve(result);
            }
        );
        stream.end(buffer);
    });
}

function getPublicIdFromUrl(url) {
    const match = /\/upload\/(?:v\d+\/)?(.+)\.[a-zA-Z0-9]+$/.exec(url || "");
    return match ? match[1] : null;
}

async function deleteImage(url) {
    const publicId = getPublicIdFromUrl(url);
    if (!publicId || !publicId.startsWith("student-profiles/")) return null;
    return cloudinary.uploader.destroy(publicId, { resource_type: "image" });
}

module.exports = { uploadImage, deleteImage };