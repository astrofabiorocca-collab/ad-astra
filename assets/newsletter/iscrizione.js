'use strict';
const form = document.getElementById('newsletter-form');
const status = document.getElementById('form-status');
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  status.textContent = 'Invio della richiesta in corso…';
  try {
    const response = await fetch(form.action, {
      method: 'POST', body: new FormData(form), headers: {Accept: 'application/json'}
    });
    const data = await response.json();
    if (!response.ok || !data.success) throw new Error('Richiesta non confermata');
    status.textContent = 'Richiesta ricevuta. Controlla la tua email, anche nella cartella spam, e conferma dal link. Solo dopo la conferma la newsletter sarà attiva.';
    form.reset();
  } catch (error) {
    status.textContent = 'Non è stato possibile confermare l’esito della richiesta. Controlla prima la posta; se non ricevi la conferma, riprova più tardi oppure scrivi a adastra.redazione@gmail.com.';
  } finally {
    button.disabled = false;
  }
});
