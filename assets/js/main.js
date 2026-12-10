(function () {
        var buttons = Array.prototype.slice.call(document.querySelectorAll("#projects .filter-btn"));
        var cards = Array.prototype.slice.call(document.querySelectorAll("#projectGrid .card"));
        var input = document.getElementById("projSearch");
        var count = document.getElementById("projCount");
        var empty = document.getElementById("projEmpty");
        var reset = document.getElementById("projReset");
        if (!cards.length) return;
        var activeFilter = "all";
        var labels = {
          all: "All", dev: "Developer Projects", web: "Web Apps",
          javascript: "JavaScript", java: "Java & C++", design: "Design",
          websites: "Client Websites", food: "Food & Drink",
          health: "Health & Wellness", home: "Home Services",
          pro: "Professional Services", retail: "Shops & Retail",
          community: "Community & Family"
        };
        function apply() {
          var q = input ? (input.value || "").trim().toLowerCase() : "";
          var shown = 0;
          cards.forEach(function (card) {
            var cats = (card.getAttribute("data-cats") || "").split(/\s+/);
            var catOk = activeFilter === "all" || cats.indexOf(activeFilter) !== -1;
            var textOk = !q || card.textContent.toLowerCase().indexOf(q) !== -1;
            var match = catOk && textOk;
            card.hidden = !match;
            if (match) shown++;
          });
          buttons.forEach(function (btn) {
            btn.setAttribute("aria-pressed", btn.getAttribute("data-filter") === activeFilter ? "true" : "false");
          });
          if (count) {
            count.textContent = shown === cards.length
              ? "Showing all 45 projects + graphic design gallery"
              : "Showing " + shown + " of " + cards.length + " items" +
                (activeFilter !== "all" ? " in " + (labels[activeFilter] || activeFilter) : "") +
                (q ? " matching \u201C" + input.value.trim() + "\u201D" : "");
          }
          if (empty) empty.hidden = shown !== 0;
        }
        buttons.forEach(function (btn) {
          btn.addEventListener("click", function () {
            activeFilter = btn.getAttribute("data-filter");
            apply();
          });
        });
        if (input) input.addEventListener("input", apply);
        if (reset) {
          reset.addEventListener("click", function () {
            activeFilter = "all";
            if (input) { input.value = ""; input.focus(); }
            apply();
          });
        }
      })();


      /* Design gallery lightbox */
      (function () {
        var triggers = Array.prototype.slice.call(document.querySelectorAll(".lb-trigger"));
        var box = document.getElementById("lightbox");
        if (!triggers.length || !box) return;
        var img = document.getElementById("lbImg");
        var cap = document.getElementById("lbCaption");
        var closeBtn = document.getElementById("lbClose");
        var prevBtn = document.getElementById("lbPrev");
        var nextBtn = document.getElementById("lbNext");
        var idx = 0;
        var lastFocus = null;
        function show(i) {
          idx = (i + triggers.length) % triggers.length;
          var triggerImg = triggers[idx].querySelector("img");
          img.src = triggerImg.src;
          img.alt = triggerImg.alt;
          cap.textContent = triggers[idx].getAttribute("data-caption") || triggerImg.alt;
        }
        function open(i, trigger) {
          lastFocus = trigger;
          show(i);
          box.hidden = false;
          document.body.style.overflow = "hidden";
          closeBtn.focus();
        }
        function close() {
          box.hidden = true;
          document.body.style.overflow = "";
          if (lastFocus) lastFocus.focus();
        }
        triggers.forEach(function (t, i) {
          t.addEventListener("click", function () { open(i, t); });
        });
        closeBtn.addEventListener("click", close);
        prevBtn.addEventListener("click", function () { show(idx - 1); });
        nextBtn.addEventListener("click", function () { show(idx + 1); });
        box.addEventListener("click", function (e) { if (e.target === box) close(); });
        document.addEventListener("keydown", function (e) {
          if (box.hidden) return;
          if (e.key === "Escape") close();
          else if (e.key === "ArrowLeft") show(idx - 1);
          else if (e.key === "ArrowRight") show(idx + 1);
        });
      })();

      /* Scroll reveal: fade/slide in on entry; no-op for reduced motion or no IO */
      (function () {
        if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        var targets = Array.prototype.slice.call(document.querySelectorAll(
          ".section-head, .about-grid > *, .job, #projectGrid .card, .book-card, .design-grid figure, .skill-group, .edu-list li, .quote-card, .contact-card"
        ));
        if (!targets.length) return;
        targets.forEach(function (el, i) {
          el.classList.add("reveal");
          if (el.classList.contains("card") || el.parentNode.classList.contains("design-grid")) {
            el.style.setProperty("--reveal-delay", ((i % 6) * 55) + "ms");
          }
        });
        if (!("IntersectionObserver" in window)) {
          targets.forEach(function (el) { el.classList.add("is-visible"); });
          return;
        }
        var io = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              io.unobserve(entry.target);
            }
          });
        }, { threshold: 0.1, rootMargin: "0px 0px -32px 0px" });
        targets.forEach(function (el) { io.observe(el); });
      })();

      /* Contact form - posts to Formspree (sends to thakker747@gmail.com).
         JavaScript submits via fetch with an inline status message; without
         JavaScript the form's normal action/method still submits. No test
         submission is sent by this page on load. */
      (function () {
        var form = document.getElementById("contactForm");
        if (!form) return;
        var status = document.getElementById("cfStatus");
        var submit = document.getElementById("cfSubmit");
        form.addEventListener("submit", function (e) {
          e.preventDefault();
          if (submit) { submit.disabled = true; submit.textContent = "Sending\u2026"; }
          if (status) { status.textContent = ""; status.className = "cf-status"; }
          fetch(form.action, {
            method: "POST",
            body: new FormData(form),
            headers: { "Accept": "application/json" }
          }).then(function (res) {
            if (res.ok) {
              form.reset();
              if (status) {
                status.textContent = "Thank you - your message has been sent. I'll get back to you soon.";
                status.className = "cf-status is-success";
              }
            } else {
              return res.json().then(function (data) {
                var msg = "Something went wrong sending your message. Please try again, or email thakker747@gmail.com directly.";
                if (data && data.errors && data.errors.length) {
                  msg = data.errors.map(function (err) { return err.message; }).join(" ");
                }
                throw new Error(msg);
              });
            }
          }).catch(function (err) {
            if (status) {
              status.textContent = (err && err.message) ? err.message : "Something went wrong sending your message. Please try again, or email thakker747@gmail.com directly.";
              status.className = "cf-status is-error";
            }
          }).then(function () {
            if (submit) { submit.disabled = false; submit.textContent = "Send message"; }
          });
        });
      })();
