import fs from 'fs';

export function getuId() {
    let time = new Date().getTime();
    let randomNumber = time & 0xfffff;
    return randomNumber;
}

export function sanitizeFileName(text: string) {
    let index = text.lastIndexOf('.');
    let fileName = text.slice(0, index)
    let sanitized = fileName.replace(/[^A-Za-z0-9\_]/g, "") + '.' + text.slice(index + 1);
    return sanitized;
}

export function sanitizeName(text: string) {
    let sanitized = text.replace(/[^A-Za-z0-9\_]/g, "");
    return sanitized.toLowerCase();
}

export async function moveNewDir(oldPath: any, newDir: any, newPath: any): Promise<boolean> {
    if (fs.existsSync(oldPath)) {
        if (!fs.existsSync(newDir)) {
            fs.mkdirSync(newDir, { recursive: true });
        }
        fs.renameSync(oldPath, newPath);
    }
    return true
}

export function generateOTP() {
    let otp = Math.floor(100000 + Math.random() * 900000);
    return otp;
}

export function getTempDirectory(mediaType: number = 1) {
    let directory = 'temp/';
    return directory;
}

export function getBannerDirectory(mediaType: number = 1) {
    let directory = 'banners/';
    return directory;
}

export function getMembershipFeatureDirectory(mediaType: number = 1) {
    let directory = 'membershipfeatures/';
    return directory;
}

export function getFeedbackDirectory(mediaType: number = 1) {
    let directory = 'feedback/';
    return directory;
}

export function getDocumentDirectory(mediaType: number = 1) {
    let directory = 'documents/';
    return directory;
}