// src/@types/jspdf-autotable.d.ts
declare module "jspdf-autotable" {
    import { jsPDF } from "jspdf";

    interface AutoTableOptions {
        head?: string[][];
        body?: any[][];
        startY?: number;
        styles?: any;
        headStyles?: any;
        alternateRowStyles?: any;
        margin?: any;
        columnStyles?: any;
        // Add any other options you need
    }

    export function autoTable(doc: jsPDF, options: AutoTableOptions): void;
}