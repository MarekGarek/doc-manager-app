const listPagePreferencesKeys = {
  all: ['list-page-preferences'] as const,
  store: () => [...listPagePreferencesKeys.all, 'store'] as const,
}

export { listPagePreferencesKeys }
