export const showStoreCaption = (instagramPage, captionTitle, captionText) =>
  instagramPage.evaluate(
    ([titleText, bodyText]) => {
      document.querySelector('h1')?.remove()
      document.getElementById('non-followers-extension-root')?.style.setProperty('zoom', '1.5')
      document.getElementById('store-caption')?.remove()
      document.body.style.cssText =
        'margin:0;height:100vh;background:linear-gradient(135deg,#2dd4bf 0%,#0d9488 45%,#4f46e5 100%);font-family:system-ui,sans-serif'

      const caption = document.createElement('section')
      caption.id = 'store-caption'
      caption.style.cssText = 'position:absolute;left:80px;top:50%;transform:translateY(-50%);width:600px;color:#fff'
      const captionHeading = document.createElement('h2')
      captionHeading.textContent = titleText
      captionHeading.style.cssText = 'font-size:52px;line-height:1.1;margin:0 0 20px'
      const captionParagraph = document.createElement('p')
      captionParagraph.textContent = bodyText
      captionParagraph.style.cssText = 'font-size:24px;line-height:1.4;margin:0;opacity:.95'

      caption.append(captionHeading, captionParagraph)
      document.body.prepend(caption)
    },
    [captionTitle, captionText],
  )
