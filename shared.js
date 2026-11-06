export const statuses = {
  scheduled: 'Agendada', confirmed: 'Confirmada', in_progress: 'Em andamento',
  completed: 'Concluída', cancelled: 'Cancelada'
};

export const transitions = {
  scheduled: ['confirmed', 'cancelled'],
  confirmed: ['in_progress', 'cancelled'],
  in_progress: ['completed'],
  completed: [],
  cancelled: []
};
