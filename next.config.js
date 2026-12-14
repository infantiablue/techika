const legacyHosts = /^(www\.)?techika\.com$/i;
const articleRedirects = [
	[
		"/2026/08/28/great-product-does-not-guarantee-business-success/",
		"/2026/08/30/great-product-does-not-guarantee-business-success/",
	],
	[
		"/2021/01/09/build-hackernews-reader-vuejs-tailwind-p1/index.html",
		"/2021/01/09/build-hackernews-reader-vuejs-tailwind-p1/",
	],
];

/** @type {import('next').NextConfig} */
module.exports = {
	trailingSlash: true,
	allowedDevOrigins: ["192.168.101.161", "127.0.0.1", "localhost"],
	images: {
		localPatterns: [
			{ pathname: "/media/**", search: "" },
			{ pathname: "/assets/**", search: "" },
		],
		remotePatterns: [{ protocol: "https", hostname: "storage.googleapis.com", pathname: "/techika-media/**" }],
	},
	async redirects() {
		return [
			...articleRedirects.flatMap(([source, destination]) => [
				{
					source,
					has: [{ type: "header", key: "host", value: legacyHosts.source }],
					destination: `https://truongphan.com${destination}`,
					permanent: true,
				},
				{ source, destination, permanent: true },
			]),
			{
				source: "/index.html",
				has: [{ type: "header", key: "host", value: legacyHosts.source }],
				destination: "https://truongphan.com/",
				permanent: true,
			},
			{
				source: "/projects.html",
				has: [{ type: "header", key: "host", value: legacyHosts.source }],
				destination: "https://truongphan.com/projects/",
				permanent: true,
			},
			{
				source: "/contact.html",
				has: [{ type: "header", key: "host", value: legacyHosts.source }],
				destination: "https://truongphan.com/contact/",
				permanent: true,
			},
			{
				source: "/credits.html",
				has: [{ type: "header", key: "host", value: legacyHosts.source }],
				destination: "https://truongphan.com/credits/",
				permanent: true,
			},
			{ source: "/index.html", destination: "/", permanent: true },
			{ source: "/projects.html", destination: "/projects", permanent: true },
			{ source: "/contact.html", destination: "/contact", permanent: true },
			{ source: "/credits.html", destination: "/credits", permanent: true },
			{
				source: "/:path*",
				has: [{ type: "header", key: "host", value: legacyHosts.source }],
				destination: "https://truongphan.com/:path*/",
				permanent: true,
			},
		];
	},
};
