import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet';
import { useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';

const ReportBar = ({ value, labelLeft, labelRight }) => {
    const getBarColor = (val) => {
        if (val <= 2) return 'bg-red-800'; // Bordo
        if (val <= 4) return 'bg-red-600'; // Kırmızı
        if (val >= 5 && val <= 6) return 'bg-gray-400'; // Gri
        if (val <= 8) return 'bg-blue-600'; // Mavi
        if (val <= 10) return 'bg-blue-900'; // Lacivert
        return 'bg-gray-400';
    };

    const graphValue = value < 6 ? value - 6 : (value > 0 ? value - 5 : 0);
    const displayValue = value;
    const barWidth = (Math.abs(graphValue) / 5) * 50;
    const barColor = getBarColor(value);
    
    const isNegative = value < 6;

    return (
        <div className="grid grid-cols-[2fr_5fr_2fr] items-center gap-x-4 text-sm font-medium">
            <div className="text-right text-gray-700">{labelLeft}</div>
            <div className="relative h-6 bg-gray-200 rounded-full">
                <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-0.5 bg-gray-300"></div>
                <div
                    className={`absolute top-0 h-full ${barColor} flex items-center rounded-full transition-all duration-500`}
                    style={{
                        width: `${barWidth}%`,
                        left: isNegative ? `calc(50% - ${barWidth}%)` : '50%',
                    }}
                >
                   {value !== 0 && (
                        <span className={`absolute text-white text-xs font-bold ${isNegative ? 'left-1' : 'right-1'}`}>
                            {displayValue}
                        </span>
                   )}
                </div>
            </div>
            <div className="text-left text-gray-700">{labelRight}</div>
        </div>
    );
};


const IndividualReport = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const location = useLocation();

    useEffect(() => {
        try {
            const params = new URLSearchParams(location.search);
            const encodedData = params.get('data');
            if (encodedData) {
                const decodedData = decodeURIComponent(atob(encodedData));
                const parsedData = JSON.parse(decodedData);
                // Add the current date to the report data
                const today = new Date('2025-11-16');
                parsedData.date = today.toLocaleDateString('tr-TR', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric'
                });
                setData(parsedData);
            } else {
                setError("Rapor verisi bulunamadı. URL'de veri eksik.");
            }
        } catch (e) {
            console.error("Failed to parse report data from URL", e);
            setError("Rapor verisi okunurken bir hata oluştu. Veri formatı bozuk olabilir.");
        } finally {
            setLoading(false);
        }
    }, [location]);
    
    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100">
                <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
                <h1 className="text-2xl font-bold text-gray-700 mt-4">Rapor Hazırlanıyor...</h1>
            </div>
        );
    }

    if (error || !data) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-100">
                <div className="text-center p-8 bg-white rounded-lg shadow-md">
                    <h1 className="text-2xl font-bold text-red-600">Hata</h1>
                    <p className="text-gray-600 mt-2">{error || "Bilinmeyen bir hata oluştu."}</p>
                </div>
            </div>
        );
    }
    
    const reportTitle = data.tur === '3dPI Express Kişilik Envanteri' ? '3dPI Express Kişilik Envanteri' : '3dPI Kişilik Envanteri';

    const fullFactorsPart1 = [
        { key: 'G1', left: 'Yalnız', right: 'Sosyal' },
        { key: 'G2', left: 'Özgür', right: 'Gruba Bağlı' },
        { key: 'G3', left: 'Baskın', right: 'Alttan Alan' },
        { key: 'G4', left: 'Ağırbaşlı', right: 'Eğlenceli' },
        { key: 'G5', left: 'Çekingen', right: 'Atılgan' },
        { key: 'G6', left: 'Ağzı Sıkı', right: 'Açıksözlü' },
        { key: 'G7', left: 'Temkinli', right: 'Güvenen' },
    ];

    const expressFactorsPart1 = [
        { key: 'G1', left: 'Yalnız', right: 'Sosyal' },
        { key: 'G2', left: 'Özgür', right: 'Gruba Bağlı' },
        { key: 'G3', left: 'Baskın', right: 'Alttan Alan' },
        { key: 'G5', left: 'Çekingen', right: 'Atılgan' },
        { key: 'G6', left: 'Ağzı Sıkı', right: 'Açıksözlü' },
        { key: 'G7', left: 'Temkinli', right: 'Güvenen' },
    ];

    const fullFactorsPart2 = [
        { key: 'G8', left: 'Yaratıcı', right: 'Görev Adamı' },
        { key: 'G9', left: 'Esnek', right: 'Planlı, Düzenli' },
        { key: 'G10', left: 'Kanaatkar', right: 'Eleştirel' },
        { key: 'G11', left: 'Rutini Seven', right: 'Yenilik Arayan' },
        { key: 'G12', left: 'Kırılgan', right: 'Dayanıklı' },
        { key: 'G13', left: 'Duygusal', right: 'Gerçekçi' },
        { key: 'G14', left: 'Stresi Yüksek', right: 'Stresi Düşük' },
    ];

    const expressFactorsPart2 = [
        { key: 'G8', left: 'Yaratıcı', right: 'Görev Adamı' },
        { key: 'G9', left: 'Esnek', right: 'Planlı, Düzenli' },
        { key: 'G10', left: 'Kanaatkar', right: 'Eleştirel' },
        { key: 'G11', left: 'Rutini Seven', right: 'Yenilik Arayan' },
        { key: 'G12', left: 'Kırılgan', right: 'Dayanıklı' },
        { key: 'G13', left: 'Duygusal', right: 'Gerçekçi' },
    ];

    const displayFactorsPart1 = data.tur === '3dPI Express Kişilik Envanteri' ? expressFactorsPart1 : fullFactorsPart1;
    const displayFactorsPart2 = data.tur === '3dPI Express Kişilik Envanteri' ? expressFactorsPart2 : fullFactorsPart2;

    return (
        <>
            <Helmet>
                <title>{`${reportTitle} Raporu - ${data.name}`}</title>
            </Helmet>
            <div className="report-container bg-white w-full min-h-screen shadow-lg overflow-y-auto">
                {/* Page 1 */}
                <div className="page w-full min-h-screen flex-shrink-0 flex flex-col items-center justify-center text-center p-8 mx-auto landscape:min-h-[210mm]" style={{maxWidth: '297mm'}}>
                    <div className="flex flex-col items-center justify-center">
                        <h1 className="text-4xl md:text-5xl font-bold text-gray-800 leading-tight">{reportTitle}</h1>
                        <h2 className="text-4xl md:text-5xl font-bold text-gray-800 leading-tight">Kişilik Profili Raporu</h2>
                        <p className="mt-16 text-2xl md:text-3xl text-gray-600">{data.name}</p>
                        <p className="mt-4 text-xl md:text-2xl text-gray-500 font-mono tracking-widest">{data.token}</p>
                        <p className="mt-8 text-lg text-gray-500">Rapor Tarihi: {data.date}</p>
                    </div>
                </div>

                {/* Page 2 */}
                <div className="page w-full min-h-screen flex-shrink-0 flex flex-col p-8 md:p-12 border-t border-gray-200 mx-auto landscape:min-h-[210mm]" style={{maxWidth: '297mm'}}>
                    <h2 className="text-2xl font-bold text-center text-gray-800 mb-10">Özel Kişilik Raporu - 1.Bölüm</h2>
                    <div className="flex-grow flex flex-col justify-center space-y-6">
                        {displayFactorsPart1.map(factor => (
                            <ReportBar
                                key={factor.key}
                                value={data.scores[factor.key] || 0}
                                labelLeft={factor.left}
                                labelRight={factor.right}
                            />
                        ))}
                    </div>
                    <div className="text-center text-sm text-gray-500 mt-auto pt-4">Sayfa 2</div>
                </div>

                {/* Page 3 */}
                <div className="page w-full min-h-screen flex-shrink-0 flex flex-col p-8 md:p-12 border-t border-gray-200 mx-auto landscape:min-h-[210mm]" style={{maxWidth: '297mm'}}>
                    <h2 className="text-2xl font-bold text-center text-gray-800 mb-10">Özel Kişilik Raporu - 2.Bölüm</h2>
                    <div className="flex-grow flex flex-col justify-center space-y-6">
                         {displayFactorsPart2.map(factor => (
                            <ReportBar
                                key={factor.key}
                                value={data.scores[factor.key] || 0}
                                labelLeft={factor.left}
                                labelRight={factor.right}
                            />
                        ))}
                    </div>
                     <div className="text-center text-sm text-gray-500 mt-auto pt-4">Sayfa 3</div>
                </div>
                <style jsx="true" global="true">{`
                    body {
                        background-color: #f3f4f6; /* bg-gray-100 */
                    }
                    @media print {
                        body {
                            -webkit-print-color-adjust: exact;
                            print-color-adjust: exact;
                            background-color: white;
                        }
                        .report-container {
                            box-shadow: none !important;
                            overflow: visible !important;
                            height: auto !important;
                            min-height: auto !important;
                        }
                        .page {
                            page-break-after: always;
                            border: none !important;
                            height: 210mm;
                            min-height: 210mm !important;
                        }
                    }
                    @page {
                        size: A4 landscape;
                        margin: 0;
                    }
                `}</style>
            </div>
        </>
    );
};

export default IndividualReport;