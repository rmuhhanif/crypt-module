import { ml_kem768 } from '@noble/post-quantum/ml-kem.js';
// Karena testing yang saya jalankan di terminal jadi saya import webcrypto  
import { webcrypto } from 'node:crypto';
const crypto = webcrypto as unknown as Crypto;

// Fungsi untuk membuat pasangan kunci ML-KEM.
export async function generateKeys() {
    const keys = ml_kem768.keygen();
    return { publicKey: keys.publicKey, secretKey: keys.secretKey };
}

// Fungsi Enkripsi: Mengubah data menjadi terenkripsi.
export async function encrypt(text: string, pubKey: Uint8Array) {
    // 1. Jalankan ML-KEM Encapsulate dulu untuk dapat Kunci (sharedSecret)
    const { cipherText: ek, sharedSecret } = ml_kem768.encapsulate(pubKey);
    
    // 2. Gunakan 32 byte pertama dari sharedSecret sebagai kunci AES
    const aesKey = sharedSecret.slice(0, 32);
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const encoded = new TextEncoder().encode(text);

    // 3. Enkripsi pesan dengan kunci tersebut
    const key = await crypto.subtle.importKey("raw", aesKey, "AES-GCM", false, ["encrypt"]);
    const encrypted = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, encoded);

    return {
        ciphertext: Buffer.from(encrypted).toString('base64'),
        ek: Buffer.from(ek).toString('base64'),
        iv: Buffer.from(iv).toString('base64')
    };
}

// Fungsi Dekripsi: Mengembalikan data ke bentuk semula.
export async function decrypt(data: any, secKey: Uint8Array) {
    const ek = Uint8Array.from(Buffer.from(data.ek, 'base64'));
    const iv = Uint8Array.from(Buffer.from(data.iv, 'base64'));
    const ct = Uint8Array.from(Buffer.from(data.ciphertext, 'base64'));

    // 1. Dekapsulasi untuk mendapatkan kunci yang sama (sharedSecret)
    const sharedSecret = ml_kem768.decapsulate(ek, secKey);
    const aesKey = sharedSecret.slice(0, 32);

    // 2. Gunakan kunci tersebut untuk buka AES
    const key = await crypto.subtle.importKey("raw", aesKey, "AES-GCM", false, ["decrypt"]);
    
    // 3. Decode hasilnya
    const decrypted = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, ct);
    return new TextDecoder().decode(decrypted);
}