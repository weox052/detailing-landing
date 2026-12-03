document.addEventListener('DOMContentLoaded', () => {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -60px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    const revealElements = document.querySelectorAll(
        'h2, .service-card, .work-item, .contacts__inner'
    );

    revealElements.forEach((el) => {
        el.classList.add('reveal');
        observer.observe(el);
    });

    // ============================================================
    // Стаггерная анимация заголовка Hero (слова выезжают снизу вверх)
    // ============================================================
    const heroTitle = document.querySelector('.hero__title');
    if (heroTitle) {
        const text = heroTitle.textContent.trim();
        const words = text.split(' ');
        heroTitle.innerHTML = words.map((word, index) =>
            `<span style="animation-delay: ${index * 0.12}s">${word}</span>`
        ).join(' ');
    }

    // ============================================================
    // Эффект свечения за курсором на карточках услуг (только для мыши)
    // ============================================================
    if (window.matchMedia('(hover: hover)').matches) {
        document.querySelectorAll('.service-card').forEach(card => {
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                card.style.setProperty('--mouse-x', `${x}px`);
                card.style.setProperty('--mouse-y', `${y}px`);
            });
        });
    }

    // ============================================================
    // Анимация счетчиков статистики
    // ============================================================
    const statNumbers = document.querySelectorAll('.stat-number');

    const statObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                const el = entry.target;
                const target = +el.getAttribute('data-target');
                const duration = 2000;
                const startTime = performance.now();

                function animateCount(currentTime) {
                    const elapsed = currentTime - startTime;
                    const progress = Math.min(elapsed / duration, 1);
                    const easeProgress = 1 - Math.pow(1 - progress, 3);
                    const current = Math.floor(target * easeProgress);
                    const suffix = target === 100 ? '%' : '+';
                    el.textContent = current + suffix;

                    if (progress < 1) {
                        requestAnimationFrame(animateCount);
                    } else {
                        el.textContent = target + suffix;
                        statObserver.unobserve(el);
                    }
                }

                requestAnimationFrame(animateCount);
                statObserver.unobserve(el);
            }
        });
    }, { threshold: 0.5 });

    statNumbers.forEach((el) => {
        statObserver.observe(el);
    });

    // ============================================================
    // Параллакс фона Hero-секции
    // ============================================================
    const heroOverlay = document.querySelector('.hero__overlay');
    let ticking = false;

    function updateParallax() {
        const scrollY = window.pageYOffset || document.documentElement.scrollTop;
        const speed = 0.4;
        const yPos = scrollY * speed;
        heroOverlay.style.backgroundPositionY = `${yPos}px`;
        ticking = false;
    }

    window.addEventListener('scroll', () => {
        if (!ticking) {
            requestAnimationFrame(updateParallax);
            ticking = true;
        }
    });

    // ============================================================
    // Отправка формы через Web3Forms (fetch + FormData)
    // ============================================================
    const form = document.getElementById('contact-form');
    const submitBtn = form.querySelector('button[type="submit"]');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const formData = new FormData(form);

        // Блокируем кнопку на время запроса (защита от двойного клика)
        submitBtn.disabled = true;
        const originalBtnText = submitBtn.textContent;
        submitBtn.textContent = 'Отправка...';

        try {
            const response = await fetch('https://api.web3forms.com/submit', {
                method: 'POST',
                body: formData
            });

            if (response.ok) {
                form.reset();
                alert('Заявка успешно отправлена! Мы скоро свяжемся с вами.');
            } else {
                const result = await response.json();
                console.error('Ошибка Web3Forms:', result);
                alert('Произошла ошибка. Попробуйте позже.');
            }
        } catch (error) {
            console.error('Ошибка сети при отправке заявки:', error);
            alert('Произошла ошибка. Попробуйте позже.');
        } finally {
            // Возвращаем кнопку в исходное состояние
            submitBtn.disabled = false;
            submitBtn.textContent = originalBtnText;
        }
    });

});