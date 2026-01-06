'use client';

import { useEffect } from 'react';

export default function ConsoleFilter() {
    useEffect(() => {
        // Store original console methods
        const originalError = console.error;
        const originalWarn = console.warn;

        // Override console.error to filter out known non-critical errors
        console.error = (...args: any[]) => {
            const message = args.join(' ');

            // Filter out Daily.js and Vapi non-critical errors
            if (
                message.includes('daily-js version') ||
                message.includes('no longer supported') ||
                message.includes('Meeting ended due to ejection') ||
                message.includes('Meeting has ended')
            ) {
                return; // Suppress these messages
            }

            // Call original console.error for actual errors
            originalError.apply(console, args);
        };

        // Override console.warn to filter out Daily.js warnings
        console.warn = (...args: any[]) => {
            const message = args.join(' ');

            if (
                message.includes('daily-js version') ||
                message.includes('no longer supported')
            ) {
                return; // Suppress these warnings
            }

            originalWarn.apply(console, args);
        };

        // Cleanup: restore original console methods on unmount
        return () => {
            console.error = originalError;
            console.warn = originalWarn;
        };
    }, []);

    return null;
}
