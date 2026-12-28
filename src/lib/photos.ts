/** The photo library owners choose from. File upload needs paid storage, so it is not included. */
export const photos = [
  "/images/burger-classic.jpg", "/images/burger-cheese.jpg", "/images/burger-double.jpg", "/images/burger-zinger.jpg",
  "/images/chicken.jpg", "/images/chicken-strips.jpg", "/images/fries.jpg", "/images/pizza.jpg", "/images/pizza-garden.jpg",
  "/images/pasta.jpg", "/images/noodles.jpg", "/images/rice.jpg", "/images/biryani.jpg", "/images/grill.jpg",
  "/images/wrap.jpg", "/images/salad.jpg", "/images/dessert.jpg", "/images/milkshake.jpg", "/images/iced-tea.jpg", "/images/lemonade.jpg",
] as const;

export const photoName = (path: string) => path.replace("/images/", "").replace(".jpg", "").replaceAll("-", " ");
