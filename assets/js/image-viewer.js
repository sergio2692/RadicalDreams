// Fullscreen image viewer for links marked with [data-viewer].
// Click the image to toggle between fit-to-screen and full size (drag or scroll to pan).
// Close with the X button, the Esc key, or a click on the dark backdrop.
(function () {
    var overlay, stage, img, caption;

    function build() {
        overlay = document.createElement('div');
        overlay.className = 'image-viewer';
        overlay.setAttribute('role', 'dialog');
        overlay.setAttribute('aria-modal', 'true');
        overlay.innerHTML =
            '<button type="button" class="image-viewer-close" aria-label="Close">&times;</button>' +
            '<div class="image-viewer-stage"><img alt=""></div>' +
            '<p class="image-viewer-caption"></p>';
        document.body.appendChild(overlay);

        stage = overlay.querySelector('.image-viewer-stage');
        img = stage.querySelector('img');
        caption = overlay.querySelector('.image-viewer-caption');

        overlay.querySelector('.image-viewer-close').addEventListener('click', close);
        stage.addEventListener('click', function (e) {
            if (e.target === stage) close();
        });

        // Click toggles zoom; a drag pans instead of toggling.
        var dragging = false, moved = false, startX, startY, scrollX, scrollY;
        img.addEventListener('mousedown', function (e) {
            if (!overlay.classList.contains('is-zoomed')) return;
            dragging = true; moved = false;
            startX = e.clientX; startY = e.clientY;
            scrollX = stage.scrollLeft; scrollY = stage.scrollTop;
            e.preventDefault();
        });
        window.addEventListener('mousemove', function (e) {
            if (!dragging) return;
            var dx = e.clientX - startX, dy = e.clientY - startY;
            if (Math.abs(dx) + Math.abs(dy) > 4) moved = true;
            stage.scrollLeft = scrollX - dx;
            stage.scrollTop = scrollY - dy;
        });
        window.addEventListener('mouseup', function () { dragging = false; });
        img.addEventListener('click', function (e) {
            if (moved) { moved = false; return; }
            toggleZoom(e);
        });

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && overlay.classList.contains('is-open')) close();
        });
    }

    function toggleZoom(e) {
        var zooming = !overlay.classList.contains('is-zoomed');
        var rect = img.getBoundingClientRect();
        var relX = (e.clientX - rect.left) / rect.width;
        var relY = (e.clientY - rect.top) / rect.height;
        overlay.classList.toggle('is-zoomed', zooming);
        if (zooming) {
            // Keep the clicked point under the cursor.
            stage.scrollLeft = img.offsetWidth * relX - stage.clientWidth / 2;
            stage.scrollTop = img.offsetHeight * relY - stage.clientHeight / 2;
        }
    }

    function open(src, alt, text) {
        if (!overlay) build();
        overlay.classList.remove('is-zoomed');
        img.src = src;
        img.alt = alt || '';
        caption.textContent = text || '';
        caption.hidden = !text;
        overlay.classList.add('is-open');
        document.documentElement.classList.add('image-viewer-lock');
        overlay.querySelector('.image-viewer-close').focus();
    }

    function close() {
        overlay.classList.remove('is-open', 'is-zoomed');
        document.documentElement.classList.remove('image-viewer-lock');
    }

    document.addEventListener('click', function (e) {
        var link = e.target.closest && e.target.closest('a[data-viewer]');
        if (!link) return;
        e.preventDefault();
        var thumb = link.querySelector('img');
        var figcaption = link.closest('figure') && link.closest('figure').querySelector('figcaption');
        open(link.getAttribute('href'), thumb && thumb.alt, figcaption && figcaption.textContent.trim());
    });
})();
