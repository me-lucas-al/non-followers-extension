export const buildElement = (tagName, { className, text, attributes = {} } = {}, children = []) => {
  const element = document.createElement(tagName)
  if (className) element.className = className
  if (text !== undefined) element.textContent = text
  Object.entries(attributes).forEach(([attributeName, attributeValue]) =>
    element.setAttribute(attributeName, attributeValue),
  )
  element.append(...children)
  return element
}
