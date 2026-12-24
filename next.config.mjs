const nextConfig = {
    // The API in src/app/api is written in Go. This needs Turbopack, the default bundler.
    experimental: { goRoutes: true },
    async headers() {
        return [
            {
                // The embed widget calls the API from customer websites.
                source: '/api/(.*)',
                headers: [
                    { key: 'Access-Control-Allow-Origin', value: '*' },
                    { key: 'Access-Control-Allow-Methods', value: 'GET, POST, PUT, PATCH, DELETE, OPTIONS' },
                    { key: 'Access-Control-Allow-Headers', value: 'Content-Type, Authorization' },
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
