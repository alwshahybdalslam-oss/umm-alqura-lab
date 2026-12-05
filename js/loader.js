window.addEventListener("load", () => {
  const loader = document.querySelector("#pageLoader");
  if (!loader) return;

  setTimeout(() => {
    loader.classList.add("fade-out");
    setTimeout(() => {
      loader.style.display = "none";
    }, 350);
  }, 1100);
});