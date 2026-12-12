// Datos ficticios para la vista de #161, con las fechas y turnos ya agrupados para la tabla.
export const exampleSchedule = {
  days: [
    '2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10',
    '2026-12-11', '2026-12-12', '2026-12-13',
  ],
  rows: [
    {
      id: 'caregiver-1',
      caregiverName: 'Ana Ejemplo',
      shiftsByDay: {
        '2026-12-07': [
          {
            id: 'shift-1',
            personName: 'María Ejemplo',
            startAt: '2026-12-07T07:00:00Z',
            endAt: '2026-12-07T09:00:00Z',
            statusLabel: 'Programado',
          },
          {
            id: 'shift-2',
            personName: 'Luis Ejemplo',
            startAt: '2026-12-07T11:00:00Z',
            endAt: '2026-12-07T12:00:00Z',
            statusLabel: 'Programado',
          },
        ],
      },
    },
    {
      id: 'caregiver-2',
      caregiverName: 'Eva Ejemplo',
      shiftsByDay: {
        '2026-12-13': [
          {
            id: 'shift-3',
            personName: 'Pablo Ejemplo',
            startAt: '2026-12-13T15:00:00Z',
            endAt: '2026-12-13T17:00:00Z',
            statusLabel: 'Programado',
          },
        ],
      },
    },
  ],
}
