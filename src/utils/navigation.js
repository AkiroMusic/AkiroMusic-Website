export function handleSectionLink(event, index, navigate) {
  if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return

  event.preventDefault()
  navigate(index)
}
