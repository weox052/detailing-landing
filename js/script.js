// Telegram Bot API — вставьте свои данные (без пробелов внутри кавычек)
const TELEGRAM_BOT_TOKEN = '9055538738:AAGvj3uwSlJt7wFeQ_UMlgYBOtAUJHhTj2g';
const TELEGRAM_CHAT_ID = '8269976610';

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
    // Отправка формы в Telegram
    // ============================================================
    const form = document.getElementById('contact-form');
    const submitBtn = form.querySelector('button[type="submit"]');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const name = form.elements.name.value.trim();
        const phone = form.elements.phone.value.trim();
        const service = form.elements.service.value;

        // Блокируем кнопку на время запроса (защита от двойного клика)
        submitBtn.disabled = true;
        const originalBtnText = submitBtn.textContent;
        submitBtn.textContent = 'Отправка...';

        const message = `🔥 <b>Новая заявка!</b>\n👤 Имя: ${name}\n📞 Телефон: ${phone}\n🛠 Услуга: ${service}`;

        try {
            const response = await fetch(
                `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        chat_id: TELEGRAM_CHAT_ID,
                        text: message,
                        parse_mode: 'HTML'
                    })
                }
            );

            if (response.ok) {
                form.reset();
                alert('Заявка успешно отправлена! Мы скоро свяжемся с вами.');
            } else {
                console.error('Ошибка при отправке заявки:', response.status, response.statusText);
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