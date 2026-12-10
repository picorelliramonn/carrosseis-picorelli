window.ready = Promise.all([
  document.fonts.ready,
  ...Array.from(document.images, (image) => image.decode()),
]);
const band = document.querySelector(".band");
window.seek = (t) => {
  Efeitos.clipReveal(band, Engine.clamp(t, 0, 8), -1, 0.32);
};
