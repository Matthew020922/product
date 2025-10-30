
import { createLucideIcon } from "lucide-react";

const createIcon = (iconName, iconNode) => {
    const Component = createLucideIcon(iconName, iconNode);
    Component.displayName = `${iconName}`;
    return Component;
};

const iconNodes = {
    "upload-cloud": [
        ["path", { d: "M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242", key: "1pljnt" }],
        ["path", { d: "M12 12v9", key: "199e2w" }],
        ["path", { d: "m16 16-4-4-4 4", key: "1wb7w7" }]
    ],
    "x": [
        ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
        ["path", { d: "m6 6 12 12", key: "d27x3v" }]
    ],
    "sparkles": [
        ["path", { d: "m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275z", key: "14ds1g" }],
        ["path", { d: "M5 3v4", key: "162v1h" }],
        ["path", { d: "M19 17v4", key: "19s8da" }],
        ["path", { d: "M3 5h4", key: "1qs016" }],
        ["path", { d: "M17 19h4", key: "12fp01" }]
    ],
    "send": [
        ["path", { d: "m22 2-7 20-4-9-9-4Z", key: "155j3a" }],
        ["path", { d: "M22 2 11 13", key: "28id4w" }]
    ],
    "wand-2": [
        ["path", { d: "M15 4V2", key: "29f28d" }],
        ["path", { d: "M15 20v-2", key: "y106p1" }],
        ["path", { d: "m12.34 6.34.9-.9a2 2 0 0 1 2.83 0l.9.9", key: "1lke3x" }],
        ["path", { d: "m20.66 14.66-.9.9a2 2 0 0 1-2.83 0l-.9-.9", key: "1i1w8u" }],
        ["path", { d: "M3 7v2", key: "b3gh04" }],
        ["path", { d: "M3 15v2", key: "1cs85t" }],
        ["path", { d: "m6.34 9.66-.9.9a2 2 0 0 0 0 2.83l.9.9", key: "17nflu" }],
        ["path", { d: "m14.66 17.66.9-.9a2 2 0 0 0 0-2.83l-.9-.9", key: "1l73t4" }],
        ["path", { d: "M18 8h2", key: "1w5s97" }],
        ["path", { d: "M2 8h2", key: "10y5g9" }],
        ["path", { d: "M18 16h2", key: "1vl4f5" }],
        ["path", { d: "M2 16h2", key: "1u2g1n" }],
        ["path", { d: "m9.66 6.34.9-.9a2 2 0 0 0-2.83 0l-.9.9", key: "1165v5" }],
        ["path", { d: "m17.66 14.66-.9.9a2 2 0 0 0 0 2.83l.9.9", key: "1jcg30" }]
    ],
    "alert-triangle": [
        ["path", { d: "m21.73 18-8-14a2 2 0 0 0-3.46 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z", key: "1fmfoc" }],
        ["path", { d: "M12 9v4", key: "1m95a2" }],
        ["path", { d: "M12 17h.01", key: "pcku0x" }]
    ],
    "download": [
        ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", key: "131aeb" }],
        ["polyline", { points: "7 10 12 15 17 10", key: "1m053l" }],
        ["line", { x1: "12", x2: "12", y1: "15", y2: "3", key: "1p78co" }]
    ],
    "film": [
        ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", ry: "2", key: "13p5ob" }],
        ["path", { d: "M7 3v18", key: "1p0qza" }],
        ["path", { d: "M17 3v18", key: "ry1r1v" }],
        ["path", { d: "M3 7h18", key: "1i1a5l" }],
        ["path", { d: "M3 12h18", key: "1pczgr" }],
        ["path", { d: "M3 17h18", key: "1xshag" }]
    ],
    "refresh-cw": [
        ["path", { d: "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8", key: "13z8u4" }],
        ["path", { d: "M21 3v5h-5", key: "1s04x2" }],
        ["path", { d: "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16", key: "1glqrh" }],
        ["path", { d: "M3 21v-5h5", key: "1v7kgj" }]
    ],
    "undo-2": [
        ["path", { d: "M9 14 4 9l5-5", key: "9st18u" }],
        ["path", { d: "M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5v0a5.5 5.5 0 0 1-5.5 5.5H11", key: "1452pf" }]
    ]
};

export const UploadCloud = createIcon("upload-cloud", iconNodes["upload-cloud"]);
export const X = createIcon("x", iconNodes["x"]);
export const Sparkles = createIcon("sparkles", iconNodes["sparkles"]);
export const Send = createIcon("send", iconNodes["send"]);
export const Wand2 = createIcon("wand-2", iconNodes["wand-2"]);
export const AlertTriangle = createIcon("alert-triangle", iconNodes["alert-triangle"]);
export const Download = createIcon("download", iconNodes["download"]);
export const Film = createIcon("film", iconNodes["film"]);
export const RefreshCw = createIcon("refresh-cw", iconNodes["refresh-cw"]);
export const Undo2 = createIcon("undo-2", iconNodes["undo-2"]);
