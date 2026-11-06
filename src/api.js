export async function api(path, method = 'GET', data) {
  let response;
  try {
    response = await fetch('/api' + path, {
      method,
      headers: method === 'GET' ? {} : {'Content-Type': 'application/json'},
      body: method === 'GET' ? undefined : JSON.stringify(data ?? {})
    });
  } catch {
    throw new Error('Não foi possível conectar. Confira sua conexão e tente novamente.');
  }
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(body.error ?? 'Serviço indisponível. Tente novamente.');
    error.status = response.status;
    throw error;
  }
  return body;
}

const localDate = new Intl.DateTimeFormat('pt-BR', {timeZone:'America/Belem', dateStyle:'long'});
const localTime = new Intl.DateTimeFormat('pt-BR', {timeZone:'America/Belem', hour:'2-digit', minute:'2-digit'});
const dateKey = new Intl.DateTimeFormat('sv-SE', {timeZone:'America/Belem', year:'numeric', month:'2-digit', day:'2-digit'});
export const date = iso => localDate.format(new Date(iso));
export const time = iso => localTime.format(new Date(iso));
export const day = iso => dateKey.format(new Date(iso));
