   // Función para mostrar/ocultar las FAQs
   function toggleFaq(element) {
    const body = element.nextElementSibling;
    const icon = element.querySelector('.faqs-icon');

    // Cerrar todas las FAQs abiertas
    document.querySelectorAll('.faqs-body').forEach(item => {
        if (item !== body) {
            item.classList.remove('active');
            item.previousElementSibling.querySelector('.faqs-icon').textContent = '+';
        }
    });

    // Mostrar u ocultar el cuerpo de la FAQ actual
    body.classList.toggle('active');
    icon.textContent = body.classList.contains('active') ? '-' : '+';
}