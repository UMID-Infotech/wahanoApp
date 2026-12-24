export function validIcon(url) {
    if (!/^https:\/\/[^\s\\]+$/i.test(url) || url.length > 500)
        return false;
    try {
        const value = new URL(url);
        return !value.username && !value.password && !!value.hostname;
    }
    catch {
        return false;
    }
}
//# sourceMappingURL=iconUrl.js.map