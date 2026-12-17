const chipButtons = document.querySelectorAll('.chip-btn');

chipButtons.forEach(button => {
    button.addEventListener('click', function () {
        chipButtons.forEach(btn => btn.classList.remove('active'));
        this.classList.add('active');

        this.scrollIntoView({
            behavior: 'smooth',
            block: 'nearest',
            inline: 'center'
        });

        const targetId = this.getAttribute('data-scroll-target');
        const targetElement = document.getElementById(targetId);

        if (targetElement) {
            targetElement.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});


const navItems = document.querySelectorAll('.nav-item');
const halamanSekarang = window.location.pathname.split('/').pop() || 'index.html';

navItems.forEach(item => {
    const tujuanHalaman = item.getAttribute('href');

    if (tujuanHalaman === halamanSekarang) {
        navItems.forEach(nav => nav.classList.remove('active'));
        item.classList.add('active');
    }
});

document.addEventListener('DOMContentLoaded', function () {
    const lightbox = document.getElementById('fotoLightbox');
    const lightboxImg = document.getElementById('lightboxImg');
    const lightboxCaption = document.getElementById('lightboxCaption');
    const closeBtn = document.getElementById('closeLightbox');

    if (!lightbox || !lightboxImg || !closeBtn) {
        console.warn('Elemen lightbox belum ditemukan di HTML.');
        return;
    }

    function bukaPreview(imgElement) {
        const sumberGambar = imgElement.getAttribute('src') || imgElement.src;
        const teksKeterangan = imgElement.getAttribute('alt') || '';

        lightboxImg.src = sumberGambar;
        lightboxImg.alt = teksKeterangan;
        lightboxCaption.textContent = teksKeterangan;

        lightbox.classList.add('active');
        lightbox.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    }

    function tutupPreview() {
        lightbox.classList.remove('active');
        lightbox.setAttribute('aria-hidden', 'true');
        lightboxImg.src = '';
        lightboxImg.alt = '';
        lightboxCaption.textContent = '';
        document.body.style.overflow = '';
    }

    document.addEventListener('click', function (event) {
        const fotoDiklik = event.target.closest('.foto-item');
        if (fotoDiklik) {
            event.preventDefault();
            bukaPreview(fotoDiklik);
            return;
        }

        if (event.target === lightbox) {
            tutupPreview();
        }
    });

    closeBtn.addEventListener('click', function (event) {
        event.stopPropagation();
        tutupPreview();
    });

    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && lightbox.classList.contains('active')) {
            tutupPreview();
        }
    });
});

 function openPreview(capsuleEl) {
      const img = capsuleEl.querySelector('img');
      if (!img || !img.getAttribute('src') || img.style.display === 'none') {
        return;
      }

      const parentCard = capsuleEl.closest('.pembina-section, .member-card');
      const nama = parentCard.querySelector('.nama')?.textContent || '';
      const jabatan = parentCard.querySelector('.jabatan')?.textContent || '';
      const divisi = parentCard.closest('.division-group')?.querySelector('.division-title')?.textContent || '';

      document.getElementById('modalImg').src = img.src;
      document.getElementById('modalName').textContent = nama;
      document.getElementById('modalRole').textContent = divisi ? `${divisi} (${jabatan})` : jabatan;

      document.getElementById('photoModal').classList.add('active');
    }

    function closePreview() {
      document.getElementById('photoModal').classList.remove('active');
    }

    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape') closePreview();
    });

    const slideBarOpenBtn = document.getElementById("slideBarOpenBtn");
const slideBarCloseBtn = document.getElementById("slideBarCloseBtn");
const leftSlideBar = document.getElementById("leftSlideBar");
const slideBarBackdrop = document.getElementById("slideBarBackdrop");

function showLeftSlideBar() {
    leftSlideBar?.classList.add("show");
    slideBarBackdrop?.classList.add("show");
}

function hideLeftSlideBar() {
    leftSlideBar?.classList.remove("show");
    slideBarBackdrop?.classList.remove("show");
}

slideBarOpenBtn?.addEventListener("click", showLeftSlideBar);
slideBarCloseBtn?.addEventListener("click", hideLeftSlideBar);
slideBarBackdrop?.addEventListener("click", hideLeftSlideBar);

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && leftSlideBar?.classList.contains("show")) {
        hideLeftSlideBar();
    }
});