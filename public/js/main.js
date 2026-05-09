document.querySelectorAll('form[data-confirm]').forEach((form) => {
  form.addEventListener('submit', (event) => {
    const message = form.getAttribute('data-confirm') || 'Confirmar accion?';

    if (!window.confirm(message)) {
      event.preventDefault();
    }
  });
});

const servicioSelect = document.querySelector('select[name="servicio_id"]');
const montoTotalInput = document.querySelector('input[name="monto_total"]');

if (servicioSelect && montoTotalInput && !montoTotalInput.value) {
  servicioSelect.addEventListener('change', () => {
    const selected = servicioSelect.options[servicioSelect.selectedIndex];
    const total = selected.getAttribute('data-total');

    if (total) {
      montoTotalInput.value = Number(total).toFixed(2);
    }
  });
}
