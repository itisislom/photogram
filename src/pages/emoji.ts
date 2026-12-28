let iosEmojiEnabled = false;

export function setIosEmojiEnabled(enabled: boolean): void {
  iosEmojiEnabled = enabled;
}

export function renderIosEmojiScript(): string {
  if (!iosEmojiEnabled) return '';
  return `
(function() {
  if (/iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent || '')) return;
  var emojiRe;
  try {
    emojiRe = new RegExp('(?:\\\\p{RI}{2}|[0-9#*]\\\\uFE0F\\\\u20E3|\\\\p{Extended_Pictographic}(?:\\\\uFE0F|\\\\p{Emoji_Modifier})?(?:[\\\\u{E0020}-\\\\u{E007F}]+)?(?:\\\\u200D\\\\p{Extended_Pictographic}(?:\\\\uFE0F|\\\\p{Emoji_Modifier})?)*)', 'gu');
  } catch (e) {
    return;
  }
  var defaultEmojiRe = new RegExp('\\\\p{Emoji_Presentation}|\\\\uFE0F|\\\\u200D|\\\\p{Emoji_Modifier}', 'u');
  var SKIP = 'script, style, textarea, input, select, svg, code, pre, .pg-emoji, [contenteditable="true"], [data-no-emoji]';
  var HEART = String.fromCharCode(0x2764);
  var images = {};

  function codeFor(ch) {
    if (ch === HEART) return '2764-fe0f';
    var out = [];
    for (var cp of ch) out.push(cp.codePointAt(0).toString(16).padStart(4, '0'));
    return out.join('-');
  }

  function paint(el, url) {
    el.style.backgroundImage = 'url("' + url + '")';
    el.classList.add('is-ready');
  }

  function applyImage(el, code) {
    var url = '/emoji/ios/' + code + '.png';
    var entry = images[code];
    if (!entry) {
      entry = images[code] = { state: 0, waiting: [] };
      var img = new Image();
      img.onload = function() {
        entry.state = 1;
        entry.waiting.forEach(function(w) { paint(w, url); });
        entry.waiting = [];
      };
      img.onerror = function() {
        entry.state = 2;
        entry.waiting = [];
      };
      img.src = url;
    }
    if (entry.state === 1) paint(el, url);
    else if (entry.state === 0) entry.waiting.push(el);
  }

  function processText(node) {
    var text = node.nodeValue || '';
    emojiRe.lastIndex = 0;
    if (!emojiRe.test(text)) return;
    var parent = node.parentElement;
    if (!parent || parent.closest(SKIP)) return;
    var frag = document.createDocumentFragment();
    var last = 0;
    var found = false;
    text.replace(emojiRe, function(ch, offset) {
      if (ch !== HEART && !defaultEmojiRe.test(ch)) return ch;
      if (offset > last) frag.appendChild(document.createTextNode(text.slice(last, offset)));
      var el = document.createElement('span');
      el.className = 'pg-emoji';
      el.textContent = ch;
      applyImage(el, codeFor(ch));
      frag.appendChild(el);
      last = offset + ch.length;
      found = true;
      return ch;
    });
    if (!found) return;
    if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
    parent.replaceChild(frag, node);
  }

  function processTree(root) {
    if (root.nodeType === 3) {
      processText(root);
      return;
    }
    if (root.nodeType !== 1 || root.closest(SKIP)) return;
    root.querySelectorAll('.pg-emoji:not(.is-ready)').forEach(function(el) {
      applyImage(el, codeFor(el.textContent || ''));
    });
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(processText);
  }

  processTree(document.body);
  new MutationObserver(function(records) {
    records.forEach(function(r) {
      if (r.type === 'characterData') {
        if (r.target.isConnected) processText(r.target);
        return;
      }
      r.addedNodes.forEach(function(n) {
        if (n.isConnected) processTree(n);
      });
    });
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
})();
`;
}
