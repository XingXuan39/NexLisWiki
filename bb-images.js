/* Only original HTTPS image URLs go on the network. The fallback is always a packaged relative path. */
(() => {
  const origin = 'https://pokemonboundlessblack2.com';
  function source(local, official) {
    const path = official || window.bbArtSources[local] || (/^bb-dex-art\/[a-f0-9]{16}\.png$/.test(local) ? '/wiki-art/' + local.split('/')[1] : '');
    if (!/^\/(?!\/)[\w./%-]+$/.test(path) || path.includes('..')) throw Error('Invalid official image: ' + path);
    return origin + path;
  }
  window.bbWikiImageSource = source;
  document.addEventListener('error', event => {
    const img = event.target;
    if (img.tagName !== 'IMG' || !img.hasAttribute('data-bb-offline')) return;
    const local = img.getAttribute('data-bb-offline');
    img.removeAttribute('data-bb-offline'); // local error must not retry
    if (local) img.src = local;
  }, true);
})();
