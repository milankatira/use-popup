// The Go service in /server. It also answers the embed widget, so a deployment must not go out without it.
const apiUrl = process.env.API_URL?.replace(/\/$/, '');
if (!apiUrl && process.env.VERCEL) {
    throw new Error('Set API_URL to the address of the Go API.');
}

const nextConfig = {
    async rewrites() {
        return [{ source: '/api/:path*', destination: `${apiUrl ?? 'http://localhost:8080'}/api/:path*` }];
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
