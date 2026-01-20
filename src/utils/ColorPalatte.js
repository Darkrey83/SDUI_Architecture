var palette = {};

function generatePalette(primarycolor, secondarycolor) {
    if (primarycolor) {
        var primaryVariations = generateVariations(primarycolor);
    }
    if (secondarycolor) {
        var secondaryVariations = generateVariations(secondarycolor);
    }
    palette = {
        primary: primaryVariations,
        secondary: secondaryVariations,
        neutral: {
            dark: '#1f2937',
            base: '#6b7280',
            light: '#d1d5db',
            extraLight: '#f9fafb'
        }
    };
    const paletteColors = displayPalette(palette);
    return paletteColors;

}

function generateVariations(baseColor) {
    const rgb = hexToRgb(baseColor);
    const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
    return {
        dark: rgbToHex(...Object.values(hslToRgb(hsl.h, hsl.s, Math.max(hsl.l - 30, 0)))),
        base: baseColor,
        light: rgbToHex(...Object.values(hslToRgb(hsl.h, hsl.s, Math.min(hsl.l + 30, 100)))),
        extraLight: rgbToHex(...Object.values(hslToRgb(hsl.h, Math.max(hsl.s - 20, 0), Math.min(hsl.l + 45, 95))))
    };
}

function hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
    } : null;
}

function rgbToHex(r, g, b) {
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

function hslToRgb(h, s, l) {
    h /= 360;
    s /= 100;
    l /= 100;
    const hue2rgb = (p, q, t) => {
        if (t < 0) t += 1;
        if (t > 1) t -= 1;
        if (t < 1 / 6) return p + (q - p) * 6 * t;
        if (t < 1 / 2) return q;
        if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
        return p;
    };
    let r, g, b;
    if (s === 0) {
        r = g = b = l;
    } else {
        const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
        const p = 2 * l - q;
        r = hue2rgb(p, q, h + 1 / 3);
        g = hue2rgb(p, q, h);
        b = hue2rgb(p, q, h - 1 / 3);
    }
    return {
        r: Math.round(r * 255),
        g: Math.round(g * 255),
        b: Math.round(b * 255)
    };
}

function rgbToHsl(r, g, b) {
    r /= 255;
    g /= 255;
    b /= 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h, s, l = (max + min) / 2;
    if (max === min) {
        h = s = 0;
    } else {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
            case r: h = (g - b) / d + (g < b ? 6 : 0); break;
            case g: h = (b - r) / d + 2; break;
            case b: h = (r - g) / d + 4; break;
        }
        h /= 6;
    }
    return { h: h * 360, s: s * 100, l: l * 100 };
}

function displayPalette() {

    const paletteColors = [
        { color: palette.primary?.dark, label: 'Primary Dark' },
        { color: palette.primary?.base, label: 'Primary' },
        { color: palette.primary?.light, label: 'Primary Light' },
        { color: palette.primary?.extraLight, label: 'Primary Extra Light' },
        { color: palette.secondary?.dark, label: 'Secondary Dark' },
        { color: palette.secondary?.base, label: 'Secondary' },
        { color: palette.secondary?.light, label: 'Secondary Light' },
        { color: palette.secondary?.extraLight, label: 'Secondary Extra Light' }
    ].map(item => ({
        ...item,
        textcolor: getOptimalTextColor(item.color)
    }));

    const colorMap = Object.fromEntries(
        paletteColors.map(({ label, color, textcolor }) => [
            label, { color, textcolor }
        ])
    );

    return colorMap;
}

function getOptimalTextColor(backgroundColor) {
    const whiteContrast = getContrastRatio(backgroundColor, '#ffffff');
    const blackContrast = getContrastRatio(backgroundColor, '#000000');

    // WCAG AA requires 4.5:1 for normal text, 3:1 for large text
    return whiteContrast > blackContrast ? '#ffffff' : '#000000';
}
function getContrastRatio(color1, color2) {
    const rgb1 = hexToRgb(color1);
    const rgb2 = hexToRgb(color2);

    const lum1 = getRelativeLuminance(rgb1.r, rgb1.g, rgb1.b);
    const lum2 = getRelativeLuminance(rgb2.r, rgb2.g, rgb2.b);

    const brightest = Math.max(lum1, lum2);
    const darkest = Math.min(lum1, lum2);

    return (brightest + 0.05) / (darkest + 0.05);
}

function getRelativeLuminance(r, g, b) {
    const [rs, gs, bs] = [r, g, b].map(c => {
        c = c / 255;
        return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });

    return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

export default generatePalette;