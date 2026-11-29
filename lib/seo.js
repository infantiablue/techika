export const siteUrl = "https://truongphan.com";
export const siteName = "Truong Phan";
export const defaultSocialImage = "/assets/img/header.jpg";

export function pageMetadata({ path, title, description, image, article }) {
  const socialTitle = path === "/" ? title : `${title} | ${siteName}`;
  const images = [image || { url: defaultSocialImage }];
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      url: path,
      title: socialTitle,
      description,
      siteName,
      images,
      ...(article ? { type: "article", ...article } : { type: "website" }),
    },
    twitter: {
      card: "summary_large_image",
      creator: "@infantiablue",
      title: socialTitle,
      description,
      images,
    },
  };
}
