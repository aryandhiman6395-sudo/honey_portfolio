// Mark the current HTML page in the shared navigation.
const currentPage = location.pathname.split("/").pop() || "index.html";
document.querySelectorAll(".main-nav a").forEach(link => {
  if (link.dataset.page === currentPage) link.classList.add("active");
});

// Reveal elements as they enter the viewport.
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach(el => revealObserver.observe(el));

// Subtle 3D pointer tilt for desktop devices.
if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
  document.querySelectorAll(".tilt-card").forEach(card => {
    card.addEventListener("pointermove", event => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(1000px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg) translateY(-3px)`;
    });
    card.addEventListener("pointerleave", () => card.style.transform = "");
  });
}

// Photos page: local preview uploader. Images are not sent to a server.
const photoUpload = document.getElementById("photoUpload");
const photoGrid = document.getElementById("photoGrid");
const photoCount = document.getElementById("photoCount");

if (photoUpload && photoGrid && photoCount) {
  const updateCount = () => photoCount.textContent = String(photoGrid.children.length).padStart(2, "0");
  photoUpload.addEventListener("change", event => {
    [...event.target.files].filter(file => file.type.startsWith("image/")).forEach(file => {
      const figure = document.createElement("figure");
      figure.className = "photo-card added tilt-card";
      const img = document.createElement("img");
      img.src = URL.createObjectURL(file);
      img.alt = file.name.replace(/\\.[^/.]+$/, "").replace(/[-_]/g, " ");
      const caption = document.createElement("figcaption");
      const label = document.createElement("span");
      label.textContent = `${String(photoGrid.children.length + 1).padStart(2, "0")} / NEW WORK`;
      const title = document.createElement("b");
      title.textContent = file.name.replace(/\\.[^/.]+$/, "").replace(/[-_]/g, " ");
      caption.append(label, title);
      figure.append(img, caption);
      photoGrid.appendChild(figure);
    });
    updateCount();
    event.target.value = "";
  });
  updateCount();
}

/* PHOTO CLICK TO ZOOM */
document.addEventListener("DOMContentLoaded", () => {

  const gallery = document.querySelector(".photo-grid");
  if (!gallery) return;

  const lightbox = document.createElement("div");
  lightbox.className = "photo-lightbox";

  lightbox.innerHTML = `
    <button class="photo-lightbox-close" aria-label="Close">&times;</button>
    <img src="" alt="Enlarged photo">
  `;

  document.body.appendChild(lightbox);

  const preview = lightbox.querySelector("img");
  const closeButton = lightbox.querySelector(".photo-lightbox-close");

  function closePhoto() {
    lightbox.classList.remove("active");
    document.body.classList.remove("photo-lightbox-open");
  }

  gallery.addEventListener("click", (event) => {
    const photo = event.target.closest("img");
    if (!photo) return;

    preview.src = photo.currentSrc || photo.src;
    preview.alt = photo.alt || "Gallery photo";

    lightbox.classList.add("active");
    document.body.classList.add("photo-lightbox-open");
  });

  lightbox.addEventListener("click", closePhoto);
  closeButton.addEventListener("click", closePhoto);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closePhoto();
  });

});

/* RUNWAY VIDEO FULLSCREEN VIEWER */
(() => {
  const initRunwayViewer = () => {
    const videos = document.querySelectorAll(".runway-video-card video");
    if (!videos.length) return;

    const lightbox = document.createElement("div");
    lightbox.className = "runway-video-lightbox";

    const player = document.createElement("video");
    player.controls = true;
    player.autoplay = true;
    player.muted = true;
    player.playsInline = true;

    lightbox.appendChild(player);
    document.body.appendChild(lightbox);

    function closeViewer() {
      lightbox.classList.remove("active");
      document.body.classList.remove("runway-lightbox-open");
      player.pause();
      player.removeAttribute("src");
      player.load();
    }

    videos.forEach(video => {
      video.addEventListener("click", event => {
        event.preventDefault();
        event.stopPropagation();

        const source = video.querySelector("source");
        const url = video.currentSrc || source?.src;

        if (!url) return;

        player.src = url;
        player.currentTime = video.currentTime || 0;

        lightbox.classList.add("active");
        document.body.classList.add("runway-lightbox-open");

        player.play().catch(() => {});
      });
    });

    lightbox.addEventListener("click", closeViewer);

    document.addEventListener("keydown", event => {
      if (event.key === "Escape") closeViewer();
    });
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initRunwayViewer);
  } else {
    initRunwayViewer();
  }
})();
