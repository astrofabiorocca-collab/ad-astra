(() => {
  const opener = document.getElementById('join-open');
  if (opener) {
    const panel = document.getElementById('join-proposal');
    opener.addEventListener('click', () => {
      panel.hidden = !panel.hidden;
      opener.setAttribute('aria-expanded', String(!panel.hidden));
      if (!panel.hidden) document.getElementById('join-form-title').focus();
    });
  }

  for (const form of document.querySelectorAll('[data-editorial-email]')) {
    form.addEventListener('submit', async event => {
      event.preventDefault();
      const fields = new FormData(form);
      const article = form.dataset.editorialEmail === 'article';
      const subject = article ? 'Proposta per AD ASTRA: ' + fields.get('titolo') : fields.get('oggetto');
      const body = [
        'Nome: ' + fields.get(article ? 'autore' : 'nome'),
        'Email: ' + fields.get('email'),
        '',
        fields.get(article ? 'proposta' : 'messaggio')
      ];
      if (article && fields.get('revisione')) body.push('', 'IA nella revisione: ' + fields.get('revisione'));
      if (article && fields.get('note')) body.push('', 'Note: ' + fields.get('note'));
      const files = Array.from(form.querySelector('[name="allegati"]')?.files || []);
      if (files.length) {
        const status = form.querySelector('[data-attachment-status]');
        if (files.reduce((sum, file) => sum + file.size, 0) > 20 * 1024 * 1024) {
          status.textContent = 'Gli allegati superano 20 MB. Riduci le dimensioni oppure inviali separatamente alla redazione.';
          return;
        }
        const encode = bytes => { let value = ''; for (let i=0;i<bytes.length;i+=8192) value += String.fromCharCode(...bytes.subarray(i,i+8192)); return btoa(value); };
        const base64 = value => encode(new TextEncoder().encode(value));
        const wrap = value => value.match(/.{1,76}/g)?.join('\r\n') || '';
        const boundary = 'ad-astra-' + Date.now().toString(36);
        const lines = ['To: adastra.redazione@gmail.com', 'Subject: =?UTF-8?B?' + base64(subject) + '?=', 'X-Unsent: 1', 'MIME-Version: 1.0', 'Content-Type: multipart/mixed; boundary="' + boundary + '"', '', '--' + boundary, 'Content-Type: text/plain; charset=UTF-8', 'Content-Transfer-Encoding: base64', '', wrap(base64(body.join('\n')))];
        try {
          for (const file of files) {
            const name = file.name.replace(/["\r\n\\]/g, '_');
            lines.push('--' + boundary, 'Content-Type: application/octet-stream', 'Content-Disposition: attachment; filename="' + name + '"', 'Content-Transfer-Encoding: base64', '', wrap(encode(new Uint8Array(await file.arrayBuffer()))));
          }
          lines.push('--' + boundary + '--', '');
          const url = URL.createObjectURL(new Blob([lines.join('\r\n')], {type:'message/rfc822'}));
          const link = document.createElement('a'); link.href=url; link.download='Proposta-AD-ASTRA.eml'; link.click(); setTimeout(()=>URL.revokeObjectURL(url),60000);
          status.textContent = 'Messaggio scaricato con ' + files.length + ' allegati. Apri Proposta-AD-ASTRA.eml nel programma di posta, controllalo e invialo. Nessun file è stato caricato sul sito.';
        } catch(error) { status.textContent = 'Impossibile preparare gli allegati. Invia i file direttamente a adastra.redazione@gmail.com.'; }
        return;
      }
      window.location.href = 'mailto:adastra.redazione@gmail.com?subject=' +
        encodeURIComponent(subject) + '&body=' + encodeURIComponent(body.join('\n'));
    });
  }
})();
