'use server';

import { auth } from "@clerk/nextjs/server";

export const checkCertificatePermissions = async () => {
    // Certificate download requires a Pro subscription
    const { has } = await auth();
    return has({ plan: 'pro' });
}

export const generateCertificateData = async (
    companionName: string,
    topic: string,
    subject: string,
    duration: number,
    userName: string
): Promise<CertificateData> => {
    const completionDate = new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    return {
        userName,
        companionName,
        topic,
        subject,
        completionDate,
        duration
    };
}
