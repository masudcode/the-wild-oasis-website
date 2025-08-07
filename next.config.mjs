/** @type {import('next').NextConfig} */ const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      new URL(
        "https://hafsbwdnrksqqgvzwdah.supabase.co/storage/v1/object/public/cabins/**"
      ),
    ],

    // remotePatterns: [new URL("https://authjs.dev/img/providers/**")],
  },
};
export default nextConfig;
