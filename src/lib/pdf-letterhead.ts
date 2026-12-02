import type jsPDF from 'jspdf';

export const COMPANY_INFO = {
    name: 'AGUAS DE FUENTE ALTA C.A',
    rif: 'J-001274570',
    address:
        'DOMICILIO FISCAL: CTRA VIA POZO DE ROSAS, PRINCIPAL DE GARABATOS LOCAL AFUALCA NRO 01, ' +
        'SECTOR GARABATOS, SAN PEDRO, MIRANDA. ZONA POSTAL 1201',
    email: 'fuentealtaagua@gmail.com',
};

/**
 * Dibuja el membrete de la empresa centrado en la parte superior de la sección.
 * Devuelve la coordenada Y donde debe comenzar el contenido siguiente.
 */
export const drawLetterhead = (doc: jsPDF, yOffset: number, margin = 14): number => {
    const pageWidth = doc.internal.pageSize.getWidth();
    const centerX = pageWidth / 2;
    const maxWidth = pageWidth - margin * 2;
    let y = yOffset + 4;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(0);
    doc.text(COMPANY_INFO.name, centerX, y, { align: 'center' });

    doc.setFontSize(9);
    y += 4.5;
    doc.text(`RIF: ${COMPANY_INFO.rif}`, centerX, y, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    const addressLines = doc.splitTextToSize(COMPANY_INFO.address, maxWidth) as string[];
    y += 4;
    addressLines.forEach((line) => {
        doc.text(line, centerX, y, { align: 'center' });
        y += 3.3;
    });
    doc.text(`Correo: ${COMPANY_INFO.email}`, centerX, y, { align: 'center' });

    y += 2.5;
    doc.setLineWidth(0.4);
    doc.line(margin, y, pageWidth - margin, y);
    doc.setLineWidth(0.2);

    // Restablecer estilo por defecto
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);

    return y + 2;
};
