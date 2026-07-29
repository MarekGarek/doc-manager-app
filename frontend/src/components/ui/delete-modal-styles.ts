export const deleteModalHeaderClass =
  'border-danger-200 bg-danger-50'

export const deleteModalTitleClass = 'text-danger-900'

export const deleteModalCloseButtonClass =
  'text-danger-800 hover:bg-danger-100 hover:text-danger-900 focus-visible:outline-danger-400'

export const deleteModalPanelClass =
  'max-w-md !border-danger-200/80'

export const deleteModalBodyClass = 'px-4 py-4 sm:px-5 sm:py-4'

export const deleteModalModalProps = {
  className: deleteModalPanelClass,
  bodyClassName: deleteModalBodyClass,
  headerClassName: deleteModalHeaderClass,
  titleClassName: deleteModalTitleClass,
  closeButtonClassName: deleteModalCloseButtonClass,
} as const
