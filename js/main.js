document.addEventListener('DOMContentLoaded', function () {

    /* ---------- Scroll progress bar ---------- */
    var progressBar = document.createElement('div');
    progressBar.id = 'scroll-progress';
    document.body.appendChild(progressBar);
    window.addEventListener('scroll', function () {
        var scrollTop = window.scrollY;
        var docHeight = document.documentElement.scrollHeight - window.innerHeight;
        var pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
        progressBar.style.width = pct + '%';
    }, { passive: true });

    /* ---------- Magnetic nav indicator ---------- */
    var navLinksContainer = document.querySelector('.nav-links');
    if (navLinksContainer) {
        var indicator = document.createElement('div');
        indicator.id = 'nav-indicator';
        navLinksContainer.appendChild(indicator);

        var navAnchors = navLinksContainer.querySelectorAll('a');
        var activeLink = navLinksContainer.querySelector('a.active');

        function moveIndicatorTo(el) {
            if (!el) { indicator.classList.remove('visible'); return; }
            var containerRect = navLinksContainer.getBoundingClientRect();
            var rect = el.getBoundingClientRect();
            indicator.style.left = (rect.left - containerRect.left) + 'px';
            indicator.style.width = rect.width + 'px';
            indicator.classList.add('visible');
        }

        // Only enable on desktop widths (indicator math assumes horizontal layout)
        if (window.matchMedia('(min-width: 861px)').matches) {
            moveIndicatorTo(activeLink);
            navAnchors.forEach(function (a) {
                a.addEventListener('mouseenter', function () { moveIndicatorTo(a); });
            });
            navLinksContainer.addEventListener('mouseleave', function () { moveIndicatorTo(activeLink); });
            window.addEventListener('resize', function () { moveIndicatorTo(document.activeElement && document.activeElement.matches('.nav-links a') ? document.activeElement : activeLink); });
        }
    }

    /* ---------- Magnetic buttons (desktop, subtle pull toward cursor) ---------- */
    if (window.matchMedia('(min-width: 861px)').matches && window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
        document.querySelectorAll('.btn-primary').forEach(function (btn) {
            btn.classList.add('btn-magnetic');
            btn.addEventListener('mousemove', function (e) {
                var rect = btn.getBoundingClientRect();
                var x = e.clientX - rect.left - rect.width / 2;
                var y = e.clientY - rect.top - rect.height / 2;
                btn.style.transform = 'translate(' + (x * 0.18) + 'px, ' + (y * 0.3) + 'px)';
            });
            btn.addEventListener('mouseleave', function () {
                btn.style.transform = 'translate(0, 0)';
            });
        });
    }

    /* ---------- FAQ accordion ---------- */
    var faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(function (item) {
        var question = item.querySelector('.faq-question');
        if (!question) return;
        question.addEventListener('click', function () {
            var wasOpen = item.classList.contains('open');
            faqItems.forEach(function (i) { i.classList.remove('open'); });
            if (!wasOpen) item.classList.add('open');
        });
    });

    /* ---------- Email links: copy to clipboard (works even without a mail app) ---------- */
    var emailLinks = document.querySelectorAll('.email-copy');
    emailLinks.forEach(function (link) {
        link.addEventListener('click', function (e) {
            e.preventDefault();
            var email = link.getAttribute('data-email');

            var showFeedback = function () {
                var tip = document.createElement('span');
                tip.textContent = 'Copied!';
                tip.style.cssText = 'position:absolute; background:#2B3A42; color:#fff; font-size:12px; padding:4px 10px; border-radius:6px; margin-left:10px; white-space:nowrap; z-index:50; font-family:Inter,sans-serif; pointer-events:none;';
                link.style.position = 'relative';
                link.appendChild(tip);
                setTimeout(function () { tip.remove(); }, 1500);
            };

            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(email).then(showFeedback).catch(function () {
                    window.location.href = 'mailto:' + email;
                });
            } else {
                window.location.href = 'mailto:' + email;
            }
        });
    });

    /* ---------- Mobile nav toggle ---------- */
    var toggle = document.querySelector('.nav-toggle');
    var links = document.querySelector('.nav-links');
    if (toggle && links) {
        toggle.addEventListener('click', function () {
            links.classList.toggle('open');
        });
        links.querySelectorAll('a').forEach(function (link) {
            link.addEventListener('click', function () { links.classList.remove('open'); });
        });
    }

    /* ---------- Header shrink on scroll ---------- */
    var header = document.querySelector('.site-header');
    if (header) {
        var onScroll = function () {
            header.classList.toggle('scrolled', window.scrollY > 12);
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
    }

    /* ---------- Contact form: submit via Formspree (works on Vercel, no PHP needed) ---------- */
    var form = document.getElementById('contact-form');
    if (form) {
        form.addEventListener('submit', function (e) {
            e.preventDefault();
            var status = document.getElementById('form-status');
            var submitBtn = form.querySelector('button[type="submit"]');

            status.textContent = "Sending...";
            status.style.color = '#58686E';
            submitBtn.disabled = true;

            fetch(form.action, {
                method: 'POST',
                body: new FormData(form),
                headers: { 'Accept': 'application/json' }
            })
            .then(function (res) {
                if (res.ok) {
                    status.textContent = "Thanks — your message is in. We'll reply within 1 business day.";
                    status.style.color = '#B87849';
                    form.reset();
                } else {
                    return res.json().then(function (data) {
                        var msg = (data.errors && data.errors.map(function(e){return e.message;}).join(' ')) || "Something went wrong. Please try again.";
                        status.textContent = msg;
                        status.style.color = '#c0392b';
                    });
                }
            })
            .catch(function () {
                status.textContent = "Couldn't reach the server. Please email us directly.";
                status.style.color = '#c0392b';
            })
            .finally(function () {
                submitBtn.disabled = false;
            });
        });
    }

    /* ---------- Scroll-reveal with stagger support ---------- */
    var revealEls = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window && revealEls.length) {
        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15 });
        revealEls.forEach(function (el) { observer.observe(el); });
    } else {
        revealEls.forEach(function (el) { el.classList.add('revealed'); });
    }

    /* ---------- Count-up stat numbers (About page) ---------- */
    var statEls = document.querySelectorAll('.stat-num');
    if (statEls.length && 'IntersectionObserver' in window) {
        var statObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                var el = entry.target;
                var target = parseInt(el.getAttribute('data-target'), 10);
                var duration = 900;
                var start = null;
                function step(ts) {
                    if (!start) start = ts;
                    var progress = Math.min((ts - start) / duration, 1);
                    var eased = 1 - Math.pow(1 - progress, 3);
                    el.textContent = Math.round(eased * target);
                    if (progress < 1) requestAnimationFrame(step);
                    else el.textContent = target;
                }
                requestAnimationFrame(step);
                statObserver.unobserve(el);
            });
        }, { threshold: 0.4 });
        statEls.forEach(function (el) { statObserver.observe(el); });
    }

    /* ---------- Subtle hero parallax (desktop only, mouse move) ---------- */
    var heroArt = document.querySelector('.hero-art');
    if (heroArt && window.matchMedia('(min-width: 861px)').matches && window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
        heroArt.addEventListener('mousemove', function (e) {
            var rect = heroArt.getBoundingClientRect();
            var x = (e.clientX - rect.left) / rect.width - 0.5;
            var y = (e.clientY - rect.top) / rect.height - 0.5;
            heroArt.style.transform = 'perspective(800px) rotateY(' + (x * 6) + 'deg) rotateX(' + (-y * 6) + 'deg)';
        });
        heroArt.addEventListener('mouseleave', function () {
            heroArt.style.transform = 'perspective(800px) rotateY(0deg) rotateX(0deg)';
        });
    }
});
