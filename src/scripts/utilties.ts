function $(selector: string): HTMLElement;
function $(selector: string, min: number): HTMLElement[];
function $(selector: string, min?: number): HTMLElement | HTMLElement[] {
    if (min !== undefined && min < 1) {
        throw new Error(`Invalid min: ${min}`);
    }

    if (min === undefined) {
        const el = document.querySelector(selector);
        if (!(el instanceof HTMLElement)) {
            throw new Error(`Missing element: ${selector}`);
        }
        return el;
    }

    const els = [...document.querySelectorAll(selector)].filter(
        (el): el is HTMLElement => el instanceof HTMLElement,
    );
    if (els.length < min) {
        throw new Error(`Expected ≥${min} for ${selector}, got ${els.length}`);
    }
    return els;
}

export { $ };
