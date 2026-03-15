export const getAvatarUrl = (username: string, size = 40): string => {
  const encoded = encodeURIComponent(username.toLowerCase().trim());
  return `https://robohash.org/${encoded}?set=set1&size=${size}x${size}`;
};
