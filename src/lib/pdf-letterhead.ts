import type jsPDF from 'jspdf';

export const COMPANY_INFO = {
    name: 'AGUAS DE FUENTE ALTA C.A',
    rif: 'J-001274570',
    address:
        'DOMICILIO FISCAL: CTRA VIA POZO DE ROSAS, PRINCIPAL DE GARABATOS LOCAL AFUALCA NRO 01, ' +
        'SECTOR GARABATOS, SAN PEDRO, MIRANDA. ZONA POSTAL 1201',
    email: 'fuentealtaagua@gmail.com',
    logoPath: '/logo-membrete.jpg',
    logoAspect: 518 / 653, // ancho / alto de la imagen original
};

let cachedLogo: string | null | undefined;

/**
 * Carga el logo de la empresa como data URL (se cachea tras la primera carga).
 * Devuelve null si no se pudo cargar, para que el PDF se genere igualmente sin logo.
 */
export const loadLetterheadLogo = async (): Promise<string | null> => {
    if (cachedLogo !== undefined) return cachedLogo;
    try {
        const res = await fetch(COMPANY_INFO.logoPath);
        if (!res.ok) throw new Error('Logo no encontrado');
        const blob = await res.blob();
        cachedLogo = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
        });
    } catch (e) {
        console.error('No se pudo cargar el logo del membrete:', e);
        cachedLogo = null;
    }
    return cachedLogo;
};

/**
 * Dibuja el membrete de la empresa en la parte superior de la sección
 * (logo a la izquierda, datos centrados).
 * Devuelve la coordenada Y donde debe comenzar el contenido siguiente.
 */
export const drawLetterhead = (doc: jsPDF, yOffset: number, margin = 14, logoDataUrl?: string | null): number => {
    const pageWidth = doc.internal.pageSize.getWidth();
    const centerX = pageWidth / 2;

    const logoHeight = 18;
    const logoWidth = logoHeight * COMPANY_INFO.logoAspect;
    const sideSpace = logoDataUrl ? logoWidth + 4 : 0;
    const maxWidth = pageWidth - (margin + sideSpace) * 2;

    if (logoDataUrl) {
        try {
            doc.addImage(logoDataUrl, 'JPEG', margin, yOffset, logoWidth, logoHeight);
        } catch (e) {
            console.error('Error al dibujar el logo:', e);
        }
    }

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

    y = Math.max(y + 2.5, logoDataUrl ? yOffset + logoHeight + 1 : 0);
    doc.setLineWidth(0.4);
    doc.line(margin, y, pageWidth - margin, y);
    doc.setLineWidth(0.2);

    // Restablecer estilo por defecto
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);

    return y + 2;
};
