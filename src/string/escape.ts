export function escapeHTML(s: string) {
    return s
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

const INVALID_ATTR_CHARS = /[\s\x00-\x1f"'<>/=]/;

export function isValidAttrName(attr: string) {
    return attr.length > 0 && !INVALID_ATTR_CHARS.test(attr);
}
