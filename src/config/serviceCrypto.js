import CryptoJS from "./CryptoJS";

export const encodeHex = (value) => {
    const raw = JSON.stringify(value);
    const encrypted = CryptoJS.AES.encrypt(raw, "URL_PARAM_INFO").toString();
    const hash = CryptoJS.enc.Base64.parse(encrypted).toString(CryptoJS.enc.Hex);
    return hash;
}

export const decodeHex = (hash) => {
    const base64 = CryptoJS.enc.Hex.parse(hash).toString(CryptoJS.enc.Base64);
    const decrypted = CryptoJS.AES.decrypt(base64, "URL_PARAM_INFO").toString(CryptoJS.enc.Utf8);
    const json = JSON.parse(decrypted);
    return json;
}
