export const safarOnly = { serviceCode: { $in: ["SAFAR_SURAKSHA", null] } };
export const mediaKeys = [
    "webThumbnail",
    "mobileThumbnail",
    "mobileCard",
    "mobileBanner",
];
export function youtubeLink(value) {
    if (value === "" || value == null)
        return "";
    if (typeof value !== "string" || value.length > 2048)
        return null;
    try {
        const url = new URL(value.trim());
        if (url.protocol !== "https:" || url.username || url.password || url.port)
            return null;
        const parts = url.pathname.split("/").filter(Boolean);
        let id;
        if (url.hostname === "youtu.be" && parts.length === 1)
            id = parts[0];
        else if (["youtube.com", "www.youtube.com", "m.youtube.com"].includes(url.hostname)) {
            if (url.pathname === "/watch")
                id = url.searchParams.get("v");
            else if (parts.length === 2 &&
                ["embed", "shorts", "live"].includes(parts[0]))
                id = parts[1];
        }
        return id && /^[A-Za-z0-9_-]{11}$/.test(id)
            ? "https://www.youtube.com/watch?v=" + id
            : null;
    }
    catch {
        return null;
    }
}
//# sourceMappingURL=planContent.js.map