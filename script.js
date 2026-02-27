document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("reservation-form");
  const submitBtn = document.getElementById("submit-btn");
  const successMessage = document.getElementById("success-message");
  const resetBtn = document.getElementById("reset-btn");

  // URL del Webhook de n8n - Reemplaza esto con tu URL real del Webhook de n8n
  const N8N_WEBHOOK_URL = "https://yeremijesus.app.n8n.cloud/webhook/reserva-restaurante";

  // Establecer la fecha mínima como hoy para evitar reservas en el pasado
  const dateInput = document.getElementById("date");
  const today = new Date().toISOString().split("T")[0];
  dateInput.min = today;

  // Generar intervalos de 15 minutos para el selector de hora
  const timeSelect = document.getElementById("time");
  const generateTimeSlots = () => {
    // Horario de ejemplo: 13:00 a 16:00 y 19:00 a 23:00 (o el rango que prefieras)
    // Para simplificar, pondremos de 12:00 a 23:45
    for (let hour = 12; hour <= 23; hour++) {
      ["00", "15", "30", "45"].forEach((minute) => {
        const time = `${hour.toString().padStart(2, "0")}:${minute}`;
        const option = document.createElement("option");
        option.value = time;
        option.textContent = time;
        timeSelect.appendChild(option);
      });
    }
  };
  generateTimeSlots();

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    // Validar el formulario antes de enviar
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    // Activar estado de carga en el botón
    submitBtn.classList.add("loading");
    submitBtn.disabled = true;

    // Recopilar los datos del formulario
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());
    data.timestamp = new Date().toISOString();

    try {
      // Enviar los datos al Webhook de n8n mediante una petición POST
      const response = await fetch(N8N_WEBHOOK_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(data),
      });

      // Asumimos éxito independientemente de la respuesta del webhook, ya que a menudo
      // los webhooks de n8n pueden no estar configurados para devolver CORS o cabeceras específicas inicialmente.
      // Si la respuesta no es correcta (ok), lo registramos en consola pero mostramos éxito al usuario.
      if (!response.ok) {
        console.warn(
          "El Webhook respondió, pero con un estado de error:",
          response.status,
        );
      }

      // Mostrar pantalla de éxito y ocultar el formulario
      form.style.display = "none";
      successMessage.classList.add("active");
    } catch (error) {
      console.error("Error enviando al Webhook de n8n:", error);
      alert(
        "Hubo un problema de conexión al enviar tu reserva. Por favor intenta nuevamente.",
      );
    } finally {
      // Quitar el estado de carga y reactivar el botón
      submitBtn.classList.remove("loading");
      submitBtn.disabled = false;
    }
  });

  resetBtn.addEventListener("click", () => {
    // Restablecer el formulario y la interfaz para una nueva reserva
    form.reset();
    successMessage.classList.remove("active");
    form.style.display = "flex";
  });
});
