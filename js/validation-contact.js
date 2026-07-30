document.addEventListener('DOMContentLoaded', function () {
  const form = document.getElementById('contact_form');
  const successMessage = document.getElementById('success_message');
  const errorMessage = document.getElementById('error_message');
  const submitButton = document.getElementById('send_message');

  if (!form || !submitButton) return;

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    const formData = new FormData(form);

    if (!form.checkValidity()) {
      form.reportValidity();
      successMessage.style.display = 'none';
      errorMessage.style.display = 'block';
      errorMessage.textContent = 'Please complete the form correctly before sending.';
      return;
    }

    submitButton.disabled = true;
    submitButton.value = 'Sending...';

    fetch(form.action, {
      method: 'POST',
      body: formData,
    })
      .then(function (response) {
        return response.json();
      })
      .then(function (data) {
        if (data.success) {
          successMessage.style.display = 'block';
          errorMessage.style.display = 'none';
          form.reset();
        } else {
          successMessage.style.display = 'none';
          errorMessage.style.display = 'block';
          errorMessage.textContent = data.message || 'Sorry there was an error sending your form.';
        }
      })
      .catch(function () {
        successMessage.style.display = 'none';
        errorMessage.style.display = 'block';
        errorMessage.textContent = 'Sorry there was an error sending your form.';
      })
      .finally(function () {
        submitButton.disabled = false;
        submitButton.value = 'Send Message';
      });
  });
});
