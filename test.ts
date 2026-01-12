import { generateKeys, encrypt, decrypt } from './index';
async function main() {
    console.log("--- Start Testing ---");
    
    // 1. IDENTITY KEYS
    const { publicKey, secretKey } = await generateKeys();
    console.log("\n [1] Identity Keys Generated:");
    console.log("   - Public Key (Awal 10B):", Buffer.from(publicKey).toString('hex').slice(0, 20), "...");
    console.log("   - Secret Key (Awal 10B):", Buffer.from(secretKey).toString('hex').slice(0, 20), "...");

    const pesan = "Halo, ini pesan rahasia yang akan di ujikan!";
    console.log("\n [2] Pesan Asli:", pesan);

    // 2. ENKRIPSI
    console.log("\n [3] Menjalankan Proses Enkripsi...");
    const hasil = await encrypt(pesan, publicKey);
    
    console.log("\n [4] Output Paket Terenkripsi (JSON):");
    console.log(JSON.stringify(hasil, null, 2));

    // 3. DEKRIPSI
    console.log("\n [5] Menjalankan Proses Dekripsi...");
    const balik = await decrypt(hasil, secretKey);
    
    console.log("\n [6] Hasil Akhir & Validasi:");
    console.log("   - Hasil Dekripsi:", balik);
    
    if (pesan === balik) {
        console.log("   - STATUS: Succeed (Input = Output)");
    } else {
        console.log("   - STATUS: Failed");
    }
}

main();