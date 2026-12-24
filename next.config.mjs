const nextConfig = {
    async headers() {
        return [
            {
                source: '/api/(.*)',
                headers: [
                    {
                        key: 'Access-Control-Allow-Origin',
                        value: '*',
                    },
                    {
                        key: 'Access-Control-Allow-Methods',
                        value: 'GET, POST, PUT, DELETE, OPTIONS',
                    },
                    {
                        key: 'Access-Control-Allow-Headers',
                        value: 'Content-Type, Authorization',
                    },
                ],
            },
        ];
    },
    images: {
        remotePatterns: [
            { protocol: 'https', hostname: 'ucarecdn.com' },
            // Newer Uploadcare uploaders return URLs on a per-project subdomain
            { protocol: 'https', hostname: '*.ucarecd.net' },
        ],
        formats: ['image/avif', 'image/webp'],
    },
};

export default nextConfig;
