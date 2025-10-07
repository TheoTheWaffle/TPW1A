(async function () {
	const GALLERY = document.getElementById("gallery");
	const LB_ROOT = document.getElementById("lightbox-root");
	const DATA_URL = 'json/data.json';
	const PLACEHOLDER =
		"https://via.placeholder.com/1200x800?text=Image+not+available";

	/** Načtení JSON */
	let items = [];
	try {
		const res = await fetch(DATA_URL, { cache: "no-store" });
		if (!res.ok) throw new Error(`HTTP ${res.status}`);
		items = await res.json();
	} catch (e) {
		console.error("Nepodařilo se načíst data.json:", e);
		GALLERY.innerHTML = `<p style="color:#a5adbd">Chyba při načítání dat. Zkontroluj umístění <code>data.json</code>.</p>`;
		return;
	}

	/** Vykreslení karet */
	const cardHtml = (it, index) => `
    <article class="card">
        <a class="card-link" href="#" data-idx="${index}" aria-label="Otevřít detail: ${it.title	}">
            <img src="${it.image.thumb}" alt="${it.title}" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='${PLACEHOLDER}'">
                <div class="meta">
                    <div class="title">${it.title}</div>
                    <span class="badge">${it.system || "—"}</span>
        </div>
    </a>
    </article>`;
	GALLERY.innerHTML = items.map(cardHtml).join("");

	/** Otevření detailu (modal) */
	GALLERY.addEventListener("click", (e) => {
		const a = e.target.closest("a.card-link");
		if (!a) return;
		e.preventDefault();
		const idx = Number(a.dataset.idx);
		openModal(items[idx]);
	});

	/** Zavření modalu klávesou ESC */
	document.addEventListener("keydown", (e) => {
		if (e.key === "Escape") closeModal();
	});

	function openModal(it) {
		LB_ROOT.innerHTML = `
    <section class="lightbox open" aria-modal="true" role="dialog" aria-labelledby="lb-title">
        <button class="lb-close" aria-label="Zavřít">✕</button>
        <div class="lb-dialog">
        <div class="lb-media">
            <img src="${it.image.full}" alt="Detail ${it.title}"
                onerror="this.onerror=null;this.src='${PLACEHOLDER}'">
        </div>
        <div class="lb-body">
            <div class="lb-title" id="lb-title">${it.title}</div>
            <dl class="lb-props">
            <dt>Vzorec</dt><dd>${it.formula || "—"}</dd>
            <dt>Tvrdost</dt><dd>${it.hardness ?? "—"}${
			it.hardness ? " (Mohs)" : ""
		}</dd>
            <dt>Systém</dt><dd>${it.system || "—"}</dd>
            <dt>Barva</dt><dd>${it.color || "—"}</dd>
            </dl>
            <p class="lb-desc">${it.description || ""}</p>
            <p class="lb-credit">
            Kredit: ${it.credit}
— Licence: ${
		it.license_url
			? `<a href="${it.license_url}" target="_blank" rel="noopener">${it.license}</a>`
			: it.license || "—"
	}
    </p>
		}</p>
            <div class="lb-actions">
            <a class="btn-link" href="${
								it.source
							}" target="_blank" rel="noopener">Zdroj / detail</a>
            </div>
        </div>
        </div>
    </section>
    `;
		LB_ROOT.querySelector(".lb-close").addEventListener("click", closeModal);
		LB_ROOT.querySelector(".lightbox").addEventListener("click", (ev) => {
			if (ev.target.classList.contains("lightbox")) closeModal();
		});
		// focus management pro přístupnost
		LB_ROOT.querySelector(".lb-close").focus();
		document.body.style.overflow = "hidden";
	}

	function closeModal() {
		LB_ROOT.innerHTML = "";
		document.body.style.overflow = "";
	}
})();
