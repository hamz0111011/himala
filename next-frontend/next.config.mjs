/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ['pg', 'bcryptjs', 'jsonwebtoken', 'nodemailer'],
  allowedDevOrigins: ['*'],
  // Naikkan memori worker agar tidak crash saat production build
  experimental: {
    workerThreads: false,
    cpus: 1,
  },
};

export default nextConfig;
