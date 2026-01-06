'use client';

import React from 'react';
import Image from 'next/image';
import { getSubjectColor } from '@/lib/utils';

interface CertificateProps extends CertificateData { }

const Certificate = ({ userName, companionName, topic, subject, completionDate, duration }: CertificateProps) => {
    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="certificate-container">
            <div className="certificate bg-white p-12 rounded-lg shadow-2xl max-w-4xl mx-auto" id="certificate">
                <div className="border-8 border-double border-primary p-8">
                    <div className="text-center mb-8">
                        <h1 className="text-5xl font-bold text-primary mb-2">Certificate of Completion</h1>
                        <div className="w-32 h-1 bg-primary mx-auto"></div>
                    </div>

                    <div className="text-center mb-8">
                        <p className="text-lg mb-4">This is to certify that</p>
                        <h2 className="text-4xl font-bold mb-4 text-primary">{userName}</h2>
                        <p className="text-lg mb-4">has successfully completed the learning session</p>
                    </div>

                    <div className="bg-gray-50 p-6 rounded-lg mb-8">
                        <div className="flex items-center justify-center gap-4 mb-4">
                            <div
                                className="size-16 flex items-center justify-center rounded-lg"
                                style={{ backgroundColor: getSubjectColor(subject) }}
                            >
                                <Image src={`/icons/${subject}.svg`} alt={subject} width={35} height={35} />
                            </div>
                            <div className="text-left">
                                <h3 className="text-2xl font-bold">{companionName}</h3>
                                <p className="text-lg text-gray-600">{topic}</p>
                            </div>
                        </div>
                        <div className="text-center">
                            <p className="text-sm text-gray-600">Subject: <span className="font-semibold capitalize">{subject}</span></p>
                            <p className="text-sm text-gray-600">Duration: <span className="font-semibold">{duration} minutes</span></p>
                        </div>
                    </div>

                    <div className="text-center">
                        <p className="text-sm text-gray-600 mb-2">Date of Completion</p>
                        <p className="text-xl font-semibold">{completionDate}</p>
                    </div>

                    <div className="mt-8 pt-8 border-t border-gray-300 text-center">
                        <p className="text-sm text-gray-500">Learning Management System</p>
                    </div>
                </div>
            </div>

            <div className="text-center mt-6 print:hidden">
                <button
                    onClick={handlePrint}
                    className="btn-primary px-8 py-3"
                >
                    Print Certificate
                </button>
            </div>

            <style jsx>{`
                @media print {
                    .certificate-container {
                        padding: 0;
                        margin: 0;
                    }
                    .certificate {
                        box-shadow: none;
                        max-width: 100%;
                    }
                }
            `}</style>
        </div>
    );
};

export default Certificate;
