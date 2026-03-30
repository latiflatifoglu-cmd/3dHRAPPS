import React, { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Printer, X, ChevronsLeft, ChevronsRight } from 'lucide-react';
import ReactDOMServer from 'react-dom/server';

const ReportBar = ({ leftLabel, rightLabel, value, rawValue }) => {
    const isPositive = value >= 6;
    
    let barWidth;
    if (value === 6) {
        barWidth = (1 / 5) * 50; // Set a small width for value 6 on the right
    } else if (value === 5) {
        barWidth = (1 / 5) * 50; // Same width for value 5, but on the left
    } else {
        barWidth = isPositive ? ((value - 6) / 4) * 50 : ((6 - value) / 5) * 50;
    }

    let colorClass = 'bg-gray-500';
    if (value <= 2) colorClass = 'bg-red-800';
    else if (value <= 4) colorClass = 'bg-red-600';
    else if (value >= 8) colorClass = 'bg-blue-800';
    else if (value > 6) colorClass = 'bg-blue-600';
    else if (value === 5 || value === 6) colorClass = 'bg-gray-400'; // Changed to lighter gray

    const displayBar = true;

    // Determine label alignment
    const labelAlignmentClass = isPositive ? 'text-right pr-2' : 'text-left pl-2';

    return (
        <div className="report-bar-grid grid grid-cols-[1fr_auto_1fr] items-center gap-4 text-sm w-full font-sans">
            <div className="text-right font-bold">{leftLabel}</div>
            <div className="report-bar-container w-[40rem] h-6 relative flex items-center justify-center">
                <div className="report-bar-axis absolute w-px h-full bg-gray-400 z-10"></div>
                {displayBar && barWidth > 0 && (
                    <div 
                        className={`report-bar-value absolute h-full ${colorClass} flex items-center`}
                        style={{ 
                            width: `${barWidth}%`,
                            left: isPositive ? '50%' : `calc(50% - ${barWidth}%)`,
                        }}
                    >
                        <span className={`w-full font-semibold text-xs text-white ${labelAlignmentClass}`}>
                            {rawValue}
                        </span>
                    </div>
                )}
            </div>
            <div className="text-left font-bold">{rightLabel}</div>
        </div>
    );
};


const ParametricReport = ({ reportData, onBack }) => {
    const [currentPage, setCurrentPage] = useState(1);
    const printContainerRef = useRef();

    if (!reportData) {
        return <div className="p-10 text-center">Rapor verisi bulunamadı.</div>;
    }

    const { name, surname, token, report_title } = reportData;
    
    // Updated: Preserve null/undefined values instead of defaulting to 0
    // This allows us to filter out rows (like G4/G14 in Express) completely
    const gValues = {};
    for(let i=1; i<=14; i++) {
        gValues[`G${i}`] = reportData[`G${i}`];
    }

    const G1_G7_FACTORS = [
        { g: 'G1', left: 'Yalnız', right: 'Sosyal' },
        { g: 'G2', left: 'Özgür', right: 'Gruba Bağlı' },
        { g: 'G3', left: 'Baskın', right: 'Alttan Alan' },
        { g: 'G4', left: 'Ağırbaşlı', right: 'Eğlenceli' },
        { g: 'G5', left: 'Çekingen', right: 'Atılgan' },
        { g: 'G6', left: 'Ağzı Sıkı', right: 'Açıksözlü' },
        { g: 'G7', left: 'Temkinli', right: 'Güvenen' },
    ];
    
    const G8_G14_FACTORS = [
        { g: 'G8', left: 'Yaratıcı', right: 'Görev Adamı' },
        { g: 'G9', left: 'Esnek', right: 'Planlı Düzenli' },
        { g: 'G10', left: 'Kanaatkar', right: 'Eleştirel' },
        { g: 'G11', left: 'Rutini Seven', right: 'Yenilik Arayan' },
        { g: 'G12', left: 'Kırılgan', right: 'Dayanıklı' },
        { g: 'G13', left: 'Duygusal', right: 'Gerçekçi' },
        { g: 'G14', left: 'Stresi Yüksek', right: 'Stresi Düşük' },
    ];
    
    const pages = [
        (
            <div id="report-page-1" className="h-full flex flex-col items-center justify-center text-center p-8">
                <h1 className="text-4xl font-bold mb-8">{report_title || "3dPI Kişilik Envanteri"} Kişilik Profili Raporu</h1>
                <p className="text-3xl mt-4">{name} {surname}</p>
                <p className="text-xl mt-4 font-mono">{token}</p>
            </div>
        ),
        (
            <div id="report-page-2" className="h-full flex flex-col p-8 items-center">
                <h2 className="text-2xl font-bold text-center mb-6">Özel Kişilik Raporu - 1.Bölüm</h2>
                <div className="flex-grow space-y-4 flex flex-col justify-center w-full max-w-4xl">
                    {G1_G7_FACTORS.map((factor, index) => {
                        // Don't render the row if the value is null/undefined
                        if (gValues[factor.g] == null) return null;
                        return (
                            <ReportBar key={index} leftLabel={factor.left} rightLabel={factor.right} value={gValues[factor.g]} rawValue={gValues[factor.g]} />
                        );
                    })}
                </div>
                <div className="text-center text-sm mt-auto pt-4">{name} {surname}</div>
            </div>
        ),
        (
            <div id="report-page-3" className="h-full flex flex-col p-8 items-center">
                <h2 className="text-2xl font-bold text-center mb-6">Özel Kişilik Raporu - 2.Bölüm</h2>
                 <div className="flex-grow space-y-4 flex flex-col justify-center w-full max-w-4xl">
                    {G8_G14_FACTORS.map((factor, index) => {
                        // Don't render the row if the value is null/undefined
                        if (gValues[factor.g] == null) return null;
                        return (
                             <ReportBar key={index} leftLabel={factor.left} rightLabel={factor.right} value={gValues[factor.g]} rawValue={gValues[factor.g]} />
                        );
                    })}
                </div>
                <div className="text-center text-sm mt-auto pt-4">{name} {surname}</div>
            </div>
        ),
    ];

    const handlePrint = () => {
        const printStyles = `
            <style>
                @media print {
                    @page { 
                        size: landscape; 
                        margin: 20mm; 
                    } 
                    
                    body { 
                        font-family: sans-serif; 
                        -webkit-print-color-adjust: exact !important; 
                        color-adjust: exact !important;
                    } 

                    .report-page-container {
                        width: 100%;
                        height: 100vh;
                        box-sizing: border-box;
                    }

                    .report-page-container:not(:last-child) {
                        page-break-after: always;
                    }
                    
                    .report-page-container > div {
                        height: 100% !important; 
                        display: flex !important;
                        flex-direction: column !important;
                        align-items: center !important;
                        justify-content: center !important;
                        box-sizing: border-box;
                    }

                    .p-8 { padding: 2rem !important; }
                    .text-center { text-align: center !important; }

                    .text-4xl { font-size: 2.25rem; line-height: 2.5rem; }
                    .text-3xl { font-size: 1.875rem; line-height: 2.25rem; }
                    .text-2xl { font-size: 1.5rem; line-height: 2rem; }
                    .text-xl { font-size: 1.25rem; line-height: 1.75rem; }
                    .text-sm { font-size: 0.875rem; line-height: 1.25rem; }
                    .text-xs { font-size: 0.75rem; line-height: 1rem; }
                    .font-bold { font-weight: 700; }
                    .font-semibold { font-weight: 600; }
                    .font-mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace; }
                    .mb-8 { margin-bottom: 2rem; }
                    .mb-6 { margin-bottom: 1.5rem; }
                    .mt-4 { margin-top: 1rem; }
                    .mt-auto { margin-top: auto; }
                    .pt-4 { padding-top: 1rem; }
                    
                    .text-white { color: white !important; }
                    .bg-red-800 { background-color: #991b1b !important; }
                    .bg-red-600 { background-color: #dc2626 !important; }
                    .bg-blue-800 { background-color: #1e40af !important; }
                    .bg-blue-600 { background-color: #2563eb !important; }
                    .bg-gray-400 { background-color: #9ca3af !important; } /* Lighter gray for values 5 and 6 */
                    .bg-gray-500 { background-color: #6b7280 !important; } /* Default gray */

                    .flex-grow { flex-grow: 1 !important; }
                    .space-y-4 > :not([hidden]) ~ :not([hidden]) { margin-top: 1rem; }
                    .w-full { width: 100%; }
                    .max-w-4xl { max-width: 56rem; }
                    
                    .report-bar-grid {
                        display: grid !important;
                        grid-template-columns: 1fr auto 1fr;
                        align-items: center;
                        gap: 1rem;
                        width: 100%;
                    }
                    .text-right { text-align: right; }
                    .text-left { text-align: left; }
                    .pr-2 { padding-right: 0.5rem; }
                    .pl-2 { padding-left: 0.5rem; }

                    .report-bar-container {
                        width: 40rem !important;
                        height: 1.5rem !important;
                        position: relative;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                    }

                    .report-bar-axis {
                        position: absolute;
                        width: 1px;
                        height: 100%;
                        z-index: 10;
                    }
                    .report-bar-value {
                        position: absolute;
                        height: 100%;
                        display: flex;
                        align-items: center;
                    }
                }
            </style>
        `;

        const allPagesHtml = pages.map(page => 
            `<div class="report-page-container">${ReactDOMServer.renderToStaticMarkup(page)}</div>`
        ).join('');

        const printWindow = window.open('', '', 'height=800,width=1200');
        printWindow.document.write(`
            <html>
                <head>
                    <meta charset="UTF-8">
                    <title>Rapor Yazdır</title>
                    ${printStyles}
                </head>
                <body>
                    ${allPagesHtml}
                </body>
            </html>
        `);
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => {
          printWindow.print();
          printWindow.close();
        }, 500);
    };

    return (
        <div className="fixed inset-0 bg-gray-900/80 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-lg shadow-2xl w-full h-full max-w-6xl max-h-[90vh] flex flex-col overflow-hidden">
                <div className="p-4 bg-gray-100 border-b flex justify-between items-center no-print">
                    <h3 className="text-lg font-semibold">Rapor Önizleme: {name} {surname}</h3>
                    <div className="flex items-center gap-2">
                        <Button onClick={handlePrint} variant="outline">
                            <Printer className="w-4 h-4 mr-2" /> Yazdır
                        </Button>
                         <Button onClick={onBack} variant="ghost" size="icon">
                            <X className="w-5 h-5" />
                        </Button>
                    </div>
                </div>

                <div className="flex-grow p-4 bg-gray-50 overflow-auto" style={{ aspectRatio: '1.414 / 1' }}>
                    <div className="w-full h-full bg-white shadow-md mx-auto">
                        {pages[currentPage - 1]}
                    </div>
                </div>
                
                {/* This container is hidden and used only for printing */}
                <div ref={printContainerRef} style={{ display: 'none' }}>
                    {pages.map((page, index) => <div key={index}>{page}</div>)}
                </div>
                
                <div className="p-2 border-t bg-gray-100 flex justify-center items-center gap-4 no-print">
                    <Button variant="ghost" size="icon" onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>
                        <ChevronsLeft className="w-5 h-5" />
                    </Button>
                    <span className="text-sm font-medium">Sayfa {currentPage} / {pages.length}</span>
                    <Button variant="ghost" size="icon" onClick={() => setCurrentPage(p => Math.min(pages.length, p + 1))} disabled={currentPage === pages.length}>
                        <ChevronsRight className="w-5 h-5" />
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default ParametricReport;